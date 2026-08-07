import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { V1SystemPublicHeader } from "./V1SystemPublicHeader";

const WLB_OPTIONS = [
  "Spirit", "Soul", "Body", "Career", "Finance",
  "Family", "Relative", "Acquaintances", "Advocate", "Environment",
];

const DOCTRINE_OPTIONS = [
  "Non-denominational", "Anglican", "Baptist", "Catholic", "Eastern Orthodox",
  "Evangelical", "Lutheran", "Methodist", "Pentecostal", "Presbyterian",
  "Reformed", "Seventh-day Adventist",
];

const SENSITIVITY_OPTIONS = [
  { value: "general", label: "General — safe for all" },
  { value: "mature", label: "Mature — 18+" },
  { value: "trauma", label: "Trauma — content warning" },
];

const SECTIONS: { key: string; label: string; helper: string }[] = [
  { key: "story_raw", label: "1. Story (raw, unfiltered)", helper: "Your account in your own words. This is the heart of the chapter." },
  { key: "bible_perspective", label: "2. Bible — Godly perspective", helper: "What does the Bible speak into this story?" },
  { key: "boc_take", label: "3. Body of Christ take", helper: "How the community of believers responds." },
  { key: "good_take", label: "4. The 'good' take (non-believer)", helper: "How a well-intentioned non-believer might frame it." },
  { key: "ai_take", label: "5. AI's take", helper: "You may leave blank — AI can generate this later." },
  { key: "bad_take", label: "6. The 'bad' take", helper: "Voices telling you to pay them back, retaliate, etc." },
  { key: "readers_take", label: "7. Reader's take", helper: "What you want the reader to feel or ask themselves." },
  { key: "now_what", label: "8. Now what — for the reader", helper: "Practical next step for someone reading this." },
  { key: "reframe", label: "9. Reframe (your reflection now)", helper: "Looking back — what has changed in your understanding?" },
];

