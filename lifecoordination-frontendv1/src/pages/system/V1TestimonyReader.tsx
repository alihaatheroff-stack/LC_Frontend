import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { V1SystemPublicHeader } from "./V1SystemPublicHeader";

type Testimony = {
  id: string;
  author_handle: string;
  chapter_title: string;
  chapter_number: number | null;
  wlb_category: string | null;
  doctrine: string | null;
  topic: string | null;
  subtopic: string | null;
  tags: string[];
  sensitivity: string | null;
  story_raw: string | null;
  bible_perspective: string | null;
  boc_take: string | null;
  good_take: string | null;
  ai_take: string | null;
  bad_take: string | null;
  readers_take: string | null;
  now_what: string | null;
  reframe: string | null;
  created_at: string;
};

const SECTIONS: { key: keyof Testimony; label: string }[] = [
  { key: "story_raw", label: "1. Story" },
  { key: "bible_perspective", label: "2. Bible — Godly perspective" },
  { key: "boc_take", label: "3. Body of Christ take" },
  { key: "good_take", label: "4. The 'good' take" },
  { key: "ai_take", label: "5. AI's take" },
  { key: "bad_take", label: "6. The 'bad' take" },
  { key: "readers_take", label: "7. Reader's take" },
  { key: "now_what", label: "8. Now what — for the reader" },
  { key: "reframe", label: "9. Reframe" },
];

export default function V1TestimonyReader() {
  const { id } = useParams<{ id: string }>();
  const [t, setT] = useState<Testimony | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data, error } = await supabase
        .from("public_testimonies")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      setLoading(false);
      if (error || !data) { setNotFound(true); return; }
      setT(data as Testimony);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <V1SystemPublicHeader />
        <div className="container mx-auto px-4 py-24 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (notFound || !t) {
    return (
      <div className="min-h-screen bg-background">
        <V1SystemPublicHeader />
        <div className="container mx-auto px-4 py-24 text-center space-y-3">
          <h1 className="text-2xl font-bold">Testimony not found</h1>
          <Link to="/v1system/a-z-testimony" className="text-primary underline">Back to A-Z</Link>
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

        <div className="space-y-2 mb-8 pb-6 border-b">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            {t.author_handle} · {new Date(t.created_at).toLocaleDateString()}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold">{t.chapter_title}</h1>
          <div className="flex flex-wrap gap-2 pt-2">
            {t.doctrine && <span className="px-2 py-0.5 text-xs rounded-full bg-muted">{t.doctrine}</span>}
            {t.wlb_category && <span className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">{t.wlb_category}</span>}
            {t.topic && <span className="px-2 py-0.5 text-xs rounded-full bg-muted font-mono">{t.topic}{t.subtopic ? ` · ${t.subtopic}` : ""}</span>}
            {t.sensitivity && t.sensitivity !== "general" && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-destructive/10 text-destructive uppercase">{t.sensitivity}</span>
            )}
            {t.tags?.map(tag => (
              <span key={tag} className="px-2 py-0.5 text-xs rounded-full border">#{tag}</span>
            ))}
          </div>
        </div>

        <div className="space-y-10">
          {SECTIONS.map(s => {
            const content = t[s.key] as string | null;
            if (!content?.trim()) return null;
            return (
              <section key={s.key}>
                <h2 className="text-lg font-bold mb-3 underline underline-offset-4">{s.label}</h2>
                <div className="whitespace-pre-wrap leading-relaxed text-[15px]">{content}</div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
