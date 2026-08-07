import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PageLayout } from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import {
  Target, Save, Plus, Trash2, Edit3, CalendarIcon,
  CheckCircle2, Circle, X,
} from "lucide-react";

const CATEGORIES = ["Spiritual", "Career", "Health", "Relationships", "Financial", "Healing"];

const CATEGORY_ICONS: Record<string, string> = {
  Spiritual: "🙏", Career: "💼", Health: "💪", Relationships: "❤️", Financial: "💰", Healing: "🩹",
};

export default function Goals() {
  const { toast } = useToast();
  const [goals, setGoals] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Spiritual");
  const [targetDate, setTargetDate] = useState<Date | undefined>();
  const [whyMatters, setWhyMatters] = useState("");
  const [actionSteps, setActionSteps] = useState<{ text: string; done: boolean }[]>([]);
  const [newStep, setNewStep] = useState("");
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const fetchGoals = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (data) setGoals(data);
  }, []);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const resetForm = () => {
    setTitle(""); setCategory("Spiritual"); setTargetDate(undefined);
    setWhyMatters(""); setActionSteps([]); setNewStep(""); setProgress(0); setEditingId(null);
  };

  const loadGoal = (g: any) => {
    setTitle(g.title);
    setCategory(g.category);
    setTargetDate(g.target_date ? new Date(g.target_date) : undefined);
    setWhyMatters(g.why_it_matters || "");
    setActionSteps(Array.isArray(g.action_steps) ? g.action_steps : []);
    setProgress(g.progress || 0);
    setEditingId(g.id);
  };

  const addStep = () => {
    if (!newStep.trim()) return;
    setActionSteps([...actionSteps, { text: newStep.trim(), done: false }]);
    setNewStep("");
  };

  const toggleStep = (i: number) => {
    const updated = [...actionSteps];
    updated[i] = { ...updated[i], done: !updated[i].done };
    setActionSteps(updated);
  };

  const removeStep = (i: number) => {
    setActionSteps(actionSteps.filter((_, idx) => idx !== i));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({ title: "Goal title required", variant: "destructive" }); return;
    }
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); toast({ title: "Not signed in", variant: "destructive" }); return; }

    const payload = {
      title, category,
      target_date: targetDate ? format(targetDate, "yyyy-MM-dd") : null,
      why_it_matters: whyMatters,
      action_steps: actionSteps,
      progress,
    };

    let error;
    if (editingId) {
      ({ error } = await supabase.from("goals").update(payload).eq("id", editingId));
    } else {
      ({ error } = await supabase.from("goals").insert({ ...payload, user_id: user.id }));
    }
    setSaving(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Goal saved ✅" });
    resetForm();
    fetchGoals();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("goals").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Goal deleted" });
    if (editingId === id) resetForm();
    setDeleteConfirm(null);
    fetchGoals();
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-sky-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {/* Mark 11:24 */}
          <Card className="border-emerald-200 dark:border-gray-800 bg-emerald-50/60 dark:bg-emerald-950/20 mb-6 shadow-sm">
            <CardContent className="pt-5 text-center">
              <p className="text-lg font-serif italic text-emerald-800 dark:text-emerald-300 leading-relaxed">
                "Therefore I tell you, whatever you ask for in prayer, believe that you have received it, and it will be yours."
              </p>
              <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-2">— Mark 11:24</p>
            </CardContent>
          </Card>

          {/* Header */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Target className="h-7 w-7 text-emerald-600" />
              <h1 className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">My Goals</h1>
            </div>
            <Button onClick={resetForm} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="h-4 w-4" /> New Goal
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-2 space-y-5">
              <Card className="border-emerald-100 dark:border-gray-800 shadow-sm">
                <CardContent className="pt-5 space-y-4">
                  {/* Title */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Goal Title</label>
                    <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What do you want to achieve?" className="border-emerald-200 dark:border-gray-700" />
                  </div>

                  {/* Category + Date */}
                  <div className="flex gap-3 flex-wrap">
                    <div className="flex-1 min-w-[180px]">
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">Category</label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger className="border-emerald-200 dark:border-gray-700">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map((c) => (
                            <SelectItem key={c} value={c}>{CATEGORY_ICONS[c]} {c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1 min-w-[180px]">
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">Target Date</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn("w-full justify-start text-left font-normal border-emerald-200 dark:border-gray-700", !targetDate && "text-muted-foreground")}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {targetDate ? format(targetDate, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={targetDate} onSelect={setTargetDate} initialFocus className={cn("p-3 pointer-events-auto")} />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  {/* Why */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Why This Matters</label>
                    <Textarea value={whyMatters} onChange={(e) => setWhyMatters(e.target.value)} placeholder="Why is this goal important to you?" className="min-h-[80px] border-emerald-200 dark:border-gray-700" />
                  </div>

                  {/* Action Steps */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Action Steps</label>
                    <div className="space-y-2 mb-2">
                      {actionSteps.map((step, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 rounded-lg border border-muted bg-background">
                          <button onClick={() => toggleStep(i)}>
                            {step.done
                              ? <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                              : <Circle className="h-5 w-5 text-muted-foreground" />}
                          </button>
                          <span className={cn("flex-1 text-sm", step.done && "line-through text-muted-foreground")}>{step.text}</span>
                          <button onClick={() => removeStep(i)}>
                            <X className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input value={newStep} onChange={(e) => setNewStep(e.target.value)} placeholder="Add an action step..."
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addStep(); } }}
                        className="border-emerald-200 dark:border-gray-700" />
                      <Button variant="outline" size="sm" onClick={addStep}><Plus className="h-4 w-4" /></Button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-2 block">Progress: {progress}%</label>
                    <Slider value={[progress]} onValueChange={(v) => setProgress(v[0])} max={100} step={1} className="w-full" />
                    <div className="w-full bg-muted rounded-full h-2.5 mt-2">
                      <div className="bg-emerald-500 h-2.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Button onClick={handleSave} disabled={saving} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
                <Save className="h-4 w-4" /> {saving ? "Saving..." : editingId ? "Update Goal" : "Save Goal"}
              </Button>
            </div>

            {/* Goal List */}
            <div>
              <Card className="border-emerald-100 dark:border-gray-800 shadow-sm sticky top-24">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-emerald-800 dark:text-emerald-300">Your Goals</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-[60vh] overflow-auto">
                  {goals.length === 0 && <p className="text-sm text-muted-foreground">No goals yet. Set your first goal!</p>}
                  {goals.map((g) => (
                    <div key={g.id}
                      className={cn("p-3 rounded-lg border transition-colors cursor-pointer",
                        editingId === g.id ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20" : "border-muted hover:bg-emerald-50 dark:hover:bg-gray-800"
                      )}>
                      <div className="flex items-center justify-between" onClick={() => loadGoal(g)}>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{CATEGORY_ICONS[g.category] || "🎯"} {g.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 bg-muted rounded-full h-1.5">
                              <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${g.progress || 0}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground">{g.progress || 0}%</span>
                          </div>
                        </div>
                        <div className="flex gap-1 ml-2">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); loadGoal(g); }}>
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); setDeleteConfirm(g.id); }}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirm */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete this goal?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
