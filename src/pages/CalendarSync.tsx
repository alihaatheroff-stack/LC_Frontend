import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Undo2,
  Redo2,
  Printer,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  ListOrdered,
  ListChecks,
  Link as LinkIcon,
  Image as ImageIcon,
  Highlighter,
  Type,
  Palette,
  Timer,
  Hourglass,
  AlarmClock,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Plus,
  Minus,
  Pencil,
  Ban,
  RotateCcw,
  Info,
  Paperclip,
  X as XIcon,
  Mic,
  Video as VideoIcon,
  GripVertical,
  Trash2,
} from "lucide-react";
import { MediaNoteRecorder } from "@/components/primitives/MediaNoteRecorder";
import type { WlbCategory } from "@/components/primitives/WlbSelector";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";


import { PageLayout } from "@/components/layout/PageLayout";
import { cn } from "@/lib/utils";

type ScaleId =
  | "minute"
  | "hour"
  | "halfDay"
  | "day"
  | "week"
  | "month"
  | "quarter"
  | "year"
  | "y2_5"
  | "y5"
  | "y10"
  | "y15"
  | "y20"
  | "y25"
  | "y50"
  | "precise";

interface Scale {
  id: ScaleId;
  label: string;
  short: string;
  orientation: "horizontal" | "vertical";
  buildSlots: (anchor: Date) => { key: string; label: string; sublabel?: string }[];
}

const pad = (n: number) => n.toString().padStart(2, "0");
const fmtDate = (d: Date) =>
  `${d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}`;

const SCALES: Scale[] = [
  {
    id: "precise",
    label: "Precise Date",
    short: "Precise",
    orientation: "vertical",
    buildSlots: (anchor) => [
      {
        key: "precise-0",
        label: fmtDate(anchor),
        sublabel: `${pad(anchor.getHours())}:${pad(anchor.getMinutes())}`,
      },
    ],
  },
  {
    id: "minute",
    label: "Minute · by second",
    short: "Minute",
    orientation: "vertical",
    buildSlots: () => {
      // countdown: top :00 (ended) → bottom :60 (beginning)
      return Array.from({ length: 61 }, (_, i) => {
        return {
          key: `sec-${i}`,
          label: `:${pad(i)}`,
          sublabel:
            i === 60 ? "beginning of minute" : i === 30 ? "half" : i === 5 ? "5-sec buzz" : i === 1 ? "1 sec left" : i === 0 ? "end of minute" : undefined,
        };
      });
    },
  },
  {
    id: "hour",
    label: "Hour · by minute",
    short: "Hour",
    orientation: "vertical",
    buildSlots: () => {
      // countdown: top 00:00 (ended) → bottom 60:00 (beginning)
      return Array.from({ length: 61 }, (_, i) => {
        return {
          key: `min-${i}`,
          label: `${pad(i)}:00`,
          sublabel:
            i === 60 ? "beginning of hour" : i === 30 ? "half-hour left" : i === 5 ? "5-minute buzz" : i === 1 ? "1 minute left" : i === 0 ? "end of hour" : undefined,
        };
      });
    },
  },

  {
    id: "halfDay",
    label: "Half Day · 12 hrs",
    short: "½ Day",
    orientation: "vertical",
    buildSlots: (anchor) => {
      const isAM = anchor.getHours() < 12;
      const start = isAM ? 0 : 12;
      return Array.from({ length: 12 }, (_, i) => {
        const h = start + i;
        const display = h === 0 ? "12 AM" : h < 12 ? `${h} AM` : h === 12 ? "12 PM" : `${h - 12} PM`;
        return { key: `h-${h}`, label: display };
      });
    },
  },
  {
    id: "day",
    label: "Day · 24 hrs",
    short: "Day",
    orientation: "vertical",
    buildSlots: () =>
      Array.from({ length: 24 }, (_, h) => ({
        key: `d-${h}`,
        label: `${pad(h)}:00`,
        sublabel: h === 0 ? "midnight" : h === 12 ? "noon" : undefined,
      })),
  },
  {
    id: "week",
    label: "Week · 7 days",
    short: "Week",
    orientation: "vertical",
    buildSlots: (anchor) => {
      const start = new Date(anchor);
      start.setDate(start.getDate() - start.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return {
          key: `w-${i}`,
          label: d.toLocaleDateString(undefined, { weekday: "short" }),
          sublabel: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        };
      });
    },
  },
  {
    id: "month",
    label: "Month · days",
    short: "Month",
    orientation: "vertical",
    buildSlots: (anchor) => {
      const days = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate();
      return Array.from({ length: days }, (_, i) => ({
        key: `m-${i}`,
        label: `${i + 1}`,
        sublabel: i === 0 ? anchor.toLocaleString(undefined, { month: "short" }) : undefined,
      }));
    },
  },
  {
    id: "quarter",
    label: "Quarter · 13 weeks",
    short: "Quarter",
    orientation: "vertical",
    buildSlots: () =>
      Array.from({ length: 13 }, (_, i) => ({
        key: `q-${i}`,
        label: `Wk ${i + 1}`,
      })),
  },
  {
    id: "year",
    label: "Year · 12 months",
    short: "Year",
    orientation: "vertical",
    buildSlots: (anchor) =>
      Array.from({ length: 12 }, (_, i) => {
        const d = new Date(anchor.getFullYear(), i, 1);
        return {
          key: `y-${i}`,
          label: d.toLocaleString(undefined, { month: "short" }),
          sublabel: `${anchor.getFullYear()}`,
        };
      }),
  },
  {
    id: "y2_5",
    label: "2.5 Years · 10 quarters",
    short: "2.5 yr",
    orientation: "vertical",
    buildSlots: (anchor) =>
      Array.from({ length: 10 }, (_, i) => {
        const d = new Date(anchor);
        d.setMonth(d.getMonth() + i * 3);
        return {
          key: `t-${i}`,
          label: `Q+${i}`,
          sublabel: d.toLocaleString(undefined, { month: "short", year: "numeric" }),
        };
      }),
  },
  ...([5, 10, 15, 20, 25, 50] as const).map((years) => ({
    id: `y${years}` as ScaleId,
    label: `${years} Years · per year`,
    short: `${years} yr`,
    orientation: "vertical" as const,
    buildSlots: (anchor: Date) =>
      Array.from({ length: years }, (_, i) => ({
        key: `yr-${i}`,
        label: `Year ${i + 1}`,
        sublabel: `${anchor.getFullYear() + i}`,
      })),
  })),
];



const FONTS = ["Inter", "Arial", "Georgia", "Times New Roman", "Courier New", "Roboto"];
const FONT_SIZES = [10, 11, 12, 14, 16, 18, 20, 24, 28, 32];

