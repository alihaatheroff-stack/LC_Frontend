import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { Reorder } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CoordinatorProvider,
  useCoordinator,
  StateSelector,
  MaturityLevel,
  WlbSelector,
  PerspectiveTabs,
  MediaNoteRecorder,
  WLB_CATEGORIES,
  tierFor,
  CoordinatorBrainPanel,
  TimestampedNotesPanel,
} from "@/components/primitives";
import { PublishTestimonyDialog } from "@/pages/system/PublishTestimonyDialog";
import {
  BookOpen,
  PenLine,
  Compass,
  Network,
  Users,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Eye,
  EyeOff,
  Quote,
  Brain,
  Heart,
  AlertTriangle,
  CheckCircle2,
  Church,
  Bot,
  Clock,
  Target,
  ArrowRight,
  Video,
  Plus,
  GripVertical,
  Activity,
  Timer,
  TimerReset,
  CalendarDays,
  Play,
  Pause,
  RotateCcw,
  User as UserIcon,
  LayoutDashboard,
  MessageCircle,
  Bell,
  Camera,
  Info,
  LogOut,
  X,
  Pencil,
  Search,
  Undo2,
  Redo2,
  Printer,
  Image as ImageIcon,
  Link2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  ListChecks,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Type,
  ChevronDown,
  MoreVertical,
  FilePlus,
  Minus,
  Palette,
  Highlighter,
  Indent,
  Outdent,
  SpellCheck,
  MessageSquare,
  BookOpenCheck,
  Glasses,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProductivePlannerCanvas } from "@/components/planner/ProductivePlannerCanvas";
import { FutureCalendarPlanner } from "@/pages/CalendarSync";


type StepId = "past" | "current" | "future" | "coordinator" | "connect";

const STEPS: {
  id: StepId;
  number: number;
  title: string;
  subtitle: string;
  icon: any;
  color: string;
}[] = [
  {
    id: "past",
    number: 1,
    title: "Story-tell",
    subtitle: "Anonymous or Unveiled. Raw narrative becomes testimony — with all chapter perspectives nested inside.",
    icon: BookOpen,
    color: "from-amber-500 to-orange-500",
  },
  {
    id: "current",
    number: 2,
    title: "Current (Journal)",
    subtitle: "Encounter prayer + present-reality journaling.",
    icon: PenLine,
    color: "from-emerald-500 to-teal-500",
  },
  {
    id: "future",
    number: 3,
    title: "Planner",
    subtitle: "Believe you receive (Mark 11:24). Align with what God says.",
    icon: Compass,
    color: "from-sky-500 to-indigo-500",
  },
  {
    id: "coordinator",
    number: 4,
    title: "Coordinator",
    subtitle: "Past → Present → Future, woven into one unified journey.",
    icon: Network,
    color: "from-violet-500 to-fuchsia-500",
  },
  {
    id: "connect",
    number: 5,
    title: "Connect",
    subtitle: "Omegle-style smart match with similar profiles across the network.",
    icon: Video,
    color: "from-rose-500 to-orange-500",
  },
];

const STORY_SECTIONS = [
  { id: "story", number: 1, title: "Story", desc: "Your raw narrative — what happened", color: "from-amber-500 to-orange-500" },
  { id: "bible", number: 2, title: "Bible (Godly Perspective)", desc: "Scripture's view on your story", color: "from-sky-500 to-indigo-500" },
  { id: "boc", number: 3, title: "Body of Christ Take (BOC)", desc: "How the Church sees it", color: "from-violet-500 to-fuchsia-500" },
  { id: "good", number: 4, title: "Good", desc: "What was good in this season", color: "from-emerald-500 to-teal-500" },
  { id: "ai", number: 5, title: "AI's Take", desc: "Pattern + perspective from AI", color: "from-cyan-500 to-blue-500" },
  { id: "bad", number: 6, title: "Bad", desc: "What was painful or wrong", color: "from-rose-500 to-pink-500" },
  { id: "readers", number: 7, title: "Reader's Take", desc: "What others reflect back", color: "from-yellow-500 to-amber-500" },
  { id: "nowwhat", number: 8, title: "Now What for Reader", desc: "Takeaway / action for the reader", color: "from-lime-500 to-green-500" },
  { id: "reframe", number: 9, title: "Reframe (My Reflection Now)", desc: "Toggleable — how I see it today", color: "from-fuchsia-500 to-purple-500" },
];

const buildStoryTemplate = (focusId: string) => {
  const lines: string[] = ["# My Story\n"];
  STORY_SECTIONS.forEach((s) => {
    const marker = s.id === focusId ? "  ← start here" : "";
    lines.push(`\n## ${s.number}. ${s.title}${marker}`);
    lines.push(`_${s.desc}_`);
    lines.push("");
  });
  return lines.join("\n");
};

const SystemV1 = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  // Detect step from the URL pathname (e.g. /v1system/past) — takes precedence over ?step=
  const stepFromPath = (() => {
    const m = location.pathname.match(/^\/v1system\/(past|current|future|coordinator|connect)\/?$/i);
    return m ? (m[1].toLowerCase() as StepId) : null;
  })();
  const stepFromUrl = (stepFromPath ?? (searchParams.get("step") as StepId | null));
  const [active, setActive] = useState<StepId>(() => {
    if (stepFromUrl && STEPS.some((s) => s.id === stepFromUrl)) return stepFromUrl;
    try {
      const saved = localStorage.getItem("systemv1-active-step") as StepId | null;
      if (saved && STEPS.some((s) => s.id === saved)) return saved;
    } catch {}
    return "past";
  });
  const [anonymous, setAnonymous] = useState(true);

  // Keep state in sync with the URL (back/forward + deep links)
  useEffect(() => {
    if (stepFromUrl && STEPS.some((s) => s.id === stepFromUrl) && stepFromUrl !== active) {
      setActive(stepFromUrl);
    }
  }, [stepFromUrl]);

  useEffect(() => {
    try { localStorage.setItem("systemv1-active-step", active); } catch {}
    // Don't push ?step= back into the URL when we're on a step-named path like /v1system/past
    if (stepFromPath) return;
    if (searchParams.get("step") !== active) {
      const next = new URLSearchParams(searchParams);
      next.set("step", active);
      setSearchParams(next, { replace: true });
    }
  }, [active]);

  return (
    <MainLayout>
      <CoordinatorProvider>
        <SystemV1Header active={active} setActive={setActive} />
        <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">

          {/* Content */}
          <section className="w-full min-h-screen p-0">
            {active === "past" && (
              <PastStep anonymous={anonymous} setAnonymous={setAnonymous} />
            )}
            {active === "current" && <CurrentStep />}
            {active === "future" && <FutureStep />}
            {active === "coordinator" && <CoordinatorStep />}
            {active === "connect" && <ConnectStep />}
          </section>
        </div>
      </CoordinatorProvider>
    </MainLayout>
  );
};

/* -------- Google-Docs-style formatting toolbar (with Chapter & Perspective dropdowns) -------- */
const useLocalList = (key: string, initial: string[] = []) => {
  const [items, setItems] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(items)); } catch {}
  }, [key, items]);
  return [items, setItems] as const;
};

