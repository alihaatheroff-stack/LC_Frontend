import { Button } from "@/components/ui/button";
import { Mic, Video, Square, X, Loader2 } from "lucide-react";
import { useMediaNoteRecorder, type MediaKind, type WlbCategory } from "@/hooks/useMediaNoteRecorder";

interface Props {
  kind?: MediaKind;
  wlbCategory: WlbCategory;
  sourceKind?: string;
  sourceId?: string;
  onComplete?: (mediaNoteId: string, transcript?: string, analysis?: unknown) => void;
}

function fmt(s: number) {
  const m = Math.floor(s / 60).toString().padStart(2, "0");
  const r = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${r}`;
}

export function MediaNoteRecorder({ kind = "audio", wlbCategory, sourceKind, sourceId, onComplete }: Props) {
  const { state, start, stop, cancel } = useMediaNoteRecorder();

  if (state.status === "ready" && state.mediaNoteId && onComplete) {
    onComplete(state.mediaNoteId, state.transcript, state.analysis);
  }

  const Icon = kind === "audio" ? Mic : Video;
  const busy = state.status === "uploading" || state.status === "processing";

  return (
    <div className="flex items-center gap-2">
      {state.status === "idle" || state.status === "error" || state.status === "ready" ? (
        <Button
          size="sm" variant="outline"
          onClick={() => start({ kind, wlbCategory, sourceKind, sourceId })}
        >
          <Icon className="w-4 h-4 mr-2" />
          {kind === "audio" ? "Voice note" : "Video note"}
        </Button>
      ) : null}

      {state.status === "recording" && (
        <>
          <span className="text-sm text-destructive animate-pulse">● {fmt(state.durationSec)}</span>
          <Button size="sm" variant="destructive" onClick={stop}>
            <Square className="w-4 h-4 mr-1" /> Stop
          </Button>
          <Button size="sm" variant="ghost" onClick={cancel}>
            <X className="w-4 h-4" />
          </Button>
        </>
      )}

      {busy && (
        <span className="text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          {state.status === "uploading" ? "Uploading…" : "Transcribing & analyzing…"}
        </span>
      )}

      {state.status === "error" && (
        <span className="text-xs text-destructive">{state.error}</span>
      )}
    </div>
  );
}