// ---------- useEffect-based interval hook ----------
function useMemoInterval(cb: () => void, ms: number, deps: unknown[]) {
  useEffect(() => {
    const id = setInterval(cb, ms);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

const buzzAlert = (message: string) => {
  toast.warning(message);
  try {
    navigator.vibrate?.([220, 100, 220]);
    const AudioContextCtor =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;
    const ctx = new AudioContextCtor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
    window.setTimeout(() => void ctx.close(), 650);
  } catch {}
};

// ---------- Inline running clocks (toolbar defaults) ----------
const ToolbarStopwatchPill = () => {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  useMemoInterval(() => running && setMs((m) => m + 100), 100, [running]);
  const s = Math.floor(ms / 1000);
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs font-mono">
      <Timer className="h-3 w-3 text-primary" />
      {pad(Math.floor(s / 60))}:{pad(s % 60)}.{Math.floor((ms % 1000) / 100)}
      <button
        className="ml-1 text-[10px] font-semibold text-primary hover:underline"
        onClick={() => setRunning((r) => !r)}
      >
        {running ? "stop" : "start"}
      </button>
      <button className="text-[10px] text-muted-foreground hover:text-foreground" onClick={() => setMs(0)}>
        reset
      </button>
    </div>
  );
};

const ToolbarCountdownPill = () => {
  const [seconds, setSeconds] = useState(300);
  const [running, setRunning] = useState(false);
  useMemoInterval(() => running && setSeconds((s) => Math.max(0, s - 1)), 1000, [running]);
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs font-mono">
      <Hourglass className="h-3 w-3 text-amber-500" />
      <button onClick={() => setSeconds((s) => Math.max(0, s - 60))} className="text-muted-foreground">
        <Minus className="h-2.5 w-2.5" />
      </button>
      {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
      <button onClick={() => setSeconds((s) => s + 60)} className="text-muted-foreground">
        <Plus className="h-2.5 w-2.5" />
      </button>
      <button
        className="ml-1 text-[10px] font-semibold text-amber-600 hover:underline"
        onClick={() => setRunning((r) => !r)}
      >
        {running ? "pause" : "go"}
      </button>
    </div>
  );
};

const ToolbarTimerPill = () => {
  const [t, setT] = useState(() => new Date());
  useMemoInterval(() => setT(new Date()), 1000, []);
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs font-mono">
      <AlarmClock className="h-3 w-3 text-emerald-500" />
      {pad(t.getHours())}:{pad(t.getMinutes())}:{pad(t.getSeconds())}
    </div>
  );
};

// ---------- Configurable slot widgets ----------
type WidgetKind = "timer" | "stopwatch" | "countdown";

interface WidgetItem {
  id: string;
  kind: WidgetKind;
  alarmTime?: string;        // HH:MM for timer/alarm
  countdownSeconds?: number; // default 300
  stopwatchOffsetMs?: number; // default 0
}

const AlarmPill = ({
  alarmTime,
  onChange,
  editing,
  setEditing,
}: {
  alarmTime?: string;
  onChange: (v: Partial<WidgetItem>) => void;
  editing: boolean;
  setEditing: (v: boolean) => void;
}) => {
  const [now, setNow] = useState(() => new Date());
  useMemoInterval(() => setNow(new Date()), 1000, []);

  const hh = alarmTime?.split(":")[0] ?? "00";
  const mm = alarmTime?.split(":")[1] ?? "00";

  if (editing) {
    return (
      <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">
        <AlarmClock className="h-3 w-3 text-emerald-500" />
        <input
          type="time"
          defaultValue={`${hh}:${mm}`}
          className="h-5 w-[72px] rounded border border-border bg-background px-1 text-xs font-mono"
          onChange={(e) => onChange({ alarmTime: e.target.value })}
        />
        <button className="text-[10px] font-semibold text-primary hover:underline" onClick={() => setEditing(false)}>
          done
        </button>
      </div>
    );
  }

  if (!alarmTime) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="inline-flex items-center gap-1 rounded-md border border-dashed border-border bg-muted/20 px-2 py-1 text-xs text-muted-foreground"
      >
        <AlarmClock className="h-3 w-3 text-emerald-500" />
        Set alarm
      </button>
    );
  }

  const target = new Date(now);
  target.setHours(Number(hh), Number(mm), 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1);
  const diffSec = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const firedRef = useRef<string | null>(null);
  useEffect(() => {
    if (!alarmTime) return;
    if (diffSec === 0 && firedRef.current !== alarmTime) {
      firedRef.current = alarmTime;
      buzzAlert(`Alarm ${alarmTime}`);
    }
    if (diffSec > 1) firedRef.current = null;
  }, [diffSec, alarmTime]);

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs font-mono">
      <AlarmClock className="h-3 w-3 text-emerald-500" />
      {alarmTime}
      <span className="text-[10px] text-muted-foreground">
        ({pad(Math.floor(diffSec / 3600))}:{pad(Math.floor((diffSec % 3600) / 60))}:{pad(diffSec % 60)})
      </span>
    </div>
  );
};