const ListDropdown = ({
  label,
  icon: Icon,
  storageKey,
  addPrompt,
  findPrompt,
  removePrompt,
  initial = [],
}: {
  label: string;
  icon: any;
  storageKey: string;
  addPrompt: string;
  findPrompt: string;
  removePrompt: string;
  initial?: string[];
}) => {
  const [items, setItems] = useLocalList(storageKey, initial);
  const [selected, setSelected] = useState<string | null>(items[0] || null);

  const add = () => {
    const v = window.prompt(addPrompt)?.trim();
    if (!v) return;
    if (items.includes(v)) { setSelected(v); return; }
    setItems([...items, v]);
    setSelected(v);
  };
  const find = () => {
    const v = window.prompt(findPrompt)?.trim();
    if (!v) return;
    const hit = items.find((x) => x.toLowerCase().includes(v.toLowerCase()));
    if (hit) setSelected(hit);
    else toast.message(`No ${label.toLowerCase()} matches "${v}"`);
  };
  const remove = (name?: string) => {
    const target = name ?? window.prompt(removePrompt)?.trim();
    if (!target) return;
    if (!window.confirm(`Remove ${label.toLowerCase()} "${target}"?`)) return;
    const next = items.filter((x) => x !== target);
    setItems(next);
    if (selected === target) setSelected(next[0] || null);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-[13px]">
          <Icon className="w-3.5 h-3.5" />
          <span className="max-w-[140px] truncate">{selected || label}</span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuItem onClick={find}>
          <Search className="w-3.5 h-3.5 mr-2" /> Find {label.toLowerCase()}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={add}>
          <Plus className="w-3.5 h-3.5 mr-2" /> Add {label.toLowerCase()}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => remove()}>
          <Trash2 className="w-3.5 h-3.5 mr-2" /> Remove {label.toLowerCase()}
        </DropdownMenuItem>
        {items.length > 0 && (
          <>
            <div className="px-2 pt-2 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">All</div>
            {items.map((it) => (
              <DropdownMenuItem
                key={it}
                onClick={() => setSelected(it)}
                className="flex items-center justify-between"
              >
                <span className="truncate">{it}</span>
                {selected === it && <CheckCircle2 className="w-3 h-3 text-emerald-500 ml-2" />}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const TBtn = ({ icon: Icon, title, onClick }: { icon: any; title: string; onClick?: () => void }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    className="h-7 w-7 inline-flex items-center justify-center rounded hover:bg-accent text-foreground/80"
  >
    <Icon className="w-3.5 h-3.5" />
  </button>
);

const TSep = () => <div className="h-5 w-px bg-border mx-1" />;

const DocsFormattingToolbar = ({
  docId,
  status,
  lastSyncedAt,
  onNewDoc,
  onOpenInLcDocs,
}: {
  docId?: string | null;
  status?: "idle" | "saving" | "synced" | "error";
  lastSyncedAt?: Date | null;
  onNewDoc?: () => void;
  onOpenInLcDocs?: () => void;
} = {}) => {
  const [zoom, setZoom] = useState("100%");
  const [style, setStyle] = useState("Normal text");
  const [font, setFont] = useState("Times New Roman");
  const [size, setSize] = useState(11);

  return (
    <div className="w-full px-3 mb-1 flex items-center gap-0.5 flex-wrap border-b border-border/40 pb-1">
      {/* Menu items inlined (File / Edit / View / ...) */}
      {["File","Edit","View","Insert","Format","Tools","Extensions","Help"].map((m) => (
        <button
          key={m}
          type="button"
          className="px-1.5 py-0.5 rounded hover:bg-accent text-[13px] text-foreground/80"
        >
          {m}
        </button>
      ))}
      <TSep />
      <TBtn icon={Search} title="Search the menus" />
      <TBtn icon={Undo2} title="Undo" onClick={() => document.execCommand("undo")} />
      <TBtn icon={Redo2} title="Redo" onClick={() => document.execCommand("redo")} />
      <TBtn icon={Printer} title="Print" onClick={() => window.print()} />
      <TBtn icon={SpellCheck} title="Spelling and grammar" />
      <TBtn icon={Palette} title="Paint format" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-[12px]">
            {zoom} <ChevronDown className="w-3 h-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {["50%","75%","90%","100%","125%","150%","200%"].map((z) => (
            <DropdownMenuItem key={z} onClick={() => setZoom(z)}>{z}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <TSep />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-[13px] min-w-[120px] justify-between">
            <span className="truncate">{style}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {["Normal text","Title","Subtitle","Heading 1","Heading 2","Heading 3"].map((s) => (
            <DropdownMenuItem key={s} onClick={() => setStyle(s)}>{s}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <TSep />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 px-2 gap-1 text-[13px] min-w-[140px] justify-between">
            <span className="truncate">{font}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {["Times New Roman","Arial","Calibri","Georgia","Roboto","Courier New","Verdana"].map((f) => (
            <DropdownMenuItem key={f} onClick={() => setFont(f)}>{f}</DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <TSep />
      <button type="button" onClick={() => setSize((s) => Math.max(6, s - 1))} className="h-7 w-6 rounded hover:bg-accent text-sm">−</button>
      <div className="h-7 min-w-[28px] px-1 text-center text-[12px] inline-flex items-center justify-center border border-border rounded">{size}</div>
      <button type="button" onClick={() => setSize((s) => Math.min(96, s + 1))} className="h-7 w-6 rounded hover:bg-accent text-sm">+</button>
      <TSep />

      <TBtn icon={Bold} title="Bold" />
      <TBtn icon={Italic} title="Italic" />
      <TBtn icon={Underline} title="Underline" />
      <TBtn icon={Strikethrough} title="Strikethrough" />
      <TBtn icon={Type} title="Text color" />
      <TBtn icon={Highlighter} title="Highlight color" />
      <TSep />
      <TBtn icon={Link2} title="Insert link" />
      <TBtn icon={MessageSquare} title="Add comment" />
      <TBtn icon={ImageIcon} title="Insert image" />
      <TSep />

      <TBtn icon={AlignLeft} title="Left align" />
      <TBtn icon={AlignCenter} title="Center align" />
      <TBtn icon={AlignRight} title="Right align" />
      <TBtn icon={AlignJustify} title="Justify" />
      <TSep />
      <TBtn icon={List} title="Bulleted list" />
      <TBtn icon={ListOrdered} title="Numbered list" />
      <TBtn icon={ListChecks} title="Checklist" />
      <TBtn icon={Outdent} title="Decrease indent" />
      <TBtn icon={Indent} title="Increase indent" />
      <TBtn icon={Minus} title="Clear formatting" />
      <TSep />

      <ListDropdown
        label="Chapter"
        icon={BookOpenCheck}
        storageKey="systemv1-storywriter-chapters"
        addPrompt="Name your new chapter"
        findPrompt="Find chapter (search by name)"
        removePrompt="Type the exact chapter name to eliminate"
      />
      <ListDropdown
        label="Perspective"
        icon={Glasses}
        storageKey="systemv1-storywriter-perspectives"
        addPrompt="Add a perspective (e.g. First person, Mentor, Future self)"
        findPrompt="Find perspective"
        removePrompt="Type the exact perspective to erase"
      />

      <div className="ml-auto flex items-center gap-1">
        {status && (
          <span className="text-[11px] text-muted-foreground flex items-center gap-1 px-1">
            {status === "saving" && <><Clock className="w-3 h-3 animate-pulse" /> Saving…</>}
            {status === "synced" && <><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Synced{lastSyncedAt ? ` · ${lastSyncedAt.toLocaleTimeString()}` : ""}</>}
            {status === "error" && <><AlertTriangle className="w-3 h-3 text-destructive" /> Sync failed</>}
            {status === "idle" && <span className="opacity-60">Draft</span>}
          </span>
        )}
        {onNewDoc && <TBtn icon={FilePlus} title="New document" onClick={onNewDoc} />}
        {onOpenInLcDocs && (
          <button
            type="button"
            disabled={!docId}
            onClick={onOpenInLcDocs}
            title="Open in LC Docs"
            className="h-7 px-2 inline-flex items-center gap-1 rounded hover:bg-accent text-[12px] text-foreground/80 disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <ArrowRight className="w-3.5 h-3.5" /> Open
          </button>
        )}
        <TBtn icon={Eye} title="Editing mode" />
        <TBtn icon={MoreVertical} title="More" />
      </div>

    </div>
  );
};

/* -------- Inline Story Writer (auto-syncs to LC Drive Story-tell) -------- */
const StoryWriter = ({
  activeWlb,
  refreshBalance,
}: {
  activeWlb: any;
  refreshBalance: () => void;
}) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [docId, setDocId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "synced" | "error">("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  // Restore unsaved draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem("systemv1-storywriter-draft");
      if (raw) {
        const d = JSON.parse(raw);
        setTitle(d.title || "");
        setBody(d.body || "");
        setDocId(d.docId || null);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "systemv1-storywriter-draft",
        JSON.stringify({ title, body, docId })
      );
    } catch {}
  }, [title, body, docId]);

  // Debounced auto-save to documents (LC Drive Story-tell folder = title prefix "My Story —")
  useEffect(() => {
    if (!title.trim() && !body.trim()) return;
    setStatus("saving");
    const timer = setTimeout(async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setStatus("idle"); return; }
        const finalTitle = `My Story — ${title.trim() || "Untitled"}`;
        if (!docId) {
          const { data, error } = await supabase
            .from("documents")
            .insert({
              title: finalTitle,
              content: { text: body, html: body.replace(/\n/g, "<br/>") },
              owner_id: user.id,
              wlb_category: activeWlb,
            })
            .select()
            .single();
          if (error || !data) { setStatus("error"); return; }
          setDocId(data.id);
          refreshBalance();
        } else {
          const { error } = await supabase
            .from("documents")
            .update({
              title: finalTitle,
              content: { text: body, html: body.replace(/\n/g, "<br/>") },
            })
            .eq("id", docId);
          if (error) { setStatus("error"); return; }
        }
        setStatus("synced");
        setLastSyncedAt(new Date());
      } catch {
        setStatus("error");
      }
    }, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, body]);

  const newDoc = () => {
    if ((title || body) && !window.confirm("Start a new story? Current draft is already synced to LC Drive.")) return;
    setTitle("");
    setBody("");
    setDocId(null);
    setStatus("idle");
    setLastSyncedAt(null);
  };

  // Google-Docs-style ruler (full width, ticks every 1/8")
  const ruler = (
    <div className="relative h-5 w-full select-none text-[9px] text-muted-foreground">
      <div className="absolute inset-x-0 bottom-0 flex">
        {Array.from({ length: 8 * 8 + 1 }).map((_, i) => {
          const isInch = i % 8 === 0;
          const isHalf = i % 4 === 0;
          return (
            <div key={i} className="flex-1 flex flex-col items-center justify-end relative">
              <div
                className={`w-px ${isInch ? "h-3 bg-foreground/60" : isHalf ? "h-2 bg-foreground/40" : "h-1 bg-foreground/25"}`}
              />
              {isInch && i > 0 && i < 64 && (
                <span className="absolute -top-0.5 leading-none">{i / 8}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // Vertical rulers (left & right of paper, full page height)
  const vRuler = (
    <div className="relative w-5 min-h-[calc(100vh-160px)] select-none text-[9px] text-muted-foreground shrink-0">
      <div className="absolute inset-y-0 right-0 flex flex-col">
        {Array.from({ length: 11 * 8 + 1 }).map((_, i) => {
          const isInch = i % 8 === 0;
          const isHalf = i % 4 === 0;
          return (
            <div key={i} className="flex-1 flex items-center justify-end relative">
              <div
                className={`h-px ${isInch ? "w-3 bg-foreground/60" : isHalf ? "w-2 bg-foreground/40" : "w-1 bg-foreground/25"}`}
              />
              {isInch && i > 0 && i < 88 && (
                <span className="absolute right-3.5 -translate-y-1/2 leading-none">{i / 8}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {/* Merged menu bar + formatting toolbar — Google Docs style */}
      <DocsFormattingToolbar
        docId={docId}
        status={status}
        lastSyncedAt={lastSyncedAt}
        onNewDoc={newDoc}
        onOpenInLcDocs={() => docId && navigate(`/document/${docId}`)}
      />

      {/* Publish current story as a public testimony (inline, no separate page) */}
      <div className="flex justify-end px-2 py-1 border-b bg-muted/30">
        <PublishTestimonyDialog getStory={() => ({ title, body })} />
      </div>

      {/* Horizontal ruler */}
      {ruler}

      {/* Paper + vertical rulers */}
      <div className="flex items-start justify-stretch gap-0 pb-0 w-full">
        {vRuler}
        <div
          className="bg-white dark:bg-zinc-50 text-zinc-900 shadow-none border-0 w-full min-h-[calc(100vh-160px)] px-[1in] py-[1in]"
        >
          <textarea
            placeholder="Begin writing your story here…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full h-full min-h-[calc(100vh-260px)] resize-none outline-none bg-transparent text-[11pt] leading-[1.6] font-serif placeholder:text-zinc-400"
            style={{ fontFamily: "'Times New Roman', Georgia, serif" }}
          />
        </div>
        {vRuler}
      </div>
    </div>
  );
};

/* -------- Story Sections right sidebar (Past page) -------- */
const StorySectionsSidebar = ({
  open,
  onClose,
  onOpen,
  sections,
  setSections,
  addSection,
  removeSection,
  startRename,
  renamingId,
  renameValue,
  setRenameValue,
  commitRename,
  startStoryFromSection,
  creating,
}: {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  sections: any[];
  setSections: (v: any[]) => void;
  addSection: () => void;
  removeSection: (id: string) => void;
  startRename: (id: string, current: string) => void;
  renamingId: string | null;
  renameValue: string;
  setRenameValue: (v: string) => void;
  commitRename: () => void;
  startStoryFromSection: (id: string, title: string) => void;
  creating: string | null;
}) => {
  return (
    <>
      {/* Collapsed tab — always visible when sidebar is hidden */}
      {!open && (
        <button
          type="button"
          onClick={onOpen}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-primary text-primary-foreground px-2 py-4 rounded-l-md shadow-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
          style={{ writingMode: "vertical-rl" }}
          aria-label="Open Story Sections"
          title="Story Sections"
        >
          <BookOpen className="w-4 h-4" />
          <span className="text-xs font-semibold tracking-wide">Story Sections</span>
        </button>
      )}

      {/* Expanded right sidebar */}
      {open && (
        <div className="fixed top-[6.5rem] right-0 z-40 w-80 h-[calc(100vh-6.5rem)] bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 border-l shadow-2xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm">Story Sections</h3>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={addSection} title="Add section">
                <Plus className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  if (sections.length === 0) return;
                  removeSection(sections[sections.length - 1].id);
                }}
                title="Remove last section"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose} title="Hide sidebar">
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-3">
            <p className="text-xs text-muted-foreground mb-3">
              Drag to reorder. Click a section to start writing from it.
            </p>
            <Reorder.Group axis="y" values={sections} onReorder={setSections} className="space-y-2">
              {sections.map((s: any, idx: number) => (
                <Reorder.Item key={s.id} value={s.id}>
                  <div className="group rounded-lg border bg-background p-2.5 hover:shadow-sm transition-shadow">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 cursor-grab active:cursor-grabbing text-muted-foreground">
                        <GripVertical className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-5 rounded-full bg-gradient-to-b ${s.color} shrink-0`} />
                          <span className="text-[10px] font-bold w-5 h-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          {renamingId === s.id ? (
                            <Input
                              autoFocus
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onBlur={commitRename}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitRename();
                                if (e.key === "Escape") commitRename();
                              }}
                              className="h-6 text-xs px-1 py-0"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => startRename(s.id, s.title)}
                              className="text-xs font-semibold truncate hover:underline text-left"
                              title="Rename"
                            >
                              {s.title}
                            </button>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-1 truncate">{s.desc}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 mt-2 text-xs gap-1 px-2"
                          disabled={creating === s.id}
                          onClick={() => startStoryFromSection(s.id, s.title)}
                        >
                          {creating === s.id ? (
                            <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <PenLine className="w-3 h-3" />
                          )}
                          Write from this section
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        onClick={() => removeSection(s.id)}
                        title="Remove section"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>
        </div>
      )}
    </>
  );
};

/* -------- Step 2: PAST -------- */
const PastStep = ({
  anonymous,
  setAnonymous,
}: {
  anonymous: boolean;
  setAnonymous: (v: boolean) => void;
}) => {
  const navigate = useNavigate();
  const { activeWlb, refreshBalance } = useCoordinator();
  const [creating, setCreating] = useState<string | null>(null);
  const [chapters, setChapters] = useState<{ id: string; title: string }[]>([]);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [selectedChapters, setSelectedChapters] = useState<Record<string, boolean>>({});
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  // Right-sidebar visibility for the Story sections card (Past page only).
  // Hidden = make room for upcoming content in this slot.
  const [showStoryCard, setShowStoryCard] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem("systemv1-past-show-story-card");
      return v === null ? true : v === "1";
    } catch { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem("systemv1-past-show-story-card", showStoryCard ? "1" : "0"); } catch {}
  }, [showStoryCard]);
  const [storySections, setStorySections] = useState(() => {
    try {
      const saved = localStorage.getItem("systemv1-section-order");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return STORY_SECTIONS;
  });

  useEffect(() => {
    localStorage.setItem("systemv1-section-order", JSON.stringify(storySections));
  }, [storySections]);

  const SECTION_COLORS = [
    "from-amber-500 to-orange-500",
    "from-sky-500 to-indigo-500",
    "from-violet-500 to-fuchsia-500",
    "from-emerald-500 to-teal-500",
    "from-cyan-500 to-blue-500",
    "from-rose-500 to-pink-500",
    "from-yellow-500 to-amber-500",
    "from-lime-500 to-green-500",
    "from-fuchsia-500 to-purple-500",
  ];

  const addSection = () => {
    const name = window.prompt("Name your new section:");
    if (!name || !name.trim()) return;
    const id = `sec-${Date.now()}`;
    const color = SECTION_COLORS[storySections.length % SECTION_COLORS.length];
    setStorySections((prev: any[]) => [
      ...prev,
      { id, number: prev.length + 1, title: name.trim(), desc: "Your section", color },
    ]);
  };

  const removeSection = (id: string) => {
    setStorySections((prev: any[]) => prev.filter((s) => s.id !== id));
  };

  const startRename = (id: string, current: string) => {
    setRenamingId(id);
    setRenameValue(current);
  };

  const commitRename = () => {
    if (!renamingId) return;
    const val = renameValue.trim();
    if (val) {
      setStorySections((prev: any[]) =>
        prev.map((s) => (s.id === renamingId ? { ...s, title: val } : s))
      );
    }
    setRenamingId(null);
  };

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("documents")
        .select("id,title")
        .eq("owner_id", user.id)
        .ilike("title", "My Story%")
        .order("updated_at", { ascending: false })
        .limit(50);
      if (data) setChapters(data as any);
    })();
  }, []);

  // Listen for header toolbar actions (Sections dropdown)
  useEffect(() => {
    const onAddSection = () => addSection();
    const onRemoveLast = () => {
      setStorySections((prev: any[]) => {
        if (prev.length === 0) { toast.info("No sections to remove"); return prev; }
        toast.success(`Removed "${prev[prev.length - 1].title}"`);
        return prev.slice(0, -1);
      });
    };
    const onAddChapter = () => createNewChapter();
    window.addEventListener("lc-add-section", onAddSection);
    window.addEventListener("lc-remove-section", onRemoveLast);
    window.addEventListener("lc-add-chapter", onAddChapter);
    return () => {
      window.removeEventListener("lc-add-section", onAddSection);
      window.removeEventListener("lc-remove-section", onRemoveLast);
      window.removeEventListener("lc-add-chapter", onAddChapter);
    };
  }, []);


  const toggleChapter = (id: string) => {
    setSelectedChapters((p) => ({ ...p, [id]: !p[id] }));
  };

  const openChapter = (id: string) => {
    setChaptersOpen(false);
    navigate(`/document/${id}`);
  };

  const createNewChapter = async () => {
    const title = window.prompt("Name your new chapter");
    if (!title) return;
    setCreating("new");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to start your story");
      navigate("/auth");
      setCreating(null);
      return;
    }
    const text = buildStoryTemplate("story");
    const { data, error } = await supabase
      .from("documents")
      .insert({
        title: `My Story — ${title}`,
        content: { text },
        owner_id: user.id,
        wlb_category: activeWlb,
      })
      .select()
      .single();
    setCreating(null);
    if (error || !data) {
      toast.error("Could not create chapter");
      return;
    }
    toast.success("Chapter created");
    refreshBalance();
    navigate(`/document/${data.id}`);
  };


  const startStoryFromSection = async (sectionId: string, sectionTitle: string) => {
    setCreating(sectionId);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to start your story");
      navigate("/auth");
      setCreating(null);
      return;
    }
    const text = buildStoryTemplate(sectionId);
    const { data, error } = await supabase
      .from("documents")
      .insert({
        title: `My Story — starting at ${sectionTitle}`,
        content: { text },
        owner_id: user.id,
        wlb_category: activeWlb,
      })
      .select()
      .single();
    setCreating(null);
    if (error || !data) {
      toast.error("Could not create story document");
      return;
    }
    toast.success("Story created — also available in LC Drive");
    refreshBalance();
    navigate(`/document/${data.id}`);
  };


  return (
    <div className="space-y-6 relative">
      {/* Inline LC Docs writer — auto-syncs to LC Drive Story-tell folder */}
      <StoryWriter activeWlb={activeWlb} refreshBalance={refreshBalance} />

      {/* Right-edge Story Sections sidebar (Past page only) */}
      <StorySectionsSidebar
        open={showStoryCard}
        onClose={() => setShowStoryCard(false)}
        onOpen={() => setShowStoryCard(true)}
        sections={storySections}
        setSections={setStorySections}
        addSection={addSection}
        removeSection={removeSection}
        startRename={startRename}
        renamingId={renamingId}
        renameValue={renameValue}
        setRenameValue={setRenameValue}
        commitRename={commitRename}
        startStoryFromSection={startStoryFromSection}
        creating={creating}
      />
    </div>
  );
};

/* -------- Step 3: CURRENT (JOURNAL) -------- */
const CURRENT_SECTIONS = [
  { id: "header", label: "Step header" },
  { id: "reminders", label: "Reminders" },
  { id: "wlb_current", label: "How is your work-life balance currently?" },
  { id: "day_start", label: "What time does your day start?" },
  { id: "state", label: "Where you are today (State + Maturity)" },
  { id: "checkin", label: "Today's check-in (voice/video)" },
  { id: "perspective", label: "Which lens (Perspective tabs)" },
  { id: "notes", label: "Timestamped journal notes" },
] as const;

type CurrentSectionId = typeof CURRENT_SECTIONS[number]["id"];

const useCurrentVisibility = () => {
  const [vis, setVis] = useState<Record<CurrentSectionId, boolean>>(() => {
    try {
      const raw = localStorage.getItem("systemv1-current-section-visibility-v3");
      if (raw) return JSON.parse(raw);
    } catch {}
    return CURRENT_SECTIONS.reduce(
      (acc, s) => ({ ...acc, [s.id]: false }),
      {} as Record<CurrentSectionId, boolean>
    );
  });
  useEffect(() => {
    try {
      localStorage.setItem("systemv1-current-section-visibility-v3", JSON.stringify(vis));
    } catch {}
  }, [vis]);
  const toggle = (id: CurrentSectionId) =>
    setVis((v) => ({ ...v, [id]: !v[id] }));
  return { vis, setVis, toggle };
};

const CurrentSectionsSidebar = ({
  open,
  onClose,
  onOpen,
  vis,
  toggle,
  setVis,
}: {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
  vis: Record<CurrentSectionId, boolean>;
  toggle: (id: CurrentSectionId) => void;
  setVis: (v: Record<CurrentSectionId, boolean>) => void;
}) => {
  const allOn = CURRENT_SECTIONS.every((s) => vis[s.id]);
  return (
    <>
      <button
        type="button"
        onClick={open ? onClose : onOpen}
        className="fixed top-1/3 z-[60] w-8 h-96 px-3 bg-primary/80 hover:bg-primary flex flex-col items-center justify-center gap-3 shadow-lg backdrop-blur-sm rounded-l-full"
        style={{ right: open ? "300px" : "0" }}
        aria-label={open ? "Hide sections panel" : "Show sections panel"}
      >
        {open ? <ChevronRight className="w-5 h-5" color="#fff" /> : <ChevronLeft className="w-5 h-5" color="#fff" />}
        <span className="text-xs font-semibold text-primary-foreground whitespace-nowrap [writing-mode:vertical-rl]">
          {open ? "HIDE ALL CURRENT SECTIONS" : "SHOW ALL CURRENT SECTIONS"}
        </span>
        {open ? <ChevronRight className="w-5 h-5" color="#fff" /> : <ChevronLeft className="w-5 h-5" color="#fff" />}
      </button>
      <aside
        className={`fixed top-0 right-0 z-40 h-screen w-[300px] bg-background border-l border-border shadow-xl transition-transform duration-200 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-3 py-2 border-b border-border">
          <div className="text-sm font-medium flex items-center gap-2">
            <Eye className="w-4 h-4" /> Section visibility
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 inline-flex items-center justify-center rounded hover:bg-accent"
            aria-label="Close sections panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-3 py-2 flex items-center gap-2 border-b border-border/60">
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() =>
              setVis(
                CURRENT_SECTIONS.reduce(
                  (acc, s) => ({ ...acc, [s.id]: !allOn }),
                  {} as Record<CurrentSectionId, boolean>
                )
              )
            }
          >
            {allOn ? "Hide all" : "Show all"}
          </Button>
          <span className="text-[11px] text-muted-foreground">
            Preferences are saved per visit
          </span>
        </div>
        <div className="p-3 space-y-2 overflow-y-auto h-[calc(100vh-100px)]">
          {CURRENT_SECTIONS.map((s) => (
            <label
              key={s.id}
              className="flex items-start gap-2 p-2 rounded-md border border-border/50 hover:bg-accent/50 cursor-pointer"
            >
              <Checkbox
                checked={vis[s.id]}
                onCheckedChange={() => toggle(s.id)}
                className="mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium leading-tight">{s.label}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {vis[s.id] ? "Visible on this page" : "Hidden"}
                </div>
              </div>
              {vis[s.id] ? (
                <Eye className="w-3.5 h-3.5 text-emerald-500 mt-1" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-muted-foreground mt-1" />
              )}
            </label>
          ))}
        </div>
      </aside>
    </>
  );
};

const DAY_START_OPTIONS = ["5 AM", "6 AM", "7 AM", "8 AM"] as const;

const CurrentStep = () => {
  const { activeWlb, refreshBalance, perspective, setPerspective, state, setState, maturity, setMaturity } = useCoordinator();
  const { vis, setVis, toggle } = useCurrentVisibility();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem("systemv1-current-sections-open");
      return raw ? JSON.parse(raw) : false;
    } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("systemv1-current-sections-open", JSON.stringify(sidebarOpen)); } catch {}
  }, [sidebarOpen]);

  const [dayStart, setDayStart] = useState<string>(() => {
    try { return localStorage.getItem("systemv1-current-day-start") || ""; } catch { return ""; }
  });
  useEffect(() => {
    try { localStorage.setItem("systemv1-current-day-start", dayStart); } catch {}
  }, [dayStart]);

  const [wlbCurrent, setWlbCurrent] = useState<string>(() => {
    try { return localStorage.getItem("systemv1-current-wlb-now") || ""; } catch { return ""; }
  });
  useEffect(() => {
    try { localStorage.setItem("systemv1-current-wlb-now", wlbCurrent); } catch {}
  }, [wlbCurrent]);

  

  return (
    <div className="w-full min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col">
        {vis.header && (
          <div className="w-full px-4 py-6">
            <StepHeader
              number={2}
              title="Current (Journal)"
              reason="Your present reality is the bridge between past story and future purpose. You cannot cross what you refuse to name."
            />
          </div>
        )}

        {vis.reminders && (
          <Card className="w-full rounded-none border-x-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="w-4 h-4 text-primary" />
                Reminders
              </CardTitle>
              <CardDescription>
                Gentle nudges for today — check in, capture a thought, return to your lens.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2"><span className="text-primary">•</span> Record today's voice or video check-in.</li>
                <li className="flex items-start gap-2"><span className="text-primary">•</span> Reaffirm your active lens before journaling.</li>
                <li className="flex items-start gap-2"><span className="text-primary">•</span> Name one thing that was good in today.</li>
              </ul>
            </CardContent>
          </Card>
        )}

        {vis.wlb_current && (
          <Card className="w-full rounded-none border-x-0">
            <CardHeader>
              <CardTitle className="text-base">How is your work-life balance currently?</CardTitle>
              <CardDescription>Pick the category that most reflects where you stand right now.</CardDescription>
            </CardHeader>
            <CardContent>
              <WlbSelector value={(wlbCurrent || undefined) as any} onChange={(v) => setWlbCurrent(v)} />
            </CardContent>
          </Card>
        )}

        {vis.day_start && (
          <Card className="w-full rounded-none border-x-0">
            <CardHeader>
              <CardTitle className="text-base">What time does your day start?</CardTitle>
              <CardDescription>Set the hour your day begins so reminders land at the right moment.</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={dayStart} onValueChange={setDayStart}>
                <SelectTrigger className="w-full sm:w-56">
                  <SelectValue placeholder="Select start time" />
                </SelectTrigger>
                <SelectContent>
                  {DAY_START_OPTIONS.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        {/* Day · 24 hrs planner — always visible, cannot be hidden. Other sections stack on top. */}

        {vis.state && (
          <Card className="w-full rounded-none border-x-0">
            <CardHeader>
              <CardTitle className="text-base">Where you are today</CardTitle>
              <CardDescription>
                Set your current state and doctrinal maturity — they shape every nudge in your journal.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Select your State</div>
                <StateSelector value={state} onChange={setState} />
              </div>
              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Maturity Level</div>
                <MaturityLevel value={maturity} onChange={setMaturity} />
              </div>
            </CardContent>
          </Card>
        )}

        {vis.checkin && (
          <Card className="w-full rounded-none border-x-0 border-emerald-500/30 bg-emerald-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenLine className="w-5 h-5 text-emerald-600" />
                Today's check-in — capture it now
              </CardTitle>
              <CardDescription>
                Speak or record. We transcribe and analyze it under your active WLB
                lens (<span className="font-medium capitalize">{activeWlb}</span>) and
                file it with your journals.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2 flex-wrap">
              <MediaNoteRecorder kind="audio" wlbCategory={activeWlb} sourceKind="journal" onComplete={refreshBalance} />
              <MediaNoteRecorder kind="video" wlbCategory={activeWlb} sourceKind="journal" onComplete={refreshBalance} />
            </CardContent>
          </Card>
        )}

        {vis.perspective && (
          <Card className="w-full rounded-none border-x-0">
            <CardHeader>
              <CardTitle className="text-base">Which lens are you writing through today?</CardTitle>
              <CardDescription>
                Your perspective choice carries across Story, Journal, and Future.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PerspectiveTabs
                value={perspective}
                onValueChange={setPerspective}
                content={{
                  bible: <p className="text-sm text-muted-foreground p-3">Write what Scripture says is true about today.</p>,
                  boc: <p className="text-sm text-muted-foreground p-3">How is the Body of Christ shaping how you see today?</p>,
                  good: <p className="text-sm text-muted-foreground p-3">What was good — even small — in today?</p>,
                  ai: <p className="text-sm text-muted-foreground p-3">AI looks across entries for patterns you can't see alone.</p>,
                  bad: <p className="text-sm text-muted-foreground p-3">Name the lie or wound. Bring it into the light.</p>,
                  reframe: <p className="text-sm text-muted-foreground p-3">How do you choose to see today, now that Scripture has spoken?</p>,
                }}
              />
            </CardContent>
          </Card>
        )}

        {vis.notes && (
          <div className="w-full flex-1">
            <TimestampedNotesPanel kind="journal" wlbCategory={activeWlb} onSaved={refreshBalance} />
          </div>
        )}

        {/* Day · 24 hrs planner — always-on base layer (cannot be hidden) */}
        <div className="w-full flex-1 min-h-0">
          <FutureCalendarPlanner
            defaultScale="day"
            liveClock
            showAttachments
            attachmentsWlb={activeWlb}
            attachmentsLabel="Add to today (voice / video / file)"
            className="rounded-none border-x-0 border-t-0 shadow-none h-full"
          />
        </div>
      </div>


      <CurrentSectionsSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpen={() => setSidebarOpen(true)}
        vis={vis}
        toggle={toggle}
        setVis={setVis}
      />
    </div>
  );
};



/* -------- Step 4: PLANNER (Productive canvas) -------- */
const FutureStep = () => {
  const { activeWlb, refreshBalance } = useCoordinator();
  const [showTools, setShowTools] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  return (
    <div className="space-y-4">
      {/* MAIN — multi-scale future calendar planner (Hour → 50yr → Precise) */}
      <FutureCalendarPlanner
        defaultScale="day"
        liveClock
        showAttachments
        attachmentsWlb={activeWlb}
        attachmentsLabel="Add to plan (voice / video / file)"
      />

      {/* Secondary — original lined planner canvas */}
      <ProductivePlannerCanvas wlbCategory={activeWlb} onSaved={refreshBalance} />

      {/* Collapsible standalone timing tools */}
      <div className="flex gap-2 flex-wrap">
        <Button size="sm" variant="outline" onClick={() => setShowTools(s => !s)} className="gap-1">
          <Timer className="w-3.5 h-3.5" /> {showTools ? "Hide" : "Show"} standalone timers
        </Button>
        <Button size="sm" variant="outline" onClick={() => setShowExtras(s => !s)} className="gap-1">
          <Sparkles className="w-3.5 h-3.5" /> {showExtras ? "Hide" : "Show"} declarations & scripture
        </Button>
      </div>

      {showTools && (
        <div className="grid md:grid-cols-3 gap-4">
          <CountdownTool />
          <StopwatchTool />
          <CalendarSyncCard />
        </div>
      )}

      {showExtras && (
        <>
          <Card className="border-sky-500/30 bg-sky-500/5">
            <CardHeader>
              <CardTitle>📖 Mark 11:24 (NKJV)</CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="text-lg italic border-l-4 border-sky-500 pl-4">
                "Whatsoever things ye desire, when ye pray, believe that ye receive
                them, and ye shall have them."
              </blockquote>
              <p className="text-sm text-muted-foreground mt-3">
                BELIEVE you RECEIVE (present, invisible) → then you SHALL HAVE (future,
                visible). Most reverse this. Jesus says believe first, then see.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                Declare it — voice or video
              </CardTitle>
              <CardDescription>
                Speak the future you believe you've received. Filed under
                <span className="font-medium capitalize"> {activeWlb}</span>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2 flex-wrap">
              <MediaNoteRecorder kind="audio" wlbCategory={activeWlb} sourceKind="goal" onComplete={refreshBalance} />
              <MediaNoteRecorder kind="video" wlbCategory={activeWlb} sourceKind="goal" onComplete={refreshBalance} />
            </CardContent>
          </Card>

          <TimestampedNotesPanel kind="planner" wlbCategory={activeWlb} onSaved={refreshBalance} />
        </>
      )}
    </div>
  );
};

/* -------- Planner: Countdown -------- */
const formatHMS = (totalMs: number) => {
  const s = Math.max(0, Math.floor(totalMs / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

const CountdownTool = () => {
  const [minutes, setMinutes] = useState(10);
  const [remaining, setRemaining] = useState(10 * 60 * 1000);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1000) {
          setRunning(false);
          try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            const o = ctx.createOscillator();
            o.frequency.value = 880;
            o.connect(ctx.destination);
            o.start();
            setTimeout(() => { o.stop(); ctx.close(); }, 400);
          } catch {}
          toast.success("Countdown complete");
          return 0;
        }
        return r - 1000;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const reset = () => { setRunning(false); setRemaining(minutes * 60 * 1000); };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Timer className="w-4 h-4 text-sky-600" /> Countdown
        </CardTitle>
        <CardDescription>Set an intentional window to plan.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-4xl font-mono font-bold tabular-nums text-center">
          {formatHMS(remaining)}
        </div>
        <div className="flex items-center gap-2 justify-center">
          <input
            type="number"
            min={1}
            max={180}
            value={minutes}
            onChange={(e) => {
              const v = Math.max(1, Math.min(180, Number(e.target.value) || 1));
              setMinutes(v);
              if (!running) setRemaining(v * 60 * 1000);
            }}
            className="w-20 px-2 py-1 rounded border bg-background text-sm"
          />
          <span className="text-xs text-muted-foreground">minutes</span>
        </div>
        <div className="flex gap-2 justify-center">
          <Button size="sm" onClick={() => setRunning((r) => !r)} className="gap-1">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? "Pause" : "Start"}
          </Button>
          <Button size="sm" variant="outline" onClick={reset} className="gap-1">
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

/* -------- Planner: Stopwatch -------- */
const StopwatchTool = () => {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsed;
    const id = setInterval(() => setElapsed(Date.now() - start), 100);
    return () => clearInterval(id);
  }, [running]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <TimerReset className="w-4 h-4 text-emerald-600" /> Stopwatch
        </CardTitle>
        <CardDescription>Track focused planning time.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-4xl font-mono font-bold tabular-nums text-center">
          {formatHMS(elapsed)}
        </div>
        <div className="flex gap-2 justify-center">
          <Button size="sm" onClick={() => setRunning((r) => !r)} className="gap-1">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? "Pause" : "Start"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setRunning(false); setElapsed(0); }} className="gap-1">
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

/* -------- Planner: Calendar Sync access -------- */
const CalendarSyncCard = () => (
  <Card>
    <CardHeader>
      <CardTitle className="text-base flex items-center gap-2">
        <CalendarDays className="w-4 h-4 text-violet-600" /> Calendar Sync
      </CardTitle>
      <CardDescription>Push goals + declarations to your calendar.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Connect Google, Outlook, or Apple calendars so future declarations land on real dates.
      </p>
      <div className="flex gap-2 flex-wrap">
        <Link to="/calendar-sync">
          <Button size="sm" className="gap-1">
            <CalendarDays className="w-4 h-4" /> Open Calendar Sync
          </Button>
        </Link>
        <Link to="/calendar-sync?new=1">
          <Button size="sm" variant="outline" className="gap-1">
            <Plus className="w-4 h-4" /> New event
          </Button>
        </Link>
      </div>
    </CardContent>
  </Card>
);




/* -------- Step 5: COORDINATOR -------- */
const CoordinatorStep = () => {
  const { state, maturity, balance, lowActivity, loading, userId } = useCoordinator();
  const tier = tierFor(maturity);
  const total = balance.reduce((sum, r) => sum + r.item_count, 0);

  return (
    <div className="space-y-6">
      <StepHeader
        number={4}
        title="Coordinator"
        reason="Most people's past, present and future live in separate boxes. The Coordinator nails them together into one unified journey."
      />

      {/* Live snapshot */}
      <Card className="border-violet-500/30 bg-violet-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-violet-600" />
            Your live journey snapshot
          </CardTitle>
          <CardDescription>
            Drawn directly from your stories, journals, goals, devotionals, and
            voice/video notes — tagged by WLB category.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!userId ? (
            <p className="text-sm text-muted-foreground">Sign in to see your live snapshot.</p>
          ) : loading ? (
            <p className="text-sm text-muted-foreground">Loading your balance…</p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <SnapshotStat label="Total entries" value={String(total)} />
                <SnapshotStat label="State" value={state} />
                <SnapshotStat label={`Maturity (${tier.label})`} value={`${maturity}/10`} />
                <SnapshotStat label="Nudge categories" value={String(lowActivity.length)} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {balance.map((row) => {
                  const meta = WLB_CATEGORIES.find((c) => c.value === row.wlb_category);
                  const isLow = lowActivity.includes(row.wlb_category);
                  return (
                    <div
                      key={row.wlb_category}
                      className={`p-3 rounded-lg border text-center ${
                        isLow ? "border-amber-500/50 bg-amber-500/5" : "bg-card"
                      }`}
                    >
                      <div className="text-lg">{meta?.emoji}</div>
                      <div className="text-xs font-medium">{meta?.label}</div>
                      <div className="text-xl font-bold mt-1">{row.item_count}</div>
                      {row.last_activity && (
                        <div className="text-[10px] text-muted-foreground mt-1">
                          {new Date(row.last_activity).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* DeepSeek-powered Coordinator brain */}
      <CoordinatorBrainPanel />



      <div className="grid md:grid-cols-3 gap-4">
        <ActionCard icon={BookOpen} title="Aligns Your Past"
          body="Your raw story. Your wounds. Your victories. Your testimony."
          reason="Your past contains clues to your present struggles AND your future calling." />
        <ActionCard icon={PenLine} title="Connects Your Present"
          body="Today's journal weaves into past and future. Daily check-ins."
          reason="Today's journal entry is tomorrow's testimony." />
        <ActionCard icon={Compass} title="Aligns Your Future"
          body="Your goals. Your dreams. Your 'what I want to become.'"
          reason="Nothing wasted. Nothing forgotten." />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <ActionCard icon={Network} title="Aligns Your Convos"
          body="Purposeful. Directional. Toward your goal."
          reason="Every conversation moves you toward or away from purpose." />
        <ActionCard icon={Bot} title="What I'll Work On"
          body="AI ensures follow-through, alerts your accountability partner, and gently persists."
          reason="The Good Shepherd goes after the one who wandered (Luke 15:4)." />
      </div>
    </div>
  );
};

const SnapshotStat = ({ label, value }: { label: string; value: string }) => (
  <div className="p-3 rounded-lg bg-card border">
    <div className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</div>
    <div className="text-lg font-bold capitalize mt-1">{value}</div>
  </div>
);


/* -------- Step 5: CONNECT -------- */
const ConnectStep = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-6">
      <StepHeader
        number={5}
        title="Connect"
        reason="Faith grows in community. The network pairs you with believers who share your journey, your wounds, and your calling — so no one walks alone."
      />
      <div className="grid md:grid-cols-2 gap-4">
        <ActionCard
          icon={Video}
          title="Random Chat — Meet New People"
          body="Omegle-style video connection with verified believers. DeepSeek AI matches you with similar profiles based on demographics, interests, and spiritual journey."
          reason="Iron sharpens iron. A stranger today can become your accountability partner tomorrow."
        />
        <ActionCard
          icon={Target}
          title="Purpose Match — JetSi"
          body="Goal-driven 1-on-1 video sessions. Share your mission, match with someone pursuing aligned purpose, and build intentional relationships."
          reason="Two are better than one — if they fall, one lifts the other up (Ecclesiastes 4:9-10)."
        />
      </div>
      <Card className="border-rose-500/30 bg-rose-500/5">
        <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-rose-500/15 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6 text-rose-500" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-1">Start Connecting Now</h3>
            <p className="text-sm text-muted-foreground">
              Choose your connection style — spontaneous random chat or purposeful goal-matched conversation.
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button
              className="gap-2 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600"
              onClick={() => navigate("/random-chat")}
            >
              <Video className="w-4 h-4" /> Random Chat
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => navigate("/jetsi")}>
              <Target className="w-4 h-4" /> Purpose Match
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

/* -------- Step 6: READER ACTIONS -------- */
const ReaderStep = () => {
  const { state, setState } = useCoordinator();
  return (
    <div className="space-y-6">
      <StepHeader
        number={6}
        title="Reader Actions"
        reason="Where you are determines what you need. The system adapts — pastoral care at scale, not gamification."
      />
      <Card>
        <CardHeader>
          <CardTitle>🛤️ Vertical Vitals Journey — Tell us your state</CardTitle>
          <CardDescription>
            Your state flows into the Coordinator and shapes how AI nudges you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StateSelector value={state} onChange={setState} />
        </CardContent>
      </Card>


    <div className="grid md:grid-cols-2 gap-4">
      <ActionCard
        icon={BookOpen}
        title="Read Demographic Stories"
        body="Anonymous or unveiled testimonies — easily find stories similar to yours. Search by doctrine, age, state, wound or sickness."
        reason="When someone walked your path and found freedom, their testimony becomes your roadmap."
      />
      <ActionCard
        icon={Users}
        title="Comment — Any Size"
        body="One word. One sentence. One paragraph. One chapter. Entire story. Optional cash tip if writer consents."
        reason="Not every reader has the same capacity. Labor is worthy of wages (1 Tim 5:18)."
      />
    </div>

    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="p-6 flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
          <Users className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold mb-1">
            🤝 If Writer Consents — Connect With the Writer
          </h3>
          <p className="text-sm text-muted-foreground">
            One conversation. One prayer. One relationship that could change
            everything. Mutual consent protects both parties — just the Body of
            Christ, connecting as family.
          </p>
        </div>
        <Button className="gap-2">
          Begin Journey <ArrowRight className="w-4 h-4" />
        </Button>
      </CardContent>
    </Card>
    </div>
  );
};


/* -------- Shared subcomponents -------- */
const StepHeader = ({
  number,
  title,
  reason,
}: {
  number: number;
  title: string;
  reason: string;
}) => (
  <div className="space-y-2">
    <Badge variant="outline">Step {number}</Badge>
    <h2 className="text-3xl font-bold">{title}</h2>
    <p className="text-muted-foreground max-w-3xl">
      <span className="font-medium text-foreground">Reason: </span>
      {reason}
    </p>
  </div>
);

const PerspectiveCard = ({
  icon: Icon,
  title,
  body,
  reason,
}: {
  icon: any;
  title: string;
  body: string;
  reason: string;
}) => (
  <div className="p-5 rounded-lg border bg-card">
    <div className="flex items-center gap-2 mb-3">
      <Icon className="w-5 h-5 text-primary" />
      <h3 className="font-semibold">{title}</h3>
    </div>
    <p className="text-sm mb-3">{body}</p>
    <p className="text-xs text-muted-foreground italic border-l-2 border-primary/40 pl-3">
      {reason}
    </p>
  </div>
);

const ActionCard = ({
  icon: Icon,
  title,
  body,
  reason,
}: {
  icon: any;
  title: string;
  body: string;
  reason: string;
}) => (
  <Card>
    <CardHeader>
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
      </div>
    </CardHeader>
    <CardContent className="space-y-3">
      <p className="text-sm">{body}</p>
      <p className="text-xs text-muted-foreground italic border-l-2 border-primary/40 pl-3">
        {reason}
      </p>
    </CardContent>
  </Card>
);

/* -------- Header Chapter Pill (Past page) -------- */
const HeaderChapterPill = () => {
  const [chapter, setChapter] = useState<string>(() => {
    try { return localStorage.getItem("systemv1-current-chapter") || "Chapter 1"; } catch { return "Chapter 1"; }
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chapter);

  useEffect(() => {
    try { localStorage.setItem("systemv1-current-chapter", chapter); } catch {}
  }, [chapter]);

  const commit = () => {
    const v = draft.trim();
    if (v) setChapter(v);
    setEditing(false);
  };

  return (
    <div className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 border border-primary/20 text-primary">
      <BookOpen className="w-3.5 h-3.5" />
      {editing ? (
        <Input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") { setDraft(chapter); setEditing(false); }
          }}
          className="h-6 w-32 px-1 text-xs"
        />
      ) : (
        <button
          type="button"
          onClick={() => { setDraft(chapter); setEditing(true); }}
          className="text-xs font-semibold whitespace-nowrap hover:underline"
          title="Rename chapter"
        >
          {chapter}
        </button>
      )}
      <button
        type="button"
        onClick={() => {
          const name = window.prompt("Name your new chapter", `Chapter ${Number((chapter.match(/\d+/) || ["1"])[0]) + 1}`);
          if (name && name.trim()) setChapter(name.trim());
        }}
        className="p-0.5 rounded hover:bg-primary/20"
        title="New chapter"
        aria-label="New chapter"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
};

/* -------- SystemV1 Header (page-local nav) -------- */
const SystemV1Header = ({
  active,
  setActive,
}: {
  active: StepId;
  setActive: (s: StepId) => void;
}) => {
  const navigate = useNavigate();
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsSignedIn(!!data.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsSignedIn(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  const navItems: { id: StepId | "intro"; label: string }[] = [
    { id: "intro", label: "Intro" },
    { id: "past", label: "1. Past" },
    { id: "current", label: isSignedIn ? "2. Current" : "2. Present" },
    { id: "future", label: "3. Future" },
    { id: "coordinator", label: "4. Coordinator" },
    { id: "connect", label: "5. Encounter" },
  ];
  const rightIcons = [
    { icon: Video, label: "Videograph (Random Chat)", to: "/random-chat" },
    { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
    { icon: MessageCircle, label: "Messages", to: "/messages" },
    { icon: Bell, label: "Notifications", to: "/notifications" },
  ];
  return (
    <div className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/70">
      <div className="container mx-auto px-4 py-4 flex items-center gap-4">
        {/* Logo */}
        <div className="flex flex-col leading-tight shrink-0">
          <a
            href="https://www.lifecoordination.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-bold tracking-widest uppercase text-foreground hover:text-primary transition-colors"
          >
            LIFE COORDINATION
          </a>
          <button
            onClick={() => {
              setActive("past");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-left text-xs font-semibold tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors mt-0.5"
          >
            V1 SYSTEM
          </button>
        </div>

        {/* Chapter indicator (Past only) — shows/creates the current chapter for the reader */}
        {active === "past" && <HeaderChapterPill />}

        {/* Center: Step nav */}
        <nav className="flex items-center gap-1 justify-center min-w-0 overflow-x-auto flex-1">
          {navItems.map((item) => {
            const isActive = item.id === "intro" ? false : active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === "intro") {
                    navigate("/v1welcome");
                  } else {
                    setActive(item.id as StepId);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={`px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                {item.id === "intro" && <Info className="w-3.5 h-3.5" />}
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right side icons + profile dropdown */}
        <div className="flex items-center gap-0.5 shrink-0">
          {rightIcons.map(({ icon: Icon, label, to }) => (
            <Button
              key={label}
              variant="ghost"
              size="icon"
              title={label}
              onClick={() => navigate(to)}
            >
              <Icon className="w-5 h-5" />
            </Button>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" title="Profile">
                <UserIcon className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-popover">
              <DropdownMenuItem onClick={() => navigate("/my-profile")}>
                <UserIcon className="h-4 w-4 mr-2" /> My Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={async () => {
                  await supabase.auth.signOut();
                  toast.success("Signed out");
                  navigate("/v1welcome");
                }}
              >
                <LogOut className="h-4 w-4 mr-2" /> Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Google-Docs-style toolbar (Past page only) */}
      {active === "past" && (
        <div className="border-t bg-muted/30">
          <div className="container mx-auto px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
            {/* Mock docs icons */}
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Search"><Search className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Undo"><Undo2 className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Redo"><Redo2 className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Print"><Printer className="w-4 h-4" /></Button>
            <div className="h-5 w-px bg-border mx-1" />
            <div className="px-2 py-1 text-xs rounded hover:bg-muted cursor-default flex items-center gap-1 whitespace-nowrap">
              Normal text <ChevronDown className="w-3 h-3" />
            </div>
            <div className="px-2 py-1 text-xs rounded hover:bg-muted cursor-default flex items-center gap-1 whitespace-nowrap">
              Arial <ChevronDown className="w-3 h-3" />
            </div>
            <div className="h-5 w-px bg-border mx-1" />
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Bold"><Bold className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Italic"><Italic className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Underline"><Underline className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Text color"><Type className="w-4 h-4" /></Button>
            <div className="h-5 w-px bg-border mx-1" />
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Insert link"><Link2 className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Insert image"><ImageIcon className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Align"><AlignLeft className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Checklist"><ListChecks className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Bulleted list"><List className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Numbered list"><ListOrdered className="w-4 h-4" /></Button>

            <div className="flex-1" />

            {/* Sections / Chapter dropdown — the requested vertical menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1 shrink-0">
                  <BookOpen className="w-4 h-4" />
                  Sections
                  <ChevronDown className="w-3 h-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-popover">
                <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent("lc-add-section"))}>
                  <Plus className="h-4 w-4 mr-2" /> Add new section
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent("lc-remove-section"))}>
                  <Minus className="h-4 w-4 mr-2" /> Take out section
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.dispatchEvent(new CustomEvent("lc-add-chapter"))}>
                  <FilePlus className="h-4 w-4 mr-2" /> Add new chapter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" size="icon" className="h-8 w-8" title="More"><MoreVertical className="w-4 h-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemV1;