export default function V1SubmitTestimony() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ handle: string; id: string } | null>(null);

  // If signed in, send them to the inline Story writer where publish lives.
  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!active || !session) return;
      const { data: profile } = await supabase
        .from("profiles").select("username, email")
        .eq("user_id", session.user.id).maybeSingle();
      const uname =
        profile?.username ||
        (profile?.email || session.user.email || "user")
          .split("@")[0].toLowerCase().replace(/[^a-z0-9_-]/g, "") ||
        `user-${session.user.id.slice(0, 6)}`;
      navigate(`/v1system/${uname}?publish=1`, { replace: true });
    })();
    return () => { active = false; };
  }, [navigate]);


  const [form, setForm] = useState<Record<string, string>>({
    chapter_title: "",
    wlb_category: "",
    doctrine: "Non-denominational",
    topic: "",
    subtopic: "",
    tags: "",
    sensitivity: "general",
    ...Object.fromEntries(SECTIONS.map(s => [s.key, ""])),
  });

  const update = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.chapter_title.trim() || !form.story_raw.trim()) {
      setError("Chapter title and Section 1 (Story) are required.");
      return;
    }
    setSaving(true);
    const tagsArr = form.tags.split(",").map(t => t.trim()).filter(Boolean);
    const payload = {
      chapter_title: form.chapter_title.trim(),
      wlb_category: form.wlb_category || null,
      doctrine: form.doctrine || null,
      topic: form.topic.trim() ? form.topic.trim().toUpperCase() : null,
      subtopic: form.subtopic.trim() || null,
      tags: tagsArr,
      sensitivity: form.sensitivity,
      story_raw: form.story_raw,
      bible_perspective: form.bible_perspective,
      boc_take: form.boc_take,
      good_take: form.good_take,
      ai_take: form.ai_take,
      bad_take: form.bad_take,
      readers_take: form.readers_take,
      now_what: form.now_what,
      reframe: form.reframe,
    };
    const { data, error } = await supabase
      .from("public_testimonies")
      .insert(payload)
      .select("id, author_handle")
      .single();
    setSaving(false);
    if (error) { setError(error.message); return; }
    setSuccess({ handle: data.author_handle, id: data.id });
  };

  if (success) {
    return (
      <div className="min-h-screen bg-background">
        <V1SystemPublicHeader />
        <div className="container mx-auto px-4 py-16 max-w-2xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <Check className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold">Testimony submitted</h1>
          <p className="text-muted-foreground">
            You've been assigned the handle{" "}
            <span className="font-mono font-semibold text-foreground">{success.handle}</span>.
            Your chapter is now public and searchable by tag.
          </p>
          <div className="flex justify-center gap-3">
            <Link to={`/v1system/testimony/${success.id}`} className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-medium">
              Read your chapter
            </Link>
            <Link to="/v1system/a-z-testimony" className="px-4 py-2 rounded-md border font-medium">
              Back to A-Z
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <V1SystemPublicHeader />
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Link to="/v1system/a-z-testimony" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to A-Z Testimony
        </Link>
        <h1 className="text-3xl md:text-4xl font-bold underline underline-offset-4 mb-2">Submit Testimony</h1>
        <p className="text-sm text-muted-foreground mb-8">
          No account needed — you'll be assigned an anonymous handle (e.g. <span className="font-mono">Anonymous #12</span>). Tag your chapter so others can find it.
        </p>

        <form onSubmit={submit} className="space-y-8">
          <section className="space-y-4 p-5 border rounded-lg bg-card">
            <h2 className="font-bold text-lg">Chapter details</h2>

            <div>
              <label className="block text-sm font-medium mb-1">Chapter title *</label>
              <input
                value={form.chapter_title}
                onChange={e => update("chapter_title", e.target.value)}
                maxLength={200}
                required
                className="w-full px-3 py-2 rounded-md border bg-background"
                placeholder="e.g. Chapter 3 — Healing after the diagnosis"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">WLB category</label>
                <select value={form.wlb_category} onChange={e => update("wlb_category", e.target.value)} className="w-full px-3 py-2 rounded-md border bg-background">
                  <option value="">— Select —</option>
                  {WLB_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Doctrine</label>
                <select value={form.doctrine} onChange={e => update("doctrine", e.target.value)} className="w-full px-3 py-2 rounded-md border bg-background">
                  {DOCTRINE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Topic (A-Z)</label>
                <input value={form.topic} onChange={e => update("topic", e.target.value)} maxLength={80} className="w-full px-3 py-2 rounded-md border bg-background" placeholder="e.g. CANCER, ANXIETY" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Sub-topic</label>
                <input value={form.subtopic} onChange={e => update("subtopic", e.target.value)} maxLength={80} className="w-full px-3 py-2 rounded-md border bg-background" placeholder="e.g. BLOOD, BRAIN" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
              <input value={form.tags} onChange={e => update("tags", e.target.value)} maxLength={500} className="w-full px-3 py-2 rounded-md border bg-background" placeholder="healing, prayer, hospital, family" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Content sensitivity</label>
              <select value={form.sensitivity} onChange={e => update("sensitivity", e.target.value)} className="w-full px-3 py-2 rounded-md border bg-background">
                {SENSITIVITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="font-bold text-lg">The 9 sections</h2>
            {SECTIONS.map(s => (
              <div key={s.key} className="p-5 border rounded-lg bg-card">
                <label className="block text-sm font-semibold mb-1">{s.label}{s.key === "story_raw" && " *"}</label>
                <p className="text-xs text-muted-foreground mb-2">{s.helper}</p>
                <textarea
                  value={form[s.key]}
                  onChange={e => update(s.key, e.target.value)}
                  rows={s.key === "story_raw" ? 10 : 5}
                  maxLength={20000}
                  required={s.key === "story_raw"}
                  className="w-full px-3 py-2 rounded-md border bg-background font-mono text-sm"
                  placeholder="Write here…"
                />
              </div>
            ))}
          </section>

          {error && <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{error}</div>}

          <div className="flex justify-end gap-3">
            <Link to="/v1system/a-z-testimony" className="px-4 py-2 rounded-md border">Cancel</Link>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-md bg-primary text-primary-foreground font-medium inline-flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit testimony
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