const StopwatchConfigPill = ({
  offsetMs,
  onChange,
  editing,
  setEditing,
}: {
  offsetMs?: number;
  onChange: (v: Partial<WidgetItem>) => void;
  editing: boolean;
  setEditing: (v: boolean) => void;
}) => {
  const [ms, setMs] = useState(offsetMs ?? 0);
  const [running, setRunning] = useState(false);
  useMemoInterval(() => running && setMs((m) => m + 100), 100, [running]);
  const s = Math.floor(ms / 1000);

  if (editing) {
    const initMin = Math.floor((offsetMs ?? 0) / 60000);
    return (
      <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">
        <Timer className="h-3 w-3 text-primary" />
        <input
          type="number"
          defaultValue={initMin}
          min={0}
          className="h-5 w-14 rounded border border-border bg-background px-1 text-xs font-mono"
          onChange={(e) => onChange({ stopwatchOffsetMs: Math.max(0, Number(e.target.value) * 60000) })}
        />
        <span className="text-[10px] text-muted-foreground">min</span>
        <button className="text-[10px] font-semibold text-primary hover:underline" onClick={() => setEditing(false)}>
          done
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs font-mono">
      <Timer className="h-3 w-3 text-primary" />
      {pad(Math.floor(s / 60))}:{pad(s % 60)}.{Math.floor((ms % 1000) / 100)}
      <button
        className="ml-1 text-[10px] font-semibold text-primary hover:underline"
        onClick={() => setRunning((r) => {
          if (r) buzzAlert(`Stopwatch stopped at ${pad(Math.floor(s / 60))}:${pad(s % 60)}`);
          return !r;
        })}
      >
        {running ? "stop" : "start"}
      </button>
      <button
        className="text-[10px] text-muted-foreground hover:text-foreground"
        onClick={() => {
          setMs(offsetMs ?? 0);
          setRunning(false);
        }}
      >
        reset
      </button>
    </div>
  );
};

const CountdownConfigPill = ({
  initialSeconds,
  onChange,
  editing,
  setEditing,
}: {
  initialSeconds?: number;
  onChange: (v: Partial<WidgetItem>) => void;
  editing: boolean;
  setEditing: (v: boolean) => void;
}) => {
  const [seconds, setSeconds] = useState(initialSeconds ?? 300);
  const [running, setRunning] = useState(false);
  const lastBuzzRef = useRef<number | null>(null);
  useMemoInterval(() => {
    if (!running) return;
    setSeconds((s) => Math.max(0, s - 1));
  }, 1000, [running]);

  useEffect(() => {
    if (!running || seconds !== 300 || lastBuzzRef.current === seconds) return;
    lastBuzzRef.current = seconds;
    buzzAlert("5 minutes left in this countdown");
  }, [running, seconds]);

  const doneRef = useRef(false);
  useEffect(() => {
    if (running && seconds === 0 && !doneRef.current) {
      doneRef.current = true;
      buzzAlert("Countdown complete");
      setRunning(false);
    }
    if (seconds > 0) doneRef.current = false;
  }, [running, seconds]);

  useEffect(() => {
    setSeconds(initialSeconds ?? 300);
    lastBuzzRef.current = null;
  }, [initialSeconds]);

  if (editing) {
    return (
      <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">
        <Hourglass className="h-3 w-3 text-amber-500" />
        <input
          type="number"
          defaultValue={Math.floor((initialSeconds ?? 300) / 60)}
          min={0}
          className="h-5 w-14 rounded border border-border bg-background px-1 text-xs font-mono"
          onChange={(e) => onChange({ countdownSeconds: Math.max(0, Number(e.target.value) * 60) })}
        />
        <span className="text-[10px] text-muted-foreground">min</span>
        <button className="text-[10px] font-semibold text-primary hover:underline" onClick={() => setEditing(false)}>
          done
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs font-mono">
      <Hourglass className="h-3 w-3 text-amber-500" />
      <button onClick={() => setSeconds((s) => Math.max(0, s - 60))} className="text-muted-foreground">
        <Minus className="h-2.5 w-2.5" />
      </button>
      {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
      <button onClick={() => setSeconds((s) => s + 60)} className="text-muted-foreground">
        <Plus className="h-2.5 w-2.5" />
      </button>
      <button
        className="ml-1 text-[10px] font-semibold text-amber-600 hover:underline"
        onClick={() => setRunning((r) => !r)}
      >
        {running ? "pause" : "go"}
      </button>
    </div>
  );
};

// ---------- Ruled writing area per slot ----------
interface SlotEditorProps {
  placeholder?: string;
  orientation: "vertical" | "vertical";
}

const SlotEditor = ({ placeholder, orientation }: SlotEditorProps) => {
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder ?? "Write here…"}
      className={cn(
        "w-full outline-none text-sm leading-[28px] text-foreground",
        "bg-[linear-gradient(to_bottom,transparent_27px,hsl(var(--border))_27px,hsl(var(--border))_28px)] bg-[size:100%_28px]",
        "px-3 py-1 rounded-md overflow-y-auto break-words",
        "focus:bg-[linear-gradient(to_bottom,transparent_27px,hsl(var(--primary)/0.35)_27px,hsl(var(--primary)/0.35)_28px)]",
        "empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/60",
        orientation === "vertical" ? "h-[224px]" : "h-[168px]",
      )}
    />
  );
};

// ---------- Per-slot row: drag/drop block list (paragraphs + timing chips + media) ----------
type SlotBlockKind = "para" | "alarm" | "stopwatch" | "countdown" | "voice" | "video" | "file";
interface SlotBlock {
  id: string;
  kind: SlotBlockKind;
  text?: string;
  alarmTime?: string;
  countdownSeconds?: number;
  stopwatchOffsetMs?: number;
  files?: File[];
}
const newSlotBlock = (kind: SlotBlockKind): SlotBlock => {
  const id = Math.random().toString(36).slice(2, 9);
  if (kind === "alarm") return { id, kind, alarmTime: "" };
  if (kind === "countdown") return { id, kind, countdownSeconds: 300 };
  if (kind === "stopwatch") return { id, kind, stopwatchOffsetMs: 0 };
  if (kind === "voice" || kind === "video") return { id, kind };
  if (kind === "file") return { id, kind, files: [] };
  return { id, kind: "para", text: "" };
};

const ParagraphBlock = ({
  value, onChange, placeholder,
}: { value: string; onChange: (v: string) => void; placeholder?: string }) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }, [value]);
  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={1}
      className={cn(
        "w-full bg-transparent outline-none resize-none text-sm leading-[28px] text-foreground placeholder:text-muted-foreground/50 px-1",
        "bg-[linear-gradient(to_bottom,transparent_27px,hsl(var(--border))_27px,hsl(var(--border))_28px)] bg-[size:100%_28px]",
        "focus:bg-[linear-gradient(to_bottom,transparent_27px,hsl(var(--primary)/0.35)_27px,hsl(var(--primary)/0.35)_28px)]",
      )}
      style={{ overflow: "hidden" }}
    />
  );
};

const FileBlock = ({ files, onChange }: { files: File[]; onChange: (f: File[]) => void }) => {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs hover:bg-accent"
      >
        <Paperclip className="h-3 w-3" />
        {files.length ? `${files.length} file${files.length > 1 ? "s" : ""}` : "Attach file"}
      </button>
      <input
        ref={ref}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const list = e.target.files; if (!list) return;
          onChange([...files, ...Array.from(list)]);
          e.target.value = "";
        }}
      />
      {files.map((f, i) => (
        <span key={`${f.name}-${i}`} className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px]" title={`${f.name} — ${(f.size / 1024).toFixed(1)} KB`}>
          <span className="max-w-[120px] truncate">{f.name}</span>
          <button type="button" className="text-muted-foreground hover:text-destructive" onClick={() => onChange(files.filter((_, idx) => idx !== i))}>
            <XIcon className="h-3 w-3" />
          </button>
        </span>
      ))}
    </div>
  );
};

