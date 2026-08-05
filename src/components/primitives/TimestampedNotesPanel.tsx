import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Clock, PenLine, Target } from "lucide-react";
import type { WlbCategory } from "./WlbSelector";

interface Props {
  /** "journal" writes to public.journals, "planner" writes to public.goals */
  kind: "journal" | "planner";
  wlbCategory: WlbCategory;
  onSaved?: () => void;
}

interface NoteRow {
  id: string;
  text: string;
  created_at: string;
}

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
  });

export function TimestampedNotesPanel({ kind, wlbCategory, onSaved }: Props) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<NoteRow[]>([]);
  const [loading, setLoading] = useState(true);

  const isJournal = kind === "journal";
  const Icon = isJournal ? PenLine : Target;
  const label = isJournal ? "Journal note" : "Planner note";

  const load = useCallback(async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setItems([]); setLoading(false); return; }

    if (isJournal) {
      const { data } = await supabase
        .from("journals")
        .select("id, content, created_at")
        .eq("user_id", user.id)
        .eq("wlb_category", wlbCategory)
        .order("created_at", { ascending: false })
        .limit(20);
      setItems((data ?? []).map((r: any) => ({ id: r.id, text: r.content, created_at: r.created_at })));
    } else {
      const { data } = await supabase
        .from("goals")
        .select("id, title, why_it_matters, created_at")
        .eq("user_id", user.id)
        .eq("wlb_category", wlbCategory)
        .order("created_at", { ascending: false })
        .limit(20);
      setItems((data ?? []).map((r: any) => ({
        id: r.id,
        text: r.why_it_matters ? `${r.title}\n${r.why_it_matters}` : r.title,
        created_at: r.created_at,
      })));
    }
    setLoading(false);
  }, [isJournal, wlbCategory]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    const body = text.trim();
    if (!body) return;
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in"); setSaving(false); return; }

    let error: any;
    if (isJournal) {
      ({ error } = await supabase.from("journals").insert({
        user_id: user.id, content: body, wlb_category: wlbCategory,
      }));
    } else {
      const [first, ...rest] = body.split("\n");
      ({ error } = await supabase.from("goals").insert({
        user_id: user.id,
        title: first.slice(0, 200),
        why_it_matters: rest.join("\n") || null,
        wlb_category: wlbCategory,
        category: "Spiritual",
      }));
    }
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${label} saved`);
    setText("");
    onSaved?.();
    load();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="w-4 h-4 text-primary" />
          Write a {label.toLowerCase()}
        </CardTitle>
        <CardDescription>
          Each note is timestamped and tagged to <span className="font-medium capitalize">{wlbCategory}</span>.
          The Coordinator reads {isJournal ? "your present-reality notes" : "your planner intentions"} to weave Past → Present → Future.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={isJournal
            ? "What's true for you right now? Even one line counts."
            : "What are you believing for? First line = title, rest = why it matters."}
          rows={4}
        />
        <div className="flex justify-end">
          <Button onClick={save} disabled={saving || !text.trim()} size="sm">
            {saving ? "Saving…" : `Save ${label.toLowerCase()}`}
          </Button>
        </div>

        <div className="pt-2 border-t">
          <div className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
            Recent {isJournal ? "journal" : "planner"} notes
          </div>
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading…</div>
          ) : items.length === 0 ? (
            <div className="text-sm text-muted-foreground italic">
              No notes yet for {wlbCategory}. Your first one starts the timeline.
            </div>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {items.map((n) => (
                <li key={n.id} className="rounded-md border bg-muted/30 p-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-1">
                    <Clock className="w-3 h-3" />
                    {fmtDateTime(n.created_at)}
                  </div>
                  <div className="text-sm whitespace-pre-wrap">{n.text}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
