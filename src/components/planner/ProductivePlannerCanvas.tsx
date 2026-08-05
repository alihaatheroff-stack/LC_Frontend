import { useEffect, useRef, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Timer, TimerReset, Clock, CalendarClock, Save, Trash2,
  Play, Pause, RotateCcw, Sparkles, Plus, Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WlbCategory } from "@/components/primitives/WlbSelector";

/* ----------------- Types ----------------- */
type ChipKind = "now" | "countdown" | "stopwatch" | "deadline";

interface InlineChip {
  id: string;
  kind: ChipKind;
  /** ms remaining (countdown) | ms elapsed (stopwatch) | epoch ms (now/deadline) */
  value: number;
  running?: boolean;
  /** for countdown: original ms */
  initial?: number;
  /** for deadline */
  targetIso?: string;
}

interface PlannerLine {
  id: string;
  /** when the line was first written (auto) */
  ts: string; // ISO
  text: string;
  chips: InlineChip[];
  done?: boolean;
}

interface DocState {
  title: string;
  wlb: WlbCategory;
  lines: PlannerLine[];
  updated: string;
}

/* ----------------- Helpers ----------------- */
const nowIso = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);
const STORAGE_KEY = (wlb: string) => `v1-future-planner::${wlb}`;

const fmtTs = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  });
};

const fmtHMS = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

const fmtCountdownToDate = (iso: string) => {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return "now";
  const s = Math.floor(diff / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  return `${m}m ${sec}s`;
};

/* ----------------- Inline Chip ----------------- */
const ChipPill = ({
  chip, tick, onChange, onRemove,
}: {
  chip: InlineChip;
  tick: number;
  onChange: (c: InlineChip) => void;
  onRemove: () => void;
}) => {
  // Drive updates from `tick` (parent) so running chips re-render every second.
  void tick;

  let label = "";
  let icon = <Clock className="w-3 h-3" />;
  let color = "bg-slate-500/15 text-slate-200 border-slate-500/40";

  if (chip.kind === "now") {
    label = fmtTs(new Date(chip.value).toISOString());
    icon = <Clock className="w-3 h-3" />;
    color = "bg-sky-500/15 text-sky-200 border-sky-500/40";
  } else if (chip.kind === "deadline") {
    label = `⏳ ${fmtCountdownToDate(chip.targetIso!)} → ${new Date(chip.targetIso!).toLocaleDateString()}`;
    icon = <CalendarClock className="w-3 h-3" />;
    color = "bg-violet-500/15 text-violet-200 border-violet-500/40";
  } else if (chip.kind === "countdown") {
    label = `⏲ ${fmtHMS(chip.value)}`;
    icon = <Timer className="w-3 h-3" />;
    color = chip.value === 0
      ? "bg-rose-500/20 text-rose-200 border-rose-500/50 animate-pulse"
      : "bg-amber-500/15 text-amber-200 border-amber-500/40";
  } else if (chip.kind === "stopwatch") {
    label = `⏱ ${fmtHMS(chip.value)}`;
    icon = <TimerReset className="w-3 h-3" />;
    color = "bg-emerald-500/15 text-emerald-200 border-emerald-500/40";
  }

  const canToggle = chip.kind === "countdown" || chip.kind === "stopwatch";
  const canReset = canToggle;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 mx-1 rounded-full border text-[11px] font-mono align-middle select-none",
        color,
      )}
      contentEditable={false}
    >
      {icon}
      <span>{label}</span>
      {canToggle && (
        <button
          onClick={() => onChange({ ...chip, running: !chip.running })}
          className="hover:opacity-80"
          title={chip.running ? "Pause" : "Start"}
        >
          {chip.running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        </button>
      )}
      {canReset && (
        <button
          onClick={() =>
            onChange({
              ...chip,
              running: false,
              value: chip.kind === "countdown" ? (chip.initial ?? 0) : 0,
            })
          }
          className="hover:opacity-80"
          title="Reset"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      )}
      <button onClick={onRemove} className="hover:opacity-80 -mr-1" title="Remove">
        ×
      </button>
    </span>
  );
};

