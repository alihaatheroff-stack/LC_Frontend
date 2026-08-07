import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Lightbulb, Save, Clock, Flame,
  Bold, Italic, Underline, Strikethrough,
  AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, CheckSquare,
  Image, Paperclip, FileText, Mic,
  Timer, TimerReset, Bell, BellOff,
  Palette, CalendarPlus, Plus, ImagePlus, StickyNote,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const EMOTIONS = [
  { label: "Hopeful", emoji: "🙏" },
  { label: "Anxious", emoji: "😰" },
  { label: "Angry", emoji: "😠" },
  { label: "Sad", emoji: "😢" },
  { label: "Grateful", emoji: "🙌" },
  { label: "Tired", emoji: "😴" },
  { label: "Motivated", emoji: "💪" },
  { label: "Afraid", emoji: "😨" },
];

const TEXT_COLORS = [
  { label: "Black", value: "#000000" },
  { label: "Red", value: "#DC2626" },
  { label: "Blue", value: "#2563EB" },
  { label: "Green", value: "#16A34A" },
  { label: "Orange", value: "#EA580C" },
  { label: "Purple", value: "#9333EA" },
  { label: "Pink", value: "#EC4899" },
  { label: "Gray", value: "#6B7280" },
];

const DAILY_PROMPT = "How are you feeling right now? What's on your mind?";
const MAX_CHARS = 5000;

