import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const EXT_BY_MIME: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "video/webm": "webm",
  "video/mp4": "mp4",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }
    const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.slice(7);
    const { data: claimsData, error: claimsErr } = await userClient.auth.getClaims(token);
    if (claimsErr || !claimsData?.claims) return json({ error: "Unauthorized" }, 401);
    const userId = claimsData.claims.sub as string;

    const { media_note_id } = await req.json();
    if (!media_note_id) return json({ error: "media_note_id required" }, 400);

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: note, error: noteErr } = await admin
      .from("media_notes").select("*").eq("id", media_note_id).single();
    if (noteErr || !note) return json({ error: "Note not found" }, 404);
    if (note.user_id !== userId) return json({ error: "Forbidden" }, 403);

    await admin.from("media_notes").update({ status: "transcribing" }).eq("id", media_note_id);

    const { data: fileBlob, error: dlErr } = await admin.storage
      .from("media-notes").download(note.storage_path);
    if (dlErr || !fileBlob) {
      await admin.from("media_notes").update({
        status: "error", error_message: `download: ${dlErr?.message ?? "no file"}`,
      }).eq("id", media_note_id);
      return json({ error: "Download failed" }, 500);
    }

    const mime = (note.mime_type ?? fileBlob.type ?? "audio/webm").split(";")[0];
    const ext = EXT_BY_MIME[mime] ?? "webm";

    const form = new FormData();
    form.append("model", "openai/gpt-4o-mini-transcribe");
    form.append("file", fileBlob, `recording.${ext}`);

    const sttRes = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}` },
      body: form,
    });
    if (!sttRes.ok) {
      const text = await sttRes.text().catch(() => "");
      await admin.from("media_notes").update({
        status: "error", error_message: `stt ${sttRes.status}: ${text}`,
      }).eq("id", media_note_id);
      return json({ error: "Transcription failed", status: sttRes.status, detail: text }, 502);
    }
    const sttJson = await sttRes.json();
    const transcript: string = sttJson.text ?? "";

    await admin.from("media_notes").update({
      transcript, status: "ready",
    }).eq("id", media_note_id);

    return json({ ok: true, transcript });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
