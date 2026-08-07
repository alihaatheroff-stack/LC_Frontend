import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Send, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const WLB_OPTIONS = [
  "Spirit","Soul","Body","Career","Finance",
  "Family","Relative","Acquaintances","Advocate","Environment",
];
const DOCTRINE_OPTIONS = [
  "Non-denominational","Anglican","Baptist","Catholic","Eastern Orthodox",
  "Evangelical","Lutheran","Methodist","Pentecostal","Presbyterian",
  "Reformed","Seventh-day Adventist",
];
const SENSITIVITY_OPTIONS = [
  { value: "general", label: "General — safe for all" },
  { value: "mature", label: "Mature — 18+" },
  { value: "trauma", label: "Trauma — content warning" },
];

interface Props {
  getStory: () => { title: string; body: string };
  trigger?: React.ReactNode;
}

export const PublishTestimonyDialog = ({ getStory, trigger }: Props) => {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; handle: string } | null>(null);

  const [wlb, setWlb] = useState("");
  const [doctrine, setDoctrine] = useState("Non-denominational");
  const [topic, setTopic] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [tags, setTags] = useState("");
  const [sensitivity, setSensitivity] = useState("general");

  const submit = async () => {
    setError(null);
    const { title, body } = getStory();
    if (!body.trim()) { setError("Write your story first."); return; }
    setSaving(true);
    const tagsArr = tags.split(",").map(t => t.trim()).filter(Boolean);
    const { data, error } = await supabase
      .from("public_testimonies")
      .insert({
        chapter_title: title.trim() || "Untitled chapter",
        wlb_category: wlb || null,
        doctrine: doctrine || null,
        topic: topic.trim() ? topic.trim().toUpperCase() : null,
        subtopic: subtopic.trim() || null,
        tags: tagsArr,
        sensitivity,
        story_raw: body,
      })
      .select("id, author_handle")
      .single();
    setSaving(false);
    if (error) { setError(error.message); return; }
    setDone({ id: data.id, handle: data.author_handle });
  };

  const reset = () => {
    setDone(null); setError(null); setWlb(""); setTopic("");
    setSubtopic(""); setTags(""); setSensitivity("general");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" variant="default" className="gap-1.5">
            <Send className="w-3.5 h-3.5" /> Publish as Testimony
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        {done ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Check className="w-7 h-7" />
            </div>
            <DialogTitle>Testimony published</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Handle: <span className="font-mono font-semibold text-foreground">{done.handle}</span>
            </p>
            <div className="flex justify-center gap-2">
              <Link to={`/v1system/testimony/${done.id}`} className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium">
                Read chapter
              </Link>
              <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Publish story as public testimony</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 text-sm">
              <p className="text-xs text-muted-foreground">
                Your current story becomes the raw chapter. Add tags so readers can find it.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium">WLB category</span>
                  <select value={wlb} onChange={e => setWlb(e.target.value)} className="mt-1 w-full px-2 py-1.5 rounded-md border bg-background">
                    <option value="">—</option>
                    {WLB_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium">Doctrine</span>
                  <select value={doctrine} onChange={e => setDoctrine(e.target.value)} className="mt-1 w-full px-2 py-1.5 rounded-md border bg-background">
                    {DOCTRINE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-medium">Topic (A-Z)</span>
                  <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. CANCER" className="mt-1 w-full px-2 py-1.5 rounded-md border bg-background" />
                </label>
                <label className="block">
                  <span className="text-xs font-medium">Sub-topic</span>
                  <input value={subtopic} onChange={e => setSubtopic(e.target.value)} placeholder="e.g. BLOOD" className="mt-1 w-full px-2 py-1.5 rounded-md border bg-background" />
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-medium">Tags (comma-separated)</span>
                <input value={tags} onChange={e => setTags(e.target.value)} placeholder="healing, prayer, family" className="mt-1 w-full px-2 py-1.5 rounded-md border bg-background" />
              </label>
              <label className="block">
                <span className="text-xs font-medium">Sensitivity</span>
                <select value={sensitivity} onChange={e => setSensitivity(e.target.value)} className="mt-1 w-full px-2 py-1.5 rounded-md border bg-background">
                  {SENSITIVITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </label>
              {error && <div className="p-2 rounded bg-destructive/10 text-destructive text-xs">{error}</div>}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={submit} disabled={saving} className="gap-2">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Publish
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PublishTestimonyDialog;