export default function Journal() {
  const { toast } = useToast();
  const editorRef = useRef<HTMLDivElement>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [charCount, setCharCount] = useState(0);
  const [recentEntries, setRecentEntries] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [streak, setStreak] = useState(0);
  const [showSuggestion, setShowSuggestion] = useState(false);

  // 10-min timer
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown (custom)
  const [countdownActive, setCountdownActive] = useState(false);
  const [countdownLeft, setCountdownLeft] = useState(300); // 5 min default
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Stopwatch
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const stopwatchRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Idle ringer
  const [idleRinger, setIdleRinger] = useState(false);
  const idleTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const IDLE_LIMIT = 120000; // 2 min idle

  const navigate = useNavigate();

  // Live clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  const emojiMap: Record<string, string> = Object.fromEntries(
    EMOTIONS.map((e) => [e.label, e.emoji])
  );

  // --- Data ---
  const fetchEntries = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("journals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5);
    if (data) setRecentEntries(data);
  }, []);

  const calcStreak = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("journals")
      .select("created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(60);
    if (!data || data.length === 0) { setStreak(0); return; }
    let s = 0;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = new Set(data.map((d) => {
      const dt = new Date(d.created_at); dt.setHours(0, 0, 0, 0);
      return dt.toISOString();
    }));
    for (let i = 0; i < 60; i++) {
      const check = new Date(today); check.setDate(check.getDate() - i);
      if (days.has(check.toISOString())) s++; else break;
    }
    setStreak(s);
  }, []);

  useEffect(() => { fetchEntries(); calcStreak(); }, [fetchEntries, calcStreak]);

  // --- 10-min Timer ---
  useEffect(() => {
    if (timerEnabled && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
    if (timeLeft === 0 && timerEnabled) {
      playAlert();
      toast({ title: "⏰ Time's up", description: "Save your journal entry." });
      setTimerEnabled(false);
    }
  }, [timerEnabled, timeLeft, toast]);

  // --- Countdown ---
  useEffect(() => {
    if (countdownActive && countdownLeft > 0) {
      countdownRef.current = setInterval(() => setCountdownLeft((t) => t - 1), 1000);
      return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
    }
    if (countdownLeft === 0 && countdownActive) {
      playAlert();
      toast({ title: "⏳ Countdown done!", description: "Your countdown has finished." });
      setCountdownActive(false);
    }
  }, [countdownActive, countdownLeft, toast]);

  // --- Stopwatch ---
  useEffect(() => {
    if (stopwatchRunning) {
      stopwatchRef.current = setInterval(() => setStopwatchTime((t) => t + 1), 1000);
      return () => { if (stopwatchRef.current) clearInterval(stopwatchRef.current); };
    }
  }, [stopwatchRunning]);

  // --- Idle Ringer ---
  const resetIdle = useCallback(() => {
    if (!idleRinger) return;
    if (idleTimeout.current) clearTimeout(idleTimeout.current);
    idleTimeout.current = setTimeout(() => {
      playAlert();
      toast({ title: "🔔 Still there?", description: "You seem idle. Stay focused on your journal!" });
    }, IDLE_LIMIT);
  }, [idleRinger, toast]);

  useEffect(() => {
    if (idleRinger) {
      resetIdle();
      return () => { if (idleTimeout.current) clearTimeout(idleTimeout.current); };
    }
  }, [idleRinger, resetIdle]);

  // --- Audio alert ---
  const playAlert = () => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 523.25;
      osc.type = "sine";
      gain.gain.value = 0.3;
      osc.start(); osc.stop(ctx.currentTime + 0.5);
    } catch {}
  };

  // --- Editor commands ---
  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
    updateCharCount();
    resetIdle();
  };

  const insertChecklist = () => {
    exec("insertHTML", `<div class="jrn-check"><input type="checkbox" /> <span>Item</span></div>`);
  };

  const insertImage = () => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        exec("insertHTML", `<img src="${ev.target?.result}" style="max-width:100%;border-radius:8px;margin:8px 0;" />`);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const insertAudio = () => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "audio/*";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        exec("insertHTML", `<audio controls src="${ev.target?.result}" style="margin:8px 0;width:100%;"></audio>`);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const insertDoc = () => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".pdf,.doc,.docx,.txt,.xlsx,.csv";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      exec("insertHTML", `<div class="jrn-attach">📎 <strong>${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)</div>`);
    };
    input.click();
  };

  const updateCharCount = () => {
    const text = editorRef.current?.innerText || "";
    setCharCount(text.length);
  };

  const handleEditorInput = () => {
    const text = editorRef.current?.innerText || "";
    if (text.length > MAX_CHARS) {
      editorRef.current!.innerText = text.slice(0, MAX_CHARS);
    }
    updateCharCount();
    resetIdle();
  };

  // --- Save ---
  const handleSave = async () => {
    const html = editorRef.current?.innerHTML || "";
    const text = editorRef.current?.innerText || "";
    if (!text.trim() || !selectedEmotion) {
      toast({ title: "Missing info", description: "Select an emotion and write something.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); toast({ title: "Not signed in", variant: "destructive" }); return; }

    const payload = { content: html, emotion: selectedEmotion, prompt: DAILY_PROMPT };
    let error;
    if (editingId) {
      ({ error } = await supabase.from("journals").update(payload).eq("id", editingId));
    } else {
      ({ error } = await supabase.from("journals").insert({ ...payload, user_id: user.id }));
    }
    setSaving(false);
    if (error) { toast({ title: "Error saving", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Saved ✅" });
    if (editorRef.current) editorRef.current.innerHTML = "";
    setCharCount(0); setSelectedEmotion(null); setEditingId(null); setTimeLeft(600);
    fetchEntries(); calcStreak();
  };

  const loadEntry = (entry: any) => {
    if (editorRef.current) editorRef.current.innerHTML = entry.content || "";
    setSelectedEmotion(entry.emotion);
    setEditingId(entry.id);
    updateCharCount();
  };

  const handleNewNote = () => {
    if (editorRef.current) editorRef.current.innerHTML = "";
    setCharCount(0);
    setSelectedEmotion(null);
    setEditingId(null);
    toast({ title: "📝 New note started" });
  };

  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  // --- Toolbar button helper ---
  const TBtn = ({ icon: Icon, title, onClick }: { icon: any; title: string; onClick: () => void }) => (
    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClick} title={title}>
      <Icon className="h-4 w-4" />
    </Button>
  );

  return (
    <PageLayout headerVariant="system">
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Top Bar: Time + Date + Actions */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-bold text-sky-700 dark:text-sky-300">
                🕐 {timeStr}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleNewNote}>
                <StickyNote className="h-3.5 w-3.5" /> New Note
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={insertImage}>
                <ImagePlus className="h-3.5 w-3.5" /> Add Image
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => navigate("/calendar-sync")}>
                <CalendarPlus className="h-3.5 w-3.5" /> Sync to Calendar
              </Button>
            </div>
            <div className="text-right">
              <span className="text-sm font-semibold text-muted-foreground">{dateStr}</span>
            </div>
          </div>

          {/* Streak */}
          <div className="flex items-center gap-2 mb-6">
            <Flame className="h-6 w-6 text-orange-500" />
            <span className="text-xl font-bold text-orange-600 dark:text-orange-400">
              🔥 {streak} day streak
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main */}
            <div className="lg:col-span-2 space-y-6">
              {/* Emotion Check-In */}
              <Card className="border-sky-100 dark:border-gray-800 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-sky-800 dark:text-sky-300">How are you feeling?</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {EMOTIONS.map((e) => (
                      <button
                        key={e.label}
                        onClick={() => setSelectedEmotion(e.label)}
                        className={`flex flex-col items-center px-3 py-2 rounded-xl text-sm transition-all border-2 ${
                          selectedEmotion === e.label
                            ? "border-sky-500 bg-sky-50 dark:bg-sky-900/30 scale-105 shadow"
                            : "border-transparent bg-white dark:bg-gray-800 hover:bg-sky-50 dark:hover:bg-gray-700"
                        }`}
                      >
                        <span className="text-2xl">{e.emoji}</span>
                        <span className="mt-1 text-xs text-muted-foreground">{e.label}</span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Prompt */}
              <Card className="border-emerald-100 dark:border-gray-800 shadow-sm">
                <CardContent className="pt-5">
                  <p className="text-sm italic text-emerald-700 dark:text-emerald-400">📝 {DAILY_PROMPT}</p>
                </CardContent>
              </Card>

              {/* Rich Text Editor */}
              <Card className="border-sky-100 dark:border-gray-800 shadow-sm">
                {/* Toolbar */}
                <div className="flex items-center gap-0.5 px-3 py-2 flex-wrap border-b bg-muted/30">
                  <TBtn icon={Bold} title="Bold" onClick={() => exec("bold")} />
                  <TBtn icon={Italic} title="Italic" onClick={() => exec("italic")} />
                  <TBtn icon={Underline} title="Underline" onClick={() => exec("underline")} />
                  <TBtn icon={Strikethrough} title="Strikethrough" onClick={() => exec("strikeThrough")} />

                  <Separator orientation="vertical" className="h-5 mx-1" />

                  {/* Text Color */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8" title="Text Color">
                        <Palette className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {TEXT_COLORS.map((c) => (
                        <DropdownMenuItem key={c.value} onClick={() => exec("foreColor", c.value)}>
                          <span className="w-4 h-4 rounded-full mr-2 border" style={{ backgroundColor: c.value }} />
                          {c.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Separator orientation="vertical" className="h-5 mx-1" />

                  <TBtn icon={AlignLeft} title="Align Left" onClick={() => exec("justifyLeft")} />
                  <TBtn icon={AlignCenter} title="Center" onClick={() => exec("justifyCenter")} />
                  <TBtn icon={AlignRight} title="Align Right" onClick={() => exec("justifyRight")} />

                  <Separator orientation="vertical" className="h-5 mx-1" />

                  <TBtn icon={List} title="Bullet List" onClick={() => exec("insertUnorderedList")} />
                  <TBtn icon={ListOrdered} title="Numbered List" onClick={() => exec("insertOrderedList")} />
                  <TBtn icon={CheckSquare} title="Checklist (Ctrl+Shift+9)" onClick={insertChecklist} />

                  <Separator orientation="vertical" className="h-5 mx-1" />

                  <TBtn icon={Image} title="Insert Image" onClick={insertImage} />
                  <TBtn icon={Mic} title="Insert Audio" onClick={insertAudio} />
                  <TBtn icon={Paperclip} title="Attach Document" onClick={insertDoc} />
                </div>

                <CardContent className="pt-3 space-y-3">
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={handleEditorInput}
                    onKeyDown={(e) => {
                      // Ctrl+Shift+9 = checklist
                      if (e.ctrlKey && e.shiftKey && e.key === "9") {
                        e.preventDefault();
                        insertChecklist();
                      }
                    }}
                    className="min-h-[200px] max-h-[400px] overflow-auto outline-none p-3 rounded-lg bg-white dark:bg-gray-900 border border-sky-200 dark:border-gray-700 text-sm leading-relaxed prose prose-sm max-w-none"
                    style={{ fontFamily: "inherit" }}
                  />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{charCount} / {MAX_CHARS}</span>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      <span>10-min timer</span>
                      <Switch checked={timerEnabled} onCheckedChange={(v) => { setTimerEnabled(v); if (v) setTimeLeft(600); }} />
                      {timerEnabled && (
                        <span className={`font-mono font-bold ${timeLeft < 60 ? "text-red-500" : "text-sky-600 dark:text-sky-400"}`}>
                          {fmtTime(timeLeft)}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Countdown / Stopwatch / Idle Ringer row */}
              <Card className="border-sky-100 dark:border-gray-800 shadow-sm">
                <CardContent className="pt-5">
                  <div className="flex flex-wrap gap-4 items-center">
                    {/* Countdown */}
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-sky-200 dark:border-gray-700 rounded-lg px-3 py-2">
                      <Timer className="h-4 w-4 text-sky-600" />
                      <span className="text-xs font-medium">Countdown</span>
                      <span className="font-mono text-sm font-bold text-sky-700 dark:text-sky-300">{fmtTime(countdownLeft)}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-xs"
                        onClick={() => { setCountdownActive(!countdownActive); if (!countdownActive && countdownLeft === 0) setCountdownLeft(300); }}>
                        {countdownActive ? "Pause" : "Start"}
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs"
                        onClick={() => { setCountdownActive(false); setCountdownLeft(300); }}>
                        Reset
                      </Button>
                    </div>

                    {/* Stopwatch */}
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-emerald-200 dark:border-gray-700 rounded-lg px-3 py-2">
                      <TimerReset className="h-4 w-4 text-emerald-600" />
                      <span className="text-xs font-medium">Stopwatch</span>
                      <span className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">{fmtTime(stopwatchTime)}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-xs"
                        onClick={() => setStopwatchRunning(!stopwatchRunning)}>
                        {stopwatchRunning ? "Pause" : "Start"}
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs"
                        onClick={() => { setStopwatchRunning(false); setStopwatchTime(0); }}>
                        Reset
                      </Button>
                    </div>

                    {/* Idle Ringer */}
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-orange-200 dark:border-gray-700 rounded-lg px-3 py-2">
                      {idleRinger ? <Bell className="h-4 w-4 text-orange-500" /> : <BellOff className="h-4 w-4 text-muted-foreground" />}
                      <span className="text-xs font-medium">Idle Ringer</span>
                      <Switch checked={idleRinger} onCheckedChange={setIdleRinger} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex gap-3">
                <Button onClick={() => setShowSuggestion(true)} variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:text-emerald-400">
                  <Lightbulb className="h-4 w-4 mr-2" /> Suggest Reflection
                </Button>
                <Button onClick={handleSave} disabled={saving} className="bg-sky-600 hover:bg-sky-700 text-white">
                  <Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : editingId ? "Update" : "Save Entry"}
                </Button>
              </div>
            </div>

            {/* Sidebar */}
            <div>
              <Card className="border-sky-100 dark:border-gray-800 shadow-sm sticky top-24">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-sky-800 dark:text-sky-300">Recent Entries</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentEntries.length === 0 && (
                    <p className="text-sm text-muted-foreground">No entries yet. Start journaling!</p>
                  )}
                  {recentEntries.map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => loadEntry(entry)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        editingId === entry.id
                          ? "border-sky-500 bg-sky-50 dark:bg-sky-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:bg-sky-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{emojiMap[entry.emotion] || "📓"}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground">
                            {new Date(entry.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                          <p className="text-sm truncate">{typeof entry.content === "string" ? entry.content.replace(/<[^>]+>/g, "") : ""}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Suggestion Dialog */}
      <Dialog open={showSuggestion} onOpenChange={setShowSuggestion}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>💡 Reflection Prompt</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            What was the hardest part of your day? What helped you get through it?
          </p>
          <Button onClick={() => setShowSuggestion(false)} className="mt-2">Close</Button>
        </DialogContent>
      </Dialog>

      <style>{`
        [contenteditable]:empty:before {
          content: "Start writing your thoughts...";
          color: hsl(var(--muted-foreground));
        }
        .jrn-check {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 4px 0;
        }
        .jrn-check input[type="checkbox"] {
          width: 16px;
          height: 16px;
          cursor: pointer;
        }
        .jrn-attach {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: hsl(var(--muted));
          padding: 6px 12px;
          border-radius: 8px;
          margin: 4px 0;
          font-size: 13px;
        }
      `}</style>
    </PageLayout>
  );
}
