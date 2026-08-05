import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import {
  Target, Flame, CheckCircle2, Circle, Brain,
  TrendingUp, BookOpen, ArrowRight,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

// Placeholder 30-day alignment data
const ALIGNMENT_DATA = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  score: Math.min(100, Math.max(30, 45 + Math.round(Math.sin(i / 4) * 15 + i * 0.6))),
}));

const GAP_ITEMS = [
  "Spiritual discipline consistency — journaling dropped 3 of last 7 days",
  "Relationship goals stalled — no action steps completed this week",
  "Health alignment low — no entries related to physical well-being",
];

const MICRO_ACTIONS_DEFAULT = [
  { text: "Pray one sentence for your ex-wife", done: false },
  { text: "Write a forgiveness letter", done: false },
  { text: "Text your accountability partner", done: false },
  { text: "Read Mark 11:24 and journal a response", done: false },
];

export default function CoordinatorDashboard() {
  const navigate = useNavigate();
  const [streak, setStreak] = useState(0);
  const [goals, setGoals] = useState<any[]>([]);
  const [microActions, setMicroActions] = useState(MICRO_ACTIONS_DEFAULT);
  const [latestEmotion, setLatestEmotion] = useState("Hopeful");

  const fetchData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Goals
    const { data: goalsData } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (goalsData) setGoals(goalsData);

    // Streak + latest emotion from journals
    const { data: journals } = await supabase
      .from("journals")
      .select("created_at, emotion")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(60);
    if (journals && journals.length > 0) {
      setLatestEmotion(journals[0].emotion || "Hopeful");
      let s = 0;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const days = new Set(journals.map((d) => {
        const dt = new Date(d.created_at); dt.setHours(0, 0, 0, 0);
        return dt.toISOString();
      }));
      for (let i = 0; i < 60; i++) {
        const check = new Date(today); check.setDate(check.getDate() - i);
        if (days.has(check.toISOString())) s++; else break;
      }
      setStreak(s);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const toggleAction = (i: number) => {
    const updated = [...microActions];
    updated[i] = { ...updated[i], done: !updated[i].done };
    setMicroActions(updated);
  };

  const completedActions = microActions.filter((a) => a.done).length;
  const alignmentScore = 65; // placeholder

  const CATEGORY_ICONS: Record<string, string> = {
    Spiritual: "🙏", Career: "💼", Health: "💪", Relationships: "❤️", Financial: "💰", Healing: "🩹",
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-emerald-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-sky-800 dark:text-sky-300 mb-6">Coordinator Dashboard</h1>

          {/* Top Row: Alignment + Streak */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            {/* Alignment Score */}
            <Card className="border-sky-100 dark:border-gray-800 shadow-sm col-span-1">
              <CardContent className="pt-6 flex flex-col items-center">
                <div className="relative w-36 h-36">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#0ea5e9" strokeWidth="10"
                      strokeDasharray={`${(alignmentScore / 100) * 327} 327`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-sky-700 dark:text-sky-300">{alignmentScore}%</span>
                    <span className="text-xs text-muted-foreground">Alignment</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Streak + Emotion */}
            <Card className="border-emerald-100 dark:border-gray-800 shadow-sm">
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Flame className="h-8 w-8 text-orange-500" />
                  <div>
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{streak} day streak</p>
                    <p className="text-xs text-muted-foreground">Journal Streak 🔥</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Current Emotional State</p>
                  <p className="text-lg font-semibold">{latestEmotion}</p>
                </div>
              </CardContent>
            </Card>

            {/* AI Coach Corner */}
            <Card className="border-violet-100 dark:border-gray-800 shadow-sm bg-violet-50/40 dark:bg-violet-950/10">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-violet-700 dark:text-violet-400">
                  <Brain className="h-4 w-4" /> AI Coach Corner
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground italic leading-relaxed">
                  "Based on your journal, you've been processing guilt. Try this reframe: instead of 'I failed,' consider 'I'm learning what faithfulness looks like in hard seasons.' — Romans 8:28"
                </p>
                <Button variant="link" size="sm" className="mt-2 p-0 h-auto text-violet-600" onClick={() => navigate("/journal")}>
                  Journal a response <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Past-Present-Future */}
          <Card className="border-sky-100 dark:border-gray-800 shadow-sm mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-sky-800 dark:text-sky-300">Past · Present · Future</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-gray-700">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">📖 Past</p>
                  <p className="text-sm text-muted-foreground">Your story shows patterns of <strong>seeking reconciliation</strong> and <strong>processing loss</strong>. These are themes God is working through.</p>
                </div>
                <div className="p-4 rounded-lg bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-gray-700">
                  <p className="text-xs font-semibold text-sky-700 dark:text-sky-400 mb-1">📝 Present</p>
                  <p className="text-sm text-muted-foreground">Your journal shows you're feeling <strong>{latestEmotion.toLowerCase()}</strong>. You've been consistent with reflections this week.</p>
                </div>
                <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-gray-700">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">🎯 Future</p>
                  {goals.length > 0 ? (
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {goals.slice(0, 3).map((g) => (
                        <li key={g.id} className="truncate">{CATEGORY_ICONS[g.category] || "🎯"} {g.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No goals set yet. <button className="underline" onClick={() => navigate("/goals")}>Set your first goal</button></p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Gap Analysis */}
            <Card className="border-orange-100 dark:border-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-orange-700 dark:text-orange-400">Gap Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">You are misaligned in these areas:</p>
                <ul className="space-y-2">
                  {GAP_ITEMS.map((item, i) => (
                    <li key={i} className="text-sm flex items-start gap-2 p-2 rounded bg-orange-50 dark:bg-orange-950/10 border border-orange-100 dark:border-gray-700">
                      <span className="text-orange-500 mt-0.5">⚠️</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Micro-Action Checklist */}
            <Card className="border-emerald-100 dark:border-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-emerald-700 dark:text-emerald-400">
                  Today's Micro-Actions ({completedActions}/{microActions.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {microActions.map((action, i) => (
                  <button key={i} onClick={() => toggleAction(i)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border border-muted hover:bg-emerald-50 dark:hover:bg-gray-800 transition-colors text-left">
                    {action.done
                      ? <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                      : <Circle className="h-5 w-5 text-muted-foreground shrink-0" />}
                    <span className={`text-sm ${action.done ? "line-through text-muted-foreground" : ""}`}>{action.text}</span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Progress Over Time */}
          <Card className="border-sky-100 dark:border-gray-800 shadow-sm mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-sky-800 dark:text-sky-300 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Alignment Over 30 Days
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ALIGNMENT_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Goal Progress Summary */}
          <Card className="border-emerald-100 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Target className="h-4 w-4" /> Goal Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {goals.length === 0 && (
                <p className="text-sm text-muted-foreground">No goals yet. <button className="underline" onClick={() => navigate("/goals")}>Create one</button></p>
              )}
              {goals.map((g) => (
                <div key={g.id} className="flex items-center gap-3">
                  <span className="text-lg">{CATEGORY_ICONS[g.category] || "🎯"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{g.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-muted rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${g.progress || 0}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground w-10 text-right">{g.progress || 0}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageLayout>
  );
}