/* ----------------- Main Component ----------------- */
export function ProductivePlannerCanvas({
  wlbCategory,
  onSaved,
}: {
  wlbCategory: WlbCategory;
  onSaved?: () => void;
}) {
  const [doc, setDoc] = useState<DocState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY(wlbCategory));
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      title: "",
      wlb: wlbCategory,
      lines: [makeBlankLine()],
      updated: nowIso(),
    };
  });
  const [tick, setTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [focusLineId, setFocusLineId] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function makeBlankLine(): PlannerLine {
    return { id: uid(), ts: nowIso(), text: "", chips: [] };
  }

  // Reload when WLB changes
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY(wlbCategory));
      setDoc(raw ? JSON.parse(raw) : {
        title: "", wlb: wlbCategory, lines: [makeBlankLine()], updated: nowIso(),
      });
    } catch {
      setDoc({ title: "", wlb: wlbCategory, lines: [makeBlankLine()], updated: nowIso() });
    }
  }, [wlbCategory]);

  // Global 1s tick for running chips + auto-grow lines
  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => t + 1);
      setDoc(prev => {
        let changed = false;
        const lines = prev.lines.map(L => {
          if (!L.chips.length) return L;
          const chips = L.chips.map(c => {
            if (!c.running) return c;
            if (c.kind === "countdown") {
              if (c.value <= 1000) {
                changed = true;
                try {
                  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
                  const o = ctx.createOscillator();
                  o.frequency.value = 880;
                  o.connect(ctx.destination);
                  o.start();
                  setTimeout(() => { o.stop(); ctx.close(); }, 350);
                } catch {}
                return { ...c, value: 0, running: false };
              }
              changed = true;
              return { ...c, value: c.value - 1000 };
            }
            if (c.kind === "stopwatch") {
              changed = true;
              return { ...c, value: c.value + 1000 };
            }
            return c;
          });
          return chips === L.chips ? L : { ...L, chips };
        });
        return changed ? { ...prev, lines } : prev;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Persist to localStorage (debounced)
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY(wlbCategory), JSON.stringify(doc)); } catch {}
    }, 400);
  }, [doc, wlbCategory]);

  /* ---- Line operations ---- */
  const updateLine = (id: string, patch: Partial<PlannerLine>) => {
    setDoc(d => ({
      ...d,
      updated: nowIso(),
      lines: d.lines.map(L => L.id === id ? { ...L, ...patch } : L),
    }));
  };

  const addLineAfter = (id: string) => {
    setDoc(d => {
      const idx = d.lines.findIndex(L => L.id === id);
      const nl = makeBlankLine();
      const lines = [...d.lines];
      lines.splice(idx + 1, 0, nl);
      setFocusLineId(nl.id);
      return { ...d, lines, updated: nowIso() };
    });
  };

  const removeLine = (id: string) => {
    setDoc(d => {
      if (d.lines.length === 1) return { ...d, lines: [makeBlankLine()] };
      return { ...d, lines: d.lines.filter(L => L.id !== id) };
    });
  };

  const insertChip = (lineId: string, kind: ChipKind) => {
    let chip: InlineChip;
    if (kind === "now") {
      chip = { id: uid(), kind, value: Date.now() };
    } else if (kind === "deadline") {
      const input = window.prompt("Deadline date/time (YYYY-MM-DD HH:MM)", "");
      if (!input) return;
      const d = new Date(input.replace(" ", "T"));
      if (isNaN(d.getTime())) { toast.error("Invalid date"); return; }
      chip = { id: uid(), kind, value: d.getTime(), targetIso: d.toISOString() };
    } else if (kind === "countdown") {
      const input = window.prompt("Countdown minutes (e.g. 5, 25, 90)", "10");
      if (!input) return;
      const mins = Math.max(1, Math.min(600, Number(input) || 10));
      chip = { id: uid(), kind, value: mins * 60_000, initial: mins * 60_000, running: true };
    } else {
      chip = { id: uid(), kind: "stopwatch", value: 0, running: true };
    }
    setDoc(d => ({
      ...d,
      lines: d.lines.map(L => L.id === lineId ? { ...L, chips: [...L.chips, chip] } : L),
    }));
  };

  const updateChip = (lineId: string, chip: InlineChip) => {
    setDoc(d => ({
      ...d,
      lines: d.lines.map(L => L.id === lineId
        ? { ...L, chips: L.chips.map(c => c.id === chip.id ? chip : c) }
        : L),
    }));
  };

  const removeChip = (lineId: string, chipId: string) => {
    setDoc(d => ({
      ...d,
      lines: d.lines.map(L => L.id === lineId
        ? { ...L, chips: L.chips.filter(c => c.id !== chipId) }
        : L),
    }));
  };

  /* ---- Save to backend (planner notes → goals) ---- */
  const saveToBackend = useCallback(async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Sign in to save to Coordinator"); setSaving(false); return; }

    const body = doc.lines
      .filter(L => L.text.trim() || L.chips.length)
      .map(L => {
        const chipsTxt = L.chips.map(c => {
          if (c.kind === "now") return `[${fmtTs(new Date(c.value).toISOString())}]`;
          if (c.kind === "deadline") return `[⏳ ${new Date(c.targetIso!).toLocaleString()}]`;
          if (c.kind === "countdown") return `[⏲ ${fmtHMS(c.value)}]`;
          return `[⏱ ${fmtHMS(c.value)}]`;
        }).join(" ");
        return `${fmtTs(L.ts)}  ${L.text}${chipsTxt ? " " + chipsTxt : ""}${L.done ? "  ✓" : ""}`;
      })
      .join("\n");

    if (!body.trim()) { toast.info("Nothing to save yet"); setSaving(false); return; }

    const title = doc.title.trim() || `Future Planner — ${new Date().toLocaleDateString()}`;
    const { error } = await supabase.from("goals").insert({
      user_id: user.id,
      title: title.slice(0, 200),
      why_it_matters: body,
      wlb_category: wlbCategory,
      category: "Spiritual",
    });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Saved to Coordinator (Future)");
    onSaved?.();
  }, [doc, wlbCategory, onSaved]);

  const clearAll = () => {
    if (!confirm("Clear the entire page? Saved entries stay in your Coordinator.")) return;
    setDoc({ title: "", wlb: wlbCategory, lines: [makeBlankLine()], updated: nowIso() });
  };

  const lastLineId = () => doc.lines[doc.lines.length - 1].id;

  /* ---- Render ---- */
  return (
    <div className="w-full">
      {/* Google-Docs-style toolbar */}
      <div className="sticky top-0 z-30 mb-3 rounded-xl border border-border bg-[hsl(var(--card))]/95 backdrop-blur shadow-lg">
        <div className="flex flex-wrap items-center gap-1 px-2 py-2">
          <div className="flex items-center gap-2 pr-2 mr-1 border-r border-border/60">
            <Target className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold">Future Planner</span>
            <Badge variant="outline" className="capitalize text-[10px]">{wlbCategory}</Badge>
          </div>

          <ToolbarBtn icon={<Clock className="w-4 h-4" />} label="Timestamp"
            onClick={() => insertChip(lastLineId(), "now")} />
          <ToolbarBtn icon={<Timer className="w-4 h-4 text-amber-400" />} label="Countdown"
            onClick={() => insertChip(lastLineId(), "countdown")} />
          <ToolbarBtn icon={<TimerReset className="w-4 h-4 text-emerald-400" />} label="Stopwatch"
            onClick={() => insertChip(lastLineId(), "stopwatch")} />
          <ToolbarBtn icon={<CalendarClock className="w-4 h-4 text-violet-400" />} label="Deadline"
            onClick={() => insertChip(lastLineId(), "deadline")} />
          <ToolbarBtn icon={<Plus className="w-4 h-4" />} label="New line"
            onClick={() => addLineAfter(lastLineId())} />

          <div className="flex-1" />
          <span className="text-[11px] text-muted-foreground hidden md:block mr-2">
            Auto-saved · {new Date(doc.updated).toLocaleTimeString()}
          </span>
          <Button size="sm" variant="outline" onClick={clearAll} className="gap-1 h-8">
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </Button>
          <Button size="sm" onClick={saveToBackend} disabled={saving} className="gap-1 h-8">
            <Save className="w-3.5 h-3.5" /> {saving ? "Saving…" : "Save"}
          </Button>
        </div>
        <RunningTimersStrip doc={doc} tick={tick} onChipChange={updateChip} onChipRemove={removeChip} />
      </div>

      {/* Lined journal canvas */}
      <div
        className="relative rounded-xl border border-border bg-[hsl(var(--card))]/60 shadow-xl backdrop-blur p-4 sm:p-6"
        style={{
          minHeight: "min(80vh, 900px)",
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, hsl(var(--border) / 0.55) 31px, hsl(var(--border) / 0.55) 32px)",
          backgroundPosition: "0 72px",
        }}
      >
        {/* Title row */}
        <input
          value={doc.title}
          onChange={e => setDoc(d => ({ ...d, title: e.target.value, updated: nowIso() }))}
          placeholder={`Title this future plan… (e.g. "By Dec 31 I walk in …")`}
          className="w-full bg-transparent border-0 outline-none text-2xl sm:text-3xl font-serif font-bold mb-4 placeholder:text-muted-foreground/40"
        />

        {/* Lines */}
        <ol className="space-y-0">
          {doc.lines.map((line, idx) => (
            <LineRow
              key={line.id}
              line={line}
              idx={idx + 1}
              tick={tick}
              autoFocus={focusLineId === line.id}
              onAutoFocused={() => setFocusLineId(null)}
              onChange={(patch) => updateLine(line.id, patch)}
              onEnter={() => addLineAfter(line.id)}
              onRemove={() => removeLine(line.id)}
              onInsertChip={(kind) => insertChip(line.id, kind)}
              onChipChange={(c) => updateChip(line.id, c)}
              onChipRemove={(cid) => removeChip(line.id, cid)}
            />
          ))}
        </ol>

        {/* Tail: add line */}
        <button
          onClick={() => addLineAfter(doc.lines[doc.lines.length - 1].id)}
          className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <Plus className="w-3 h-3" /> Add line
        </button>

        {/* Footer hint */}
        <div className="mt-6 pt-3 border-t border-border/50 text-[11px] text-muted-foreground flex flex-wrap items-center gap-2">
          <Sparkles className="w-3 h-3 text-primary" />
          <span>
            Each line is auto-stamped to the second. Press <kbd className="px-1 rounded bg-muted">Enter</kbd> for a new line,
            <kbd className="px-1 rounded bg-muted">Shift+Enter</kbd> to insert ⏱, ⏲, ⏳, or 🕒 chips inline.
            Lines never end — keep writing the future you believe you've received.
          </span>
        </div>
      </div>
    </div>
  );
}