const SlotCard = ({
  slot,
  onHide,
  wlb = "soul" as WlbCategory,
}: {
  slot: { key: string; label: string; sublabel?: string };
  orientation?: "vertical";
  onHide?: () => void;
  wlb?: WlbCategory;
}) => {
  const [blocks, setBlocks] = useState<SlotBlock[]>(() => [newSlotBlock("para")]);
  const [dragId, setDragId] = useState<string | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const insertAt = (idx: number, kind: SlotBlockKind) => {
    setBlocks((prev) => {
      const b = newSlotBlock(kind);
      const next = [...prev];
      next.splice(idx, 0, b);
      if (kind === "alarm" || kind === "stopwatch" || kind === "countdown") setEditingId(b.id);
      return next;
    });
  };
  const update = (id: string, patch: Partial<SlotBlock>) =>
    setBlocks((p) => p.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const remove = (id: string) => setBlocks((p) => (p.length <= 1 ? p : p.filter((b) => b.id !== id)));
  const moveTo = (id: string, targetIdx: number) => {
    setBlocks((p) => {
      const fromIdx = p.findIndex((b) => b.id === id);
      if (fromIdx < 0) return p;
      const next = [...p];
      const [moved] = next.splice(fromIdx, 1);
      const insertIdx = targetIdx > fromIdx ? targetIdx - 1 : targetIdx;
      next.splice(insertIdx, 0, moved);
      return next;
    });
  };
  const toggleKind = (id: string, kind: SlotBlockKind) => {
    const fresh = newSlotBlock(kind);
    update(id, {
      kind,
      alarmTime: fresh.alarmTime,
      countdownSeconds: fresh.countdownSeconds,
      stopwatchOffsetMs: fresh.stopwatchOffsetMs,
      files: fresh.files,
    });
  };

  const InsertMenuBtn = ({ kind, icon, label }: { kind: SlotBlockKind; icon: React.ReactNode; label: string }) => (
    <button onClick={() => {/* handled by parent passing insertAt */}} className="hidden" aria-hidden>{label}{icon}</button>
  );
  void InsertMenuBtn;

  const DropZone = ({ idx }: { idx: number }) => {
    const active = overIdx === idx;
    return (
      <div
        onDragOver={(e) => { e.preventDefault(); setOverIdx(idx); }}
        onDragLeave={() => setOverIdx((o) => (o === idx ? null : o))}
        onDrop={(e) => {
          e.preventDefault();
          const newKind = e.dataTransfer.getData("application/x-slot-block-kind") as SlotBlockKind | "";
          if (newKind) {
            insertAt(idx, newKind);
          } else if (dragId) {
            moveTo(dragId, idx);
          }
          setDragId(null);
          setOverIdx(null);
        }}
        className={cn(
          "group/dz relative flex items-center transition-all",
          active ? "h-6" : "h-2",
        )}
      >

        <div className={cn("flex-1 h-px transition-colors", active ? "bg-primary/70 h-0.5" : "bg-transparent group-hover/dz:bg-border")} />
        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="opacity-0 group-hover/dz:opacity-100 transition-opacity mx-1 inline-flex items-center justify-center h-5 w-5 rounded-full border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-accent"
              title="Insert here"
            >
              <Plus className="h-3 w-3" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="center" className="w-48 p-1">
            <button onClick={() => insertAt(idx, "para")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <Type className="h-3.5 w-3.5" /> Paragraph
            </button>
            <button onClick={() => insertAt(idx, "alarm")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <AlarmClock className="h-3.5 w-3.5 text-emerald-500" /> Alarm
            </button>
            <button onClick={() => insertAt(idx, "stopwatch")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <Timer className="h-3.5 w-3.5 text-primary" /> Stopwatch
            </button>
            <button onClick={() => insertAt(idx, "countdown")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <Hourglass className="h-3.5 w-3.5 text-amber-500" /> Countdown
            </button>
            <div className="my-1 border-t border-border" />
            <button onClick={() => insertAt(idx, "voice")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <Mic className="h-3.5 w-3.5 text-rose-500" /> Voice note
            </button>
            <button onClick={() => insertAt(idx, "video")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <VideoIcon className="h-3.5 w-3.5 text-violet-500" /> Video note
            </button>
            <button onClick={() => insertAt(idx, "file")} className="w-full flex items-center gap-2 px-2 py-1.5 text-xs hover:bg-accent rounded">
              <Paperclip className="h-3.5 w-3.5" /> Attach file
            </button>
          </PopoverContent>
        </Popover>
        <div className={cn("flex-1 h-px transition-colors", active ? "bg-primary/70 h-0.5" : "bg-transparent group-hover/dz:bg-border")} />
      </div>
    );
  };

  const isTimer = (k: SlotBlockKind) => k === "alarm" || k === "stopwatch" || k === "countdown";

  return (
    <div className="group flex w-full items-start gap-2 py-1">
      {onHide && (
        <button
          type="button"
          onClick={onHide}
          title="Eliminate this hour"
          className="mt-1 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700"
        >
          <Ban className="h-4 w-4" strokeWidth={2.5} />
        </button>
      )}
      <div className="w-20 shrink-0 select-none pt-1 text-right">
        <div className="text-xs font-mono font-semibold text-foreground">{slot.label}</div>
        {slot.sublabel && (
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{slot.sublabel}</div>
        )}
      </div>
      <div className="flex-1 min-w-0 min-h-[5rem] max-h-[5rem] overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>
        <DropZone idx={0} />
        {blocks.map((b, idx) => (
          <div key={b.id}>
            <div
              draggable
              onDragStart={(e) => {
                setDragId(b.id);
                e.dataTransfer.effectAllowed = "move";
                try { e.dataTransfer.setData("text/plain", b.id); } catch {}
              }}
              onDragEnd={() => { setDragId(null); setOverIdx(null); }}
              className={cn(
                "group/blk flex items-start gap-1 rounded-md px-1 py-0.5 transition-opacity",
                dragId === b.id && "opacity-40",
              )}
            >
              <span
                className="mt-1 cursor-grab opacity-30 group-hover/blk:opacity-100 transition-opacity text-muted-foreground"
                title="Drag to reorder"
              >
                <GripVertical className="h-3.5 w-3.5" />
              </span>
              <div className="flex-1 min-w-0">
                {b.kind === "para" ? (
                  <ParagraphBlock
                    value={b.text ?? ""}
                    onChange={(t) => update(b.id, { text: t })}
                    placeholder={idx === 0 && blocks.length === 1 ? "Write here…" : ""}
                  />
                ) : b.kind === "alarm" ? (
                  <AlarmPill
                    alarmTime={b.alarmTime}
                    onChange={(v) => update(b.id, { alarmTime: v.alarmTime })}
                    editing={editingId === b.id}
                    setEditing={(v) => setEditingId(v ? b.id : null)}
                  />
                ) : b.kind === "stopwatch" ? (
                  <StopwatchConfigPill
                    offsetMs={b.stopwatchOffsetMs}
                    onChange={(v) => update(b.id, { stopwatchOffsetMs: v.stopwatchOffsetMs })}
                    editing={editingId === b.id}
                    setEditing={(v) => setEditingId(v ? b.id : null)}
                  />
                ) : b.kind === "countdown" ? (
                  <CountdownConfigPill
                    initialSeconds={b.countdownSeconds}
                    onChange={(v) => update(b.id, { countdownSeconds: v.countdownSeconds })}
                    editing={editingId === b.id}
                    setEditing={(v) => setEditingId(v ? b.id : null)}
                  />
                ) : b.kind === "voice" ? (
                  <MediaNoteRecorder kind="audio" wlbCategory={wlb} sourceKind="planner" />
                ) : b.kind === "video" ? (
                  <MediaNoteRecorder kind="video" wlbCategory={wlb} sourceKind="planner" />
                ) : (
                  <FileBlock files={b.files ?? []} onChange={(f) => update(b.id, { files: f })} />
                )}
              </div>
              {isTimer(b.kind) && (
                <Select value={b.kind} onValueChange={(v: SlotBlockKind) => toggleKind(b.id, v)}>
                  <SelectTrigger
                    className="h-6 w-auto gap-1 px-1.5 text-[10px] border-border opacity-40 group-hover/blk:opacity-100 transition-opacity"
                    title="Toggle timing tool"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alarm">Alarm</SelectItem>
                    <SelectItem value="stopwatch">Stopwatch</SelectItem>
                    <SelectItem value="countdown">Countdown</SelectItem>
                  </SelectContent>
                </Select>
              )}
              <button
                type="button"
                onClick={() => remove(b.id)}
                title="Remove"
                className="mt-1 opacity-0 group-hover/blk:opacity-100 transition-opacity text-muted-foreground hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <DropZone idx={idx + 1} />
          </div>
        ))}
      </div>
    </div>
  );
};




// ---------- Editable Timer/Stopwatch/Alarm bar (always visible) ----------
const QuickToolsBar = ({ inline = false }: { inline?: boolean }) => {
  const [items, setItems] = useState<WidgetItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const add = (kind: WidgetKind) => {
    const id = Math.random().toString(36).slice(2, 9);
    const item: WidgetItem =
      kind === "timer"
        ? { id, kind, alarmTime: "" }
        : kind === "countdown"
        ? { id, kind, countdownSeconds: 300 }
        : { id, kind, stopwatchOffsetMs: 0 };
    setItems((p) => [...p, item]);
    if (kind === "timer" || kind === "countdown" || kind === "stopwatch") setEditingId(id);
  };

  const update = (id: string, patch: Partial<WidgetItem>) =>
    setItems((p) => p.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const remove = (id: string) => setItems((p) => p.filter((x) => x.id !== id));

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2",
        !inline && "border-b border-border bg-muted/10 px-4 py-2",
      )}
    >
      <Button
        size="sm" variant="outline" className="h-7 gap-1 text-xs cursor-grab active:cursor-grabbing"
        onClick={() => add("timer")}
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("application/x-slot-block-kind", "alarm"); }}
        title="Click to add here, or drag onto any slot"
      >
        <AlarmClock className="h-3 w-3 text-emerald-500" /> Alarm
      </Button>
      <Button
        size="sm" variant="outline" className="h-7 gap-1 text-xs cursor-grab active:cursor-grabbing"
        onClick={() => add("stopwatch")}
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("application/x-slot-block-kind", "stopwatch"); }}
        title="Click to add here, or drag onto any slot"
      >
        <Timer className="h-3 w-3 text-primary" /> Stopwatch
      </Button>
      <Button
        size="sm" variant="outline" className="h-7 gap-1 text-xs cursor-grab active:cursor-grabbing"
        onClick={() => add("countdown")}
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("application/x-slot-block-kind", "countdown"); }}
        title="Click to add here, or drag onto any slot"
      >
        <Hourglass className="h-3 w-3 text-amber-500" /> Countdown
      </Button>


      {items.map((w) => {
        const isEditing = editingId === w.id;
        const setEditing = (v: boolean) => setEditingId(v ? w.id : null);
        return (
          <div key={w.id} className="inline-flex items-center gap-1">
            {w.kind === "timer" && (
              <AlarmPill
                alarmTime={w.alarmTime}
                onChange={(v) => update(w.id, v)}
                editing={isEditing}
                setEditing={setEditing}
              />
            )}
            {w.kind === "stopwatch" && (
              <StopwatchConfigPill
                offsetMs={w.stopwatchOffsetMs}
                onChange={(v) => update(w.id, v)}
                editing={isEditing}
                setEditing={setEditing}
              />
            )}
            {w.kind === "countdown" && (
              <CountdownConfigPill
                initialSeconds={w.countdownSeconds}
                onChange={(v) => update(w.id, v)}
                editing={isEditing}
                setEditing={setEditing}
              />
            )}
            <button
              onClick={() => setEditing(!isEditing)}
              className="text-muted-foreground hover:text-foreground"
              title="Edit"
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              onClick={() => remove(w.id)}
              className="text-muted-foreground hover:text-destructive text-xs"
              title="Remove"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
};


// ---------- Precise date picker (vertical dropdowns + lightbox details) ----------
interface PreciseEntry {
  when: string;
  title: string;
  note: string;
  what: string;
  who: string;
  where: string;
}

const PrecisePicker = () => {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [day, setDay] = useState(now.getDate());
  const [hour, setHour] = useState(now.getHours());
  const [minute, setMinute] = useState(now.getMinutes());
  const [second, setSecond] = useState(0);
  const [saved, setSaved] = useState<PreciseEntry[]>([]);
  const [open, setOpen] = useState(true);
  const [form, setForm] = useState<Omit<PreciseEntry, "when">>({
    title: "",
    note: "",
    what: "",
    who: "",
    where: "",
  });

  const whenStr = `${year}-${pad(month)}-${pad(day)} ${pad(hour)}:${pad(minute)}:${pad(second)}`;

  const openLightbox = () => {
    setForm({ title: "", note: "", what: "", who: "", where: "" });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim() && !form.note.trim() && !form.what.trim()) {
      toast.error("Add at least a title, what, or a note before saving.");
      return;
    }
    setSaved((s) => [{ when: whenStr, ...form }, ...s]);
    setOpen(false);
    toast.success(`Saved for ${whenStr}`, {
      description: "Find it below in 'Saved moments' on the Precise tab of your Future Planner.",
      duration: 6000,
    });
  };


  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);

  const Dropdown = ({
    label,
    value,
    onChange,
    options,
    formatOption,
    width = "w-20",
  }: {
    label: string;
    value: number;
    onChange: (n: number) => void;
    options: number[];
    formatOption?: (n: number) => string;
    width?: string;
  }) => (
    <div className="flex flex-col items-start gap-1">
      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</span>
      <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
        <SelectTrigger className={cn("h-8 text-sm font-mono", width)}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {options.map((o) => (
            <SelectItem key={o} value={String(o)} className="font-mono">
              {formatOption ? formatOption(o) : pad(o)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  const noteLines = form.note ? form.note.split("\n").length : 0;
  const NOTE_LIMIT = 8;

  return (
    <>
      <div className="w-full max-w-3xl mx-auto rounded-lg border border-border bg-background p-4 space-y-3">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">
          Pick the precise moment — don't skip a beat
        </div>
        {/* Horizontal timing selection */}
        <div className="flex flex-wrap items-end gap-2">
          <Dropdown label="Year" value={year} onChange={setYear} options={range(now.getFullYear() - 5, now.getFullYear() + 50)} formatOption={(n) => String(n)} width="w-24" />
          <Dropdown label="Month" value={month} onChange={setMonth} options={range(1, 12)} />
          <Dropdown label="Day" value={day} onChange={setDay} options={range(1, 31)} />
          <Dropdown label="Hour" value={hour} onChange={setHour} options={range(0, 23)} />
          <Dropdown label="Minute" value={minute} onChange={setMinute} options={range(0, 59)} />
          <Dropdown label="Second" value={second} onChange={setSecond} options={range(0, 59)} />
          <div className="ml-auto text-[11px] text-muted-foreground font-mono self-center">{whenStr}</div>
        </div>

        <Button onClick={openLightbox} className="w-full mt-2" size="sm">
          Add details for this precise moment
        </Button>

        {saved.length > 0 && (
          <div className="mt-4 space-y-3 border-t border-border pt-3">
            <div className="text-[11px] text-muted-foreground">
              Saved moments appear here and in your Future Planner ({saved.length}).
            </div>
            {saved.map((s, i) => (
              <div key={i} className="text-xs rounded-md border border-border bg-muted/30 p-2">
                <div className="font-mono font-semibold text-primary">{s.when}</div>
                {s.title && <div className="font-semibold text-foreground mt-0.5">{s.title}</div>}
                {s.what && <div className="text-foreground"><span className="text-muted-foreground">What: </span>{s.what}</div>}
                {s.who && <div className="text-foreground"><span className="text-muted-foreground">Who: </span>{s.who}</div>}
                {s.where && <div className="text-foreground"><span className="text-muted-foreground">Where: </span>{s.where}</div>}
                {s.note && <div className="text-foreground mt-1 whitespace-pre-wrap">{s.note}</div>}
              </div>
            ))}
          </div>
        )}
      </div>


      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Precise moment — {whenStr}</DialogTitle>
            <DialogDescription>
              Capture everything for this exact second so nothing is skipped.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-[11px] uppercase tracking-wide text-muted-foreground">Title</label>
              <Input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="What is this moment called?"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wide text-muted-foreground">What's going to happen</label>
              <Textarea
                value={form.what}
                onChange={(e) => setForm((f) => ({ ...f, what: e.target.value }))}
                placeholder="Describe the event…"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] uppercase tracking-wide text-muted-foreground">Who</label>
                <Input
                  value={form.who}
                  onChange={(e) => setForm((f) => ({ ...f, who: e.target.value }))}
                  placeholder="People involved"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wide text-muted-foreground">Where</label>
                <Input
                  value={form.where}
                  onChange={(e) => setForm((f) => ({ ...f, where: e.target.value }))}
                  placeholder="Location"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] uppercase tracking-wide text-muted-foreground">Notes / prompt</label>
                <span className={cn(
                  "text-[10px] font-mono",
                  noteLines > NOTE_LIMIT ? "text-primary" : noteLines >= NOTE_LIMIT - 2 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
                )}>
                  {noteLines} / {NOTE_LIMIT} lines{noteLines > NOTE_LIMIT ? " · scroll ↕" : ""}
                </span>
              </div>
              <Textarea
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                placeholder="Anything else to remember… write vertically, scroll after 8 lines."
                rows={Math.min(8, Math.max(4, noteLines))}
                className="resize-none overflow-y-auto"
                style={{ maxHeight: `${8 * 24 + 16}px` }}
              />
              {noteLines >= NOTE_LIMIT - 1 && noteLines <= NOTE_LIMIT && (
                <p className="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
                  Heads up — after {NOTE_LIMIT} lines the notes area will scroll instead of growing.
                </p>
              )}
            </div>

          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save moment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};



// ---------- Toolbar (Google Docs style) ----------
const ToolbarBtn = ({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: typeof Bold;
  label: string;
  onClick?: () => void;
  active?: boolean;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        onClick={onClick}
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors",
          active && "bg-accent text-foreground",
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </button>
    </TooltipTrigger>
    <TooltipContent side="bottom">{label}</TooltipContent>
  </Tooltip>
);

const exec = (cmd: string, val?: string) => document.execCommand(cmd, false, val);

const DocsToolbar = () => (
  <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/40 px-2 py-1.5">
    <ToolbarBtn icon={Search} label="Search" />
    <ToolbarBtn icon={Undo2} label="Undo" onClick={() => exec("undo")} />
    <ToolbarBtn icon={Redo2} label="Redo" onClick={() => exec("redo")} />
    <ToolbarBtn icon={Printer} label="Print" onClick={() => window.print()} />
    <div className="mx-1 h-5 w-px bg-border" />

    <Select defaultValue="100">
      <SelectTrigger className="h-7 w-[78px] text-xs border-0 bg-transparent hover:bg-accent">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {[50, 75, 90, 100, 125, 150, 200].map((z) => (
          <SelectItem key={z} value={String(z)}>{z}%</SelectItem>
        ))}
      </SelectContent>
    </Select>

    <Select defaultValue="Normal">
      <SelectTrigger className="h-7 w-[120px] text-xs border-0 bg-transparent hover:bg-accent">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {["Title", "Heading 1", "Heading 2", "Heading 3", "Normal"].map((s) => (
          <SelectItem key={s} value={s}>{s}</SelectItem>
        ))}
      </SelectContent>
    </Select>

    <Select defaultValue="Inter" onValueChange={(v) => exec("fontName", v)}>
      <SelectTrigger className="h-7 w-[110px] text-xs border-0 bg-transparent hover:bg-accent">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {FONTS.map((f) => (
          <SelectItem key={f} value={f} style={{ fontFamily: f }}>{f}</SelectItem>
        ))}
      </SelectContent>
    </Select>

    <Select defaultValue="11" onValueChange={(v) => exec("fontSize", String(Math.min(7, Math.max(1, Math.round(Number(v) / 4)))))}>
      <SelectTrigger className="h-7 w-[60px] text-xs border-0 bg-transparent hover:bg-accent">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {FONT_SIZES.map((s) => (
          <SelectItem key={s} value={String(s)}>{s}</SelectItem>
        ))}
      </SelectContent>
    </Select>

    <div className="mx-1 h-5 w-px bg-border" />
    <ToolbarBtn icon={Bold} label="Bold" onClick={() => exec("bold")} />
    <ToolbarBtn icon={Italic} label="Italic" onClick={() => exec("italic")} />
    <ToolbarBtn icon={Underline} label="Underline" onClick={() => exec("underline")} />
    <ToolbarBtn icon={Strikethrough} label="Strikethrough" onClick={() => exec("strikeThrough")} />
    <ToolbarBtn icon={Type} label="Text color" onClick={() => exec("foreColor", "#2563eb")} />
    <ToolbarBtn icon={Highlighter} label="Highlight" onClick={() => exec("hiliteColor", "#fef08a")} />
    <ToolbarBtn icon={Palette} label="Theme" />
    <div className="mx-1 h-5 w-px bg-border" />
    <ToolbarBtn icon={LinkIcon} label="Link" onClick={() => { const u = prompt("URL"); if (u) exec("createLink", u); }} />
    <ToolbarBtn icon={ImageIcon} label="Insert image" />
    <div className="mx-1 h-5 w-px bg-border" />
    <ToolbarBtn icon={AlignLeft} label="Align left" onClick={() => exec("justifyLeft")} />
    <ToolbarBtn icon={AlignCenter} label="Align center" onClick={() => exec("justifyCenter")} />
    <ToolbarBtn icon={AlignRight} label="Align right" onClick={() => exec("justifyRight")} />
    <ToolbarBtn icon={ListChecks} label="Checklist" />
    <ToolbarBtn icon={List} label="Bulleted list" onClick={() => exec("insertUnorderedList")} />
    <ToolbarBtn icon={ListOrdered} label="Numbered list" onClick={() => exec("insertOrderedList")} />

  </div>
);

// ---------- Attachments controls (voice / video / file) ----------
function AttachmentsControls({ wlb, label = "Attachments" }: { wlb: WlbCategory; label?: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)]);
    e.target.value = "";
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("application/x-slot-block-kind", "voice"); }}
        className="cursor-grab active:cursor-grabbing"
        title="Click to record, or drag onto any slot"
      >
        <MediaNoteRecorder kind="audio" wlbCategory={wlb} sourceKind="planner" />
      </div>
      <div
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("application/x-slot-block-kind", "video"); }}
        className="cursor-grab active:cursor-grabbing"
        title="Click to record, or drag onto any slot"
      >
        <MediaNoteRecorder kind="video" wlbCategory={wlb} sourceKind="planner" />
      </div>
      <Button
        size="sm"
        variant="outline"
        className="h-7 cursor-grab active:cursor-grabbing"
        title={`${label} — click to add, or drag onto any slot`}
        onClick={() => fileInputRef.current?.click()}
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "copy"; e.dataTransfer.setData("application/x-slot-block-kind", "file"); }}
      >
        <Paperclip className="w-3.5 h-3.5 mr-1.5" /> Attach file
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={onPick}
      />
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {files.map((f, i) => (
            <span
              key={`${f.name}-${i}`}
              className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px]"
              title={`${f.name} — ${(f.size / 1024).toFixed(1)} KB`}
            >
              <Paperclip className="w-3 h-3" />
              <span className="max-w-[120px] truncate">{f.name}</span>
              <button
                type="button"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))}
              >
                <XIcon className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Reusable inner planner (no PageLayout) ----------
