import { useCallback, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type MediaKind = "audio" | "video";
export type WlbCategory =
  | "spirit" | "soul" | "body" | "career" | "finance"
  | "family" | "relatives" | "acquaintances" | "advocate" | "environment";

export interface RecorderOptions {
  kind: MediaKind;
  wlbCategory: WlbCategory;
  sourceKind?: string;
  sourceId?: string;
  /** Hard cap: 5 min / 300s per clip. */
  maxDurationSec?: number;
  /** Hard cap: 100MB per clip. */
  maxBytes?: number;
}

export interface RecorderState {
  status: "idle" | "recording" | "uploading" | "processing" | "ready" | "error";
  durationSec: number;
  error?: string;
  mediaNoteId?: string;
  transcript?: string;
  analysis?: unknown;
}

const DEFAULT_MAX_SEC = 300;
const DEFAULT_MAX_BYTES = 100 * 1024 * 1024;

function pickMime(kind: MediaKind): string | null {
  const audio = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  const video = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
  const list = kind === "audio" ? audio : video;
  return list.find((t) => (window as any).MediaRecorder?.isTypeSupported?.(t)) ?? null;
}

export function useMediaNoteRecorder() {
  const [state, setState] = useState<RecorderState>({ status: "idle", durationSec: 0 });
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const optsRef = useRef<RecorderOptions | null>(null);

  const cleanup = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; }
  };

  const start = useCallback(async (opts: RecorderOptions) => {
    try {
      optsRef.current = opts;
      const mime = pickMime(opts.kind);
      if (!mime) throw new Error("Browser does not support a compatible recording format");
      const stream = await navigator.mediaDevices.getUserMedia(
        opts.kind === "audio" ? { audio: true } : { audio: true, video: true },
      );
      streamRef.current = stream;
      const rec = new MediaRecorder(stream, { mimeType: mime });
      recRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => void finalize();
      rec.start(250);
      startedAtRef.current = Date.now();
      setState({ status: "recording", durationSec: 0 });

      const maxSec = opts.maxDurationSec ?? DEFAULT_MAX_SEC;
      timerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - startedAtRef.current) / 1000;
        setState((s) => ({ ...s, durationSec: elapsed }));
        if (elapsed >= maxSec && rec.state === "recording") rec.stop();
      }, 250);
    } catch (e) {
      cleanup();
      setState({ status: "error", durationSec: 0, error: (e as Error).message });
    }
  }, []);

  const stop = useCallback(() => {
    const rec = recRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  }, []);

  const cancel = useCallback(() => {
    const rec = recRef.current;
    chunksRef.current = [];
    if (rec && rec.state !== "inactive") {
      rec.onstop = null;
      rec.stop();
    }
    cleanup();
    setState({ status: "idle", durationSec: 0 });
  }, []);

  const finalize = async () => {
    const opts = optsRef.current;
    const rec = recRef.current;
    cleanup();
    if (!opts || !rec) return;
    const mime = rec.mimeType.split(";")[0];
    const blob = new Blob(chunksRef.current, { type: mime });
    chunksRef.current = [];

    const maxBytes = opts.maxBytes ?? DEFAULT_MAX_BYTES;
    if (blob.size < 1024) {
      setState({ status: "error", durationSec: 0, error: "Recording too short — please try again." });
      return;
    }
    if (blob.size > maxBytes) {
      setState({ status: "error", durationSec: 0, error: "Recording exceeds the 100MB cap." });
      return;
    }

    try {
      setState((s) => ({ ...s, status: "uploading" }));
      const { data: userRes } = await supabase.auth.getUser();
      const userId = userRes.user?.id;
      if (!userId) throw new Error("Not signed in");

      const ext = mime.includes("mp4") ? (opts.kind === "audio" ? "mp4" : "mp4")
                : mime.includes("ogg") ? "ogg" : "webm";
      const path = `${userId}/${opts.kind}/${crypto.randomUUID()}.${ext}`;

      const { error: upErr } = await supabase.storage.from("media-notes").upload(path, blob, {
        contentType: mime, upsert: false,
      });
      if (upErr) throw upErr;

      const duration = (Date.now() - startedAtRef.current) / 1000;
      const { data: row, error: insErr } = await supabase.from("media_notes").insert({
        user_id: userId,
        wlb_category: opts.wlbCategory,
        source_kind: opts.sourceKind ?? null,
        source_id: opts.sourceId ?? null,
        media_kind: opts.kind,
        storage_path: path,
        mime_type: mime,
        duration_seconds: duration,
        size_bytes: blob.size,
        status: "uploaded",
      }).select("id").single();
      if (insErr || !row) throw insErr ?? new Error("Insert failed");

      setState({ status: "processing", durationSec: duration, mediaNoteId: row.id });

      const tr = await supabase.functions.invoke("transcribe-media-note", {
        body: { media_note_id: row.id },
      });
      if (tr.error) throw tr.error;
      const transcript = (tr.data as any)?.transcript as string | undefined;

      const an = await supabase.functions.invoke("analyze-media-note", {
        body: { media_note_id: row.id },
      });
      if (an.error) throw an.error;
      const analysis = (an.data as any)?.analysis;

      setState({
        status: "ready", durationSec: duration,
        mediaNoteId: row.id, transcript, analysis,
      });
    } catch (e) {
      setState((s) => ({ ...s, status: "error", error: (e as Error).message }));
    }
  };

  return { state, start, stop, cancel };
}