/* ----------------- Line Row ----------------- */
const LineRow = ({
  line, idx, tick, autoFocus, onAutoFocused,
  onChange, onEnter, onRemove, onInsertChip, onChipChange, onChipRemove,
}: {
  line: PlannerLine;
  idx: number;
  tick: number;
  autoFocus: boolean;
  onAutoFocused: () => void;
  onChange: (p: Partial<PlannerLine>) => void;
  onEnter: () => void;
  onRemove: () => void;
  onInsertChip: (k: ChipKind) => void;
  onChipChange: (c: InlineChip) => void;
  onChipRemove: (id: string) => void;
}) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Auto-resize the textarea so lines never end (grow infinitely)
  const autosize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  };

  useEffect(() => { autosize(); }, [line.text]);
  useEffect(() => {
    if (autoFocus && ref.current) {
      ref.current.focus();
      onAutoFocused();
    }
  }, [autoFocus, onAutoFocused]);

  return (
    <li
      className="group relative flex items-start gap-3 py-1.5 border-b border-dashed border-border/50 hover:bg-muted/20 transition-colors"
    >
      {/* Margin: line# + timestamp */}
      <div className="w-[150px] shrink-0 pt-1 select-none text-right">
        <div className="text-[10px] font-mono text-muted-foreground/60">#{String(idx).padStart(3, "0")}</div>
        <div className="text-[10px] font-mono text-primary/70">{fmtTs(line.ts)}</div>
      </div>

      {/* Checkbox */}
      <button
        onClick={() => onChange({ done: !line.done })}
        className={cn(
          "mt-2 w-4 h-4 rounded border shrink-0 transition-colors",
          line.done ? "bg-emerald-500 border-emerald-500" : "border-muted-foreground/40 hover:border-primary",
        )}
        title="Mark done"
      >
        {line.done && <span className="text-[10px] text-white leading-none">✓</span>}
      </button>

      {/* Editable area */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-baseline">
          <textarea
            ref={ref}
            value={line.text}
            onChange={(e) => {
              const wasEmpty = !line.text;
              onChange({ text: e.target.value, ts: wasEmpty ? nowIso() : line.ts });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onEnter();
              } else if (e.key === "Enter" && e.shiftKey) {
                e.preventDefault();
                setMenuOpen(true);
              } else if (e.key === "Backspace" && !line.text && line.chips.length === 0) {
                e.preventDefault();
                onRemove();
              }
            }}
            rows={1}
            placeholder={idx === 1 ? "Begin… speak the future you believe you've received." : ""}
            className={cn(
              "w-full bg-transparent border-0 outline-none resize-none font-serif text-[15px] leading-7 placeholder:text-muted-foreground/40",
              line.done && "line-through opacity-60",
            )}
            style={{ overflow: "hidden" }}
          />
        </div>

        {/* Chips row */}
        {line.chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-1 mb-1">
            {line.chips.map(c => (
              <ChipPill
                key={c.id}
                chip={c}
                tick={tick}
                onChange={onChipChange}
                onRemove={() => onChipRemove(c.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Hover actions */}
      <div className="relative shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setMenuOpen(o => !o)}
          className="p-1 rounded hover:bg-muted text-muted-foreground"
          title="Insert timing tool"
        >
          <Plus className="w-4 h-4" />
        </button>
        {menuOpen && (
          <div
            onMouseLeave={() => setMenuOpen(false)}
            className="absolute right-0 top-7 z-20 bg-popover border border-border rounded-lg shadow-xl py-1 w-44 text-sm"
          >
            <MenuItem icon={<Clock className="w-3.5 h-3.5" />} label="Timestamp now" onClick={() => { onInsertChip("now"); setMenuOpen(false); }} />
            <MenuItem icon={<Timer className="w-3.5 h-3.5" />} label="Countdown timer" onClick={() => { onInsertChip("countdown"); setMenuOpen(false); }} />
            <MenuItem icon={<TimerReset className="w-3.5 h-3.5" />} label="Stopwatch" onClick={() => { onInsertChip("stopwatch"); setMenuOpen(false); }} />
            <MenuItem icon={<CalendarClock className="w-3.5 h-3.5" />} label="Deadline date" onClick={() => { onInsertChip("deadline"); setMenuOpen(false); }} />
            <div className="border-t border-border my-1" />
            <MenuItem icon={<Trash2 className="w-3.5 h-3.5" />} label="Delete line" onClick={() => { onRemove(); setMenuOpen(false); }} danger />
          </div>
        )}
      </div>
    </li>
  );
};

const MenuItem = ({
  icon, label, onClick, danger,
}: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-2 px-3 py-1.5 hover:bg-muted text-left",
      danger && "text-rose-500 hover:text-rose-400",
    )}
  >
    {icon}
    <span>{label}</span>
  </button>
);

/* ----------------- Toolbar Button ----------------- */
const ToolbarBtn = ({
  icon, label, onClick,
}: { icon: React.ReactNode; label: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    title={label}
    className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium text-foreground/90 hover:bg-muted hover:text-foreground transition-colors"
  >
    {icon}
    <span className="hidden sm:inline">{label}</span>
  </button>
);

/* ----------------- Running Timers Strip ----------------- */
const RunningTimersStrip = ({
  doc, tick, onChipChange, onChipRemove,
}: {
  doc: DocState; tick: number;
  onChipChange: (lineId: string, c: InlineChip) => void;
  onChipRemove: (lineId: string, cid: string) => void;
}) => {
  const items: { lineId: string; chip: InlineChip }[] = [];
  doc.lines.forEach(L => L.chips.forEach(c => {
    if (c.kind === "countdown" || c.kind === "stopwatch" || c.kind === "deadline") {
      items.push({ lineId: L.id, chip: c });
    }
  }));
  if (!items.length) return null;
  return (
    <div className="flex items-center gap-2 px-2 py-1.5 border-t border-border/60 overflow-x-auto">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">Live</span>
      {items.map(({ lineId, chip }) => (
        <ChipPill
          key={chip.id}
          chip={chip}
          tick={tick}
          onChange={(c) => onChipChange(lineId, c)}
          onRemove={() => onChipRemove(lineId, chip.id)}
        />
      ))}
    </div>
  );
};