export function FutureCalendarPlanner({
  compact = false,
  defaultScale,
  className,
  liveClock = false,
  hideDocsToolbar = false,
  showAttachments = false,
  attachmentsWlb = "soul" as WlbCategory,
  attachmentsLabel = "Attachments",
}: {
  compact?: boolean;
  defaultScale?: ScaleId;
  className?: string;
  liveClock?: boolean;
  hideDocsToolbar?: boolean;
  showAttachments?: boolean;
  attachmentsWlb?: WlbCategory;
  attachmentsLabel?: string;
} = {}) {
  const [savedDefaultScale, setSavedDefaultScale] = useState<ScaleId>(() => {
    if (typeof window === "undefined") return defaultScale ?? "hour";
    return (localStorage.getItem("future-default-scale") as ScaleId) || defaultScale || "hour";
  });
  const [scaleId, setScaleId] = useState<ScaleId>(defaultScale ?? savedDefaultScale);
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());
  useMemoInterval(() => liveClock && setLiveNow(new Date()), 1000, [liveClock]);
  const [anchor, setAnchor] = useState<Date>(new Date());

  const defaultDirFor = (_id: ScaleId): "asc" | "desc" => "asc";

  const readDir = (id: ScaleId): "asc" | "desc" => {
    if (typeof window === "undefined") return defaultDirFor(id);
    const saved = localStorage.getItem(`future-countdown-slot-dir-${id}`) as "asc" | "desc" | null;
    return saved || defaultDirFor(id);
  };

  const [slotDirs, setSlotDirs] = useState<Record<ScaleId, "asc" | "desc">>(() => {
    const map: Partial<Record<ScaleId, "asc" | "desc">> = {};
    for (const s of SCALES) {
      map[s.id] = readDir(s.id);
    }
    return map as Record<ScaleId, "asc" | "desc">;
  });

  const slotDir = slotDirs[scaleId];

  const setSlotDir = (id: ScaleId, dir: "asc" | "desc") => {
    setSlotDirs((prev) => ({ ...prev, [id]: dir }));
    try { localStorage.setItem(`future-countdown-slot-dir-${id}`, dir); } catch {}
  };

  const scale = SCALES.find((s) => s.id === scaleId)!;
  const rawSlots = useMemo(() => scale.buildSlots(anchor), [scale, anchor]);
  const orderedSlots = useMemo(
    () => (slotDir === "desc" ? [...rawSlots].reverse() : rawSlots),
    [rawSlots, slotDir],
  );

  // 24h vs 12h preference (default 24h "army hours")
  const [use24h, setUse24h] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const v = localStorage.getItem("future-day-use24h");
    return v === null ? true : v === "1";
  });
  useEffect(() => {
    try { localStorage.setItem("future-day-use24h", use24h ? "1" : "0"); } catch {}
  }, [use24h]);

  // Hidden hours per scale (persisted)
  const hiddenKey = `future-hidden-slots-${scaleId}`;
  const [hiddenSlots, setHiddenSlots] = useState<Set<string>>(() => {
    if (typeof window === "undefined") return new Set();
    try {
      const raw = localStorage.getItem(`future-hidden-slots-${defaultScale ?? "hour"}`);
      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch { return new Set(); }
  });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(hiddenKey);
      setHiddenSlots(new Set(raw ? (JSON.parse(raw) as string[]) : []));
    } catch { setHiddenSlots(new Set()); }
  }, [hiddenKey]);
  const persistHidden = (s: Set<string>) => {
    try { localStorage.setItem(hiddenKey, JSON.stringify([...s])); } catch {}
  };
  const hideSlot = (key: string) => {
    setHiddenSlots((prev) => {
      const n = new Set(prev); n.add(key); persistHidden(n); return n;
    });
  };
  const restoreAll = () => {
    setHiddenSlots(() => { const n = new Set<string>(); persistHidden(n); return n; });
  };

  const slots = useMemo(() => {
    let s = orderedSlots;
    if (scaleId === "day" && !use24h) {
      s = s.map((slot) => {
        const h = parseInt(slot.label.slice(0, 2), 10);
        if (Number.isNaN(h)) return slot;
        const dh = h % 12 || 12;
        const ampm = h >= 12 ? "PM" : "AM";
        return { ...slot, label: `${dh}:00 ${ampm}` };
      });
    }
    return s.filter((slot) => !hiddenSlots.has(slot.key));
  }, [orderedSlots, scaleId, use24h, hiddenSlots]);


  const makeDefault = (id: ScaleId) => {
    setSavedDefaultScale(id);
    try { localStorage.setItem("future-default-scale", id); } catch {}
  };

  const shiftAnchor = (dir: 1 | -1) => {
    const d = new Date(anchor);
    switch (scaleId) {
      case "minute": d.setMinutes(d.getMinutes() + dir); break;
      case "hour": d.setHours(d.getHours() + dir); break;
      case "halfDay": d.setHours(d.getHours() + dir * 12); break;
      case "day": d.setDate(d.getDate() + dir); break;
      case "week": d.setDate(d.getDate() + dir * 7); break;
      case "month": d.setMonth(d.getMonth() + dir); break;
      case "quarter": d.setMonth(d.getMonth() + dir * 3); break;
      case "year": d.setFullYear(d.getFullYear() + dir); break;
      case "y2_5": d.setMonth(d.getMonth() + dir * 30); break;
      case "y5": d.setFullYear(d.getFullYear() + dir * 5); break;
      case "y10": d.setFullYear(d.getFullYear() + dir * 10); break;
      case "y15": d.setFullYear(d.getFullYear() + dir * 15); break;
      case "y20": d.setFullYear(d.getFullYear() + dir * 20); break;
      case "y25": d.setFullYear(d.getFullYear() + dir * 25); break;
      case "y50": d.setFullYear(d.getFullYear() + dir * 50); break;
      case "precise": d.setMinutes(d.getMinutes() + dir); break;
    }
    setAnchor(d);
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className={cn("rounded-xl border border-border bg-card shadow-sm overflow-hidden", className)}>
        {/* Title strip */}
        <div className="border-b border-border bg-card/60">
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            {liveClock ? (
              <div className="flex items-center gap-3">
                <CalendarDays className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold tabular-nums tracking-tight">
                  {(() => {
                    const h = liveNow.getHours();
                    const displayH = h % 12 || 12;
                    const ampm = h >= 12 ? "PM" : "AM";
                    return `${displayH}:${pad(liveNow.getMinutes())}:${pad(liveNow.getSeconds())} ${ampm}`;
                  })()}
                </span>
                <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                  {liveNow.toLocaleDateString(undefined, {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  }).toUpperCase()}
                </span>
              </div>
            ) : (
              <>
                <CalendarDays className="h-5 w-5 text-primary" />
                <Input
                  defaultValue="Future Planner — Untitled"
                  className="h-8 max-w-xs border-0 bg-transparent text-sm font-semibold focus-visible:ring-1"
                />
              </>
            )}
            {/* Quick tools moved below scale tabs */}
            <div className="ml-auto flex items-center gap-1.5">
              {scaleId === "day" && (
                <button
                  type="button"
                  onClick={() => setUse24h((v) => !v)}
                  title={use24h ? "Switch to 12-hour time" : "Switch to 24-hour (army) time"}
                  className="h-7 rounded-md border border-border px-2 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {use24h ? "24h" : "12h"}
                </button>
              )}
              {hiddenSlots.size > 0 && (
                <button
                  type="button"
                  onClick={restoreAll}
                  title="Restore eliminated hours"
                  className="h-7 inline-flex items-center gap-1 rounded-md border border-border px-2 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" /> Restore ({hiddenSlots.size})
                </button>
              )}
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => shiftAnchor(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setAnchor(new Date())}>
                Today
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => shiftAnchor(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              {!liveClock && (
                <span className="ml-2 text-xs text-muted-foreground">{fmtDate(anchor)}</span>
              )}
            </div>

          </div>
        </div>

        {!hideDocsToolbar && <DocsToolbar />}

        {/* Scale switcher tabs — checkbox top-left marks default */}
        <div className="border-b border-border bg-muted/20">
          <div className="flex gap-1 overflow-x-auto px-3 py-2">
            {SCALES.map((s) => {
              const isActive = scaleId === s.id;
              const isDefault = savedDefaultScale === s.id;
              return (
                <div
                  key={s.id}
                  className={cn(
                    "relative shrink-0 rounded-md transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); makeDefault(s.id); }}
                    title={isDefault ? "Default scale" : "Set as default"}
                    className={cn(
                      "absolute -top-1 -left-1 h-3.5 w-3.5 rounded-sm border bg-background flex items-center justify-center z-10",
                      isDefault ? "border-primary" : "border-border",
                    )}
                  >
                    {isDefault && <span className="h-2 w-2 rounded-[1px] bg-primary" />}
                  </button>
                  <button
                    onClick={() => setScaleId(s.id)}
                    className="px-3 py-1.5 text-xs font-medium"
                  >
                    {s.short}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timing tools + attachments (below scale tabs) */}
        <div className="px-4 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title="What are these?"
                  className="inline-flex items-center justify-center w-5 h-5 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-72 text-xs space-y-2">
                <div className="font-semibold text-sm">Timing tools</div>
                <div>
                  <div className="font-semibold flex items-center gap-1.5"><AlarmClock className="h-3.5 w-3.5 text-emerald-500" /> Alarm</div>
                  <p className="text-muted-foreground">Rings at a specific clock time (e.g. 7:30 AM) and plays a sound when it fires.</p>
                </div>
                <div>
                  <div className="font-semibold flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-primary" /> Stopwatch</div>
                  <p className="text-muted-foreground">Counts up from zero — use it to time how long an activity takes. Plays a sound when stopped.</p>
                </div>
                <div>
                  <div className="font-semibold flex items-center gap-1.5"><Hourglass className="h-3.5 w-3.5 text-amber-500" /> Countdown</div>
                  <p className="text-muted-foreground">Counts down from a duration you set and plays a sound when it reaches zero.</p>
                </div>
              </PopoverContent>
            </Popover>
            <QuickToolsBar inline />
            {showAttachments && (
              <AttachmentsControls wlb={attachmentsWlb} label={attachmentsLabel} />
            )}
          </div>
        </div>









        {/* Slot list — full width, no division */}
        <div className="px-4 py-5">

          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold">{scale.label}</h3>
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">
                {scaleId === "precise" ? "pick the exact moment" : `${slots.length} ${slots.length === 1 ? "slot" : "slots"} · ${slotDir === "asc" ? "top→bottom low→high" : "top→bottom high→low"}`}
              </p>
              {scaleId !== "precise" && (
              <div className="flex flex-col rounded-md border border-border overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSlotDir(scaleId, "desc")}
                    title="Highest at top (e.g. :60 top → :01 bottom)"
                    className={cn(
                      "px-1.5 py-0.5 hover:bg-accent transition-colors",
                      slotDir === "desc" && "bg-primary text-primary-foreground hover:bg-primary",
                    )}
                  >
                    <ChevronUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlotDir(scaleId, "asc")}
                    title="Lowest at top (e.g. :01 top → :60 bottom — default)"
                    className={cn(
                      "px-1.5 py-0.5 hover:bg-accent transition-colors border-t border-border",
                      slotDir === "asc" && "bg-primary text-primary-foreground hover:bg-primary",
                    )}
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>


          {scaleId === "precise" ? (
            <PrecisePicker />
          ) : (
            <div className="w-full flex flex-col">
              {slots.map((slot) => (
                <SlotCard key={slot.key} slot={slot} onHide={() => hideSlot(slot.key)} wlb={attachmentsWlb} />
              ))}

            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

// ---------- Page ----------
export default function CalendarSync() {
  return (
    <PageLayout showFooter={false}>
      <div className="min-h-[calc(100vh-4rem)] bg-background">
        <div className="w-full px-4 py-6">
          <FutureCalendarPlanner />
        </div>
      </div>
    </PageLayout>
  );
}

