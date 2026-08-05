import { useEffect, useMemo, useState } from "react";
import { Filter, MoreHorizontal, Lock, ChevronDown, ArrowLeft, PenSquare } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { V1SystemPublicHeader } from "./V1SystemPublicHeader";

type TestimonyRow = {
  id: string;
  author_handle: string;
  chapter_title: string;
  topic: string | null;
  subtopic: string | null;
  wlb_category: string | null;
  doctrine: string | null;
  tags: string[] | null;
  created_at: string;
};

const LEFT_LETTERS = ["A", "C", "E", "G", "I", "K", "M", "O", "Q", "S", "U", "W", "Y"];
const RIGHT_LETTERS = ["B", "D", "F", "H", "J", "L", "N", "P", "R", "T", "V", "X", "Z"];

// Default topics per letter (A-Z prioritized within each letter).
const DEFAULT_TOPICS: Record<string, string[]> = {
  A: ["AIDS", "ANXIETY", "ASPIRIN", "ADDICTION"],
  B: ["BURNOUT", "BROKENNESS"],
  C: ["CANCER", "CANCER II", "CANCER IV", "CANCER TERMINAL"],
  D: ["DEPRESSION", "DIVORCE", "DIABETES"],
  E: ["EMPTINESS", "ENVY"],
  F: ["FEAR", "FINANCES"],
  G: ["GRIEF", "GUILT"],
  H: ["HEALING", "HEARTBREAK"],
  I: ["INSOMNIA", "INFERTILITY"],
  J: ["JEALOUSY"],
  K: ["KINDNESS RESTORED"],
  L: ["LONELINESS", "LOSS"],
  M: ["MARRIAGE", "MIRACLES"],
  N: ["NIGHTMARES"],
  O: ["OBEDIENCE", "OPPRESSION"],
  P: ["PROVISION", "PANIC"],
  Q: ["QUIET DELIVERANCE"],
  R: ["RESTORATION", "REVIVAL"],
  S: ["SALVATION", "SUICIDAL THOUGHTS"],
  T: ["TRAUMA", "TITHING BREAKTHROUGH"],
  U: ["UNBELIEF"],
  V: ["VISIONS"],
  W: ["WEIGHT", "WORRY"],
  X: ["X-RAY DIAGNOSIS REVERSED"],
  Y: ["YOKE BROKEN"],
  Z: ["ZEAL RENEWED"],
};

const WLB_TOPIC_MAP: Record<string, Record<string, string[]>> = {
  Spirit: {
    A: ["ATONEMENT", "AWAKENING"],
    B: ["BAPTISM", "BROKEN SPIRIT"],
    C: ["CALLING", "CONVICTION"],
    D: ["DELIVERANCE"],
    F: ["FAITH RESTORED", "FASTING"],
    H: ["HOLY SPIRIT ENCOUNTER"],
    P: ["PRAYER BREAKTHROUGH"],
    R: ["REPENTANCE", "REVIVAL"],
    S: ["SALVATION", "SANCTIFICATION"],
  },
  Body: {
    A: ["AIDS", "ASTHMA"],
    B: ["BLINDNESS HEALED"],
    C: ["CANCER", "CANCER II", "CANCER IV", "CANCER TERMINAL"],
    D: ["DIABETES"],
    H: ["HEART DISEASE HEALED"],
    P: ["PAIN RELIEF"],
    T: ["TUMOR SHRUNK"],
  },
  Soul: {
    A: ["ANXIETY", "ADDICTION"],
    D: ["DEPRESSION"],
    G: ["GRIEF"],
    S: ["SUICIDAL THOUGHTS"],
    T: ["TRAUMA"],
  },
  Finance: {
    D: ["DEBT CLEARED"],
    J: ["JOB PROVIDED"],
    P: ["PROVISION"],
    T: ["TITHING BREAKTHROUGH"],
  },
};

// Sub-topic A-Z maps: clicking a topic opens its own A-Z page.
// Base key is the normalized topic slug (uppercase, no roman-numeral suffix).
const SUBTOPIC_MAP: Record<string, Record<string, string[]>> = {
  CANCER: {
    B: ["BLADDER", "BLOOD", "BONE", "BRAIN", "BREAST"],
    C: ["CERVICAL", "COLON"],
    E: ["ESOPHAGEAL"],
    K: ["KIDNEY"],
    L: ["LEUKEMIA", "LIVER", "LUNG", "LYMPHOMA"],
    M: ["MELANOMA"],
    O: ["OVARIAN"],
    P: ["PANCREATIC", "PROSTATE"],
    S: ["SKIN", "STOMACH"],
    T: ["TESTICULAR", "THROAT", "THYROID"],
    U: ["UTERINE"],
  },
  ADDICTION: {
    A: ["ALCOHOL"],
    D: ["DRUGS"],
    G: ["GAMBLING"],
    N: ["NICOTINE"],
    P: ["PORNOGRAPHY"],
    S: ["SOCIAL MEDIA", "SUGAR"],
  },
  DEPRESSION: {
    C: ["CLINICAL", "CHRONIC"],
    P: ["POSTPARTUM"],
    S: ["SEASONAL", "SITUATIONAL"],
  },
};

function normalizeTopicKey(topic: string): string {
  // Strip trailing roman numerals or qualifiers: "CANCER II" -> "CANCER"
  return topic.replace(/\s+(I{1,3}|IV|V|VI{0,3}|TERMINAL|STAGE.*)$/i, "").trim().toUpperCase();
}

function hasSubtopics(topic: string): boolean {
  return Boolean(SUBTOPIC_MAP[normalizeTopicKey(topic)]);
}

function topicsFor(letter: string, wlb?: string): string[] {
  if (wlb && WLB_TOPIC_MAP[wlb]?.[letter]) return WLB_TOPIC_MAP[wlb][letter];
  return DEFAULT_TOPICS[letter] || [];
}

const SORT_OPTIONS = [
  "Sort by latest",
  "Sort by oldest",
  "Sort by most popular",
  "Sort by most commented",
  "Sort A→Z within letter",
];

function LetterColumn({
  letters,
  topicsForLetter,
  parentTopic,
  testimoniesByTopic,
}: {
  letters: string[];
  topicsForLetter: (letter: string) => string[];
  parentTopic?: string;
  testimoniesByTopic: Record<string, TestimonyRow[]>;
}) {
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<Record<string, string>>({});

  return (
    <div className="flex-1 space-y-4">
      {letters.map((l) => {
        // Combine default/mapped topics with any topics that appear in real submissions for this letter
        const baseTopics = topicsForLetter(l);
        const realTopicsForLetter = Object.keys(testimoniesByTopic).filter(t => t.startsWith(l));
        const topics = Array.from(new Set([...baseTopics, ...realTopicsForLetter])).sort();
        const menuOpen = openMenu === l;
        return (
          <div key={l}>
            <div className="flex items-center justify-between py-1 group">
              <div className="flex items-baseline gap-2">
                <span className="font-bold text-2xl">{l}...</span>
                {sortBy[l] && (
                  <span className="text-[10px] font-normal text-muted-foreground">
                    · {sortBy[l]}
                  </span>
                )}
              </div>
              <div className="relative">
                <button
                  onClick={() => setOpenMenu(menuOpen ? null : l)}
                  className="p-1 rounded hover:bg-muted opacity-70 hover:opacity-100"
                  aria-label={`Sort options for ${l}`}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-1 z-20 w-56 bg-popover border rounded-md shadow-lg py-1 text-sm">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setSortBy({ ...sortBy, [l]: opt });
                          setOpenMenu(null);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-muted"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="pl-8 space-y-1">
              {topics.length === 0 && (
                <div className="text-xs text-muted-foreground italic">No testimonies yet.</div>
              )}
              {topics.map((t) => {
                const key = `${l}-${t}`;
                const open = openTopic === key;
                const drillable = !parentTopic && hasSubtopics(t);
                const slug = encodeURIComponent(normalizeTopicKey(t).toLowerCase());
                const matches = testimoniesByTopic[t.toUpperCase()] || [];
                return (
                  <div key={key}>
                    <div className="flex items-baseline gap-2">
                      {drillable ? (
                        <Link
                          to={`/v1system/a-z-testimony/${slug}`}
                          className="text-left text-sm font-medium text-primary underline underline-offset-2 hover:opacity-80 py-0.5"
                        >
                          {t}
                        </Link>
                      ) : (
                        <button
                          onClick={() => setOpenTopic(open ? null : key)}
                          className="text-left text-sm font-medium hover:text-primary py-0.5"
                        >
                          {t}
                        </button>
                      )}
                      {matches.length > 0 && (
                        <span className="text-[10px] text-muted-foreground">({matches.length})</span>
                      )}
                    </div>
                    {open && !drillable && (
                      <div className="pl-4 pb-2 space-y-1">
                        {matches.length === 0 ? (
                          <div className="text-xs text-muted-foreground italic">No testimonies submitted yet.</div>
                        ) : (
                          matches.map(m => (
                            <Link
                              key={m.id}
                              to={`/v1system/testimony/${m.id}`}
                              className="block text-sm text-foreground hover:text-primary hover:underline"
                            >
                              <span className="font-medium">{m.chapter_title}</span>
                              <span className="text-xs text-muted-foreground"> — {m.author_handle}</span>
                            </Link>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}


// Filter side menu — cascading dropdowns starting at #1
type FilterKey = "doctrine" | "wlb" | "topic" | "perspective" | "when" | "who" | "learn";

const DOCTRINE_OPTIONS = [
  "Anglican",
  "Baptist",
  "Catholic",
  "Eastern Orthodox",
  "Evangelical",
  "Lutheran",
  "Methodist",
  "Non-denominational",
  "Pentecostal",
  "Presbyterian",
  "Reformed",
  "Seventh-day Adventist",
];

const WLB_OPTIONS = [
  "Spirit", "Soul", "Body",
  "Career", "Finance", "Family",
  "Relative", "Acquaintances", "Advocate", "Environment",
];

const STATIC_OPTIONS: Record<Exclude<FilterKey, "wlb" | "topic" | "doctrine">, string[]> = {
  perspective: ["First-person", "Family member", "Friend", "Counselor", "Witness"],
  when: ["Past week", "Past month", "Past year", "1-5 years ago", "5+ years ago"],
  who: ["Self", "Family", "Friend", "Community", "Stranger"],
  learn: ["Faith", "Patience", "Obedience", "Forgiveness", "Trust"],
};

const FILTER_STEPS: { key: FilterKey; label: string }[] = [
  { key: "doctrine", label: "1. Doctrine / Denomination" },
  { key: "wlb", label: "2. WLB Category" },
  { key: "topic", label: "3. A-Z Topic" },
  { key: "perspective", label: "4. Perspective" },
  { key: "when", label: "5. When did it happen?" },
  { key: "who", label: "6. Who is it for?" },
  { key: "learn", label: "7. Learn" },
];

function FilterSideMenu({
  open,
  onClose,
  selections,
  setSelections,
}: {
  open: boolean;
  onClose: () => void;
  selections: Partial<Record<FilterKey, string>>;
  setSelections: (s: Partial<Record<FilterKey, string>>) => void;
}) {
  const [openDropdown, setOpenDropdown] = useState<FilterKey | null>(null);

  const isEnabled = (idx: number) => {
    for (let i = 0; i < idx; i++) {
      if (!selections[FILTER_STEPS[i].key]) return false;
    }
    return true;
  };

  const optionsFor = (key: FilterKey): string[] => {
    if (key === "doctrine") return DOCTRINE_OPTIONS;
    if (key === "wlb") return WLB_OPTIONS;
    if (key === "topic") {
      const wlb = selections.wlb;
      const source = wlb && WLB_TOPIC_MAP[wlb] ? WLB_TOPIC_MAP[wlb] : DEFAULT_TOPICS;
      const all = Object.values(source).flat();
      return Array.from(new Set(all)).sort();
    }
    return STATIC_OPTIONS[key as keyof typeof STATIC_OPTIONS];
  };

  if (!open) return null;

  return (
    <aside className="fixed left-0 top-0 bottom-0 z-40 w-72 bg-card border-r shadow-xl overflow-y-auto">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-bold text-sm">Filter Testimonies</h3>
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground">Close</button>
      </div>
      <div className="p-4 space-y-3">
        {FILTER_STEPS.map((step, idx) => {
          const enabled = isEnabled(idx);
          const isOpen = openDropdown === step.key;
          const value = selections[step.key];
          return (
            <div key={step.key}>
              <div className={`flex items-center gap-2 mb-1 text-sm font-medium ${enabled ? "" : "text-muted-foreground"}`}>
                {!enabled && <Lock className="w-3 h-3" />}
                {step.label}
              </div>
              <button
                disabled={!enabled}
                onClick={() => setOpenDropdown(isOpen ? null : step.key)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-sm text-left ${
                  enabled ? "bg-background hover:bg-muted" : "bg-muted/30 cursor-not-allowed"
                }`}
              >
                <span className={value ? "" : "text-muted-foreground"}>{value || "Select..."}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {isOpen && enabled && (
                <div className="mt-1 border rounded-md bg-popover shadow-sm max-h-56 overflow-y-auto">
                  {optionsFor(step.key).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => {
                        const next = { ...selections, [step.key]: opt };
                        if (step.key === "wlb") delete next.topic;
                        setSelections(next);
                        setOpenDropdown(null);
                      }}
                      className="w-full text-left px-3 py-1.5 text-sm hover:bg-muted"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {Object.keys(selections).length > 0 && (
          <button
            onClick={() => setSelections({})}
            className="w-full mt-2 py-2 text-xs text-muted-foreground hover:text-foreground border rounded-md"
          >
            Clear all filters
          </button>
        )}
      </div>
    </aside>
  );
}

export default function V1AZTestimony() {
  const { topic } = useParams<{ topic?: string }>();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selections, setSelections] = useState<Partial<Record<FilterKey, string>>>({});
  const [rows, setRows] = useState<TestimonyRow[]>([]);

  const parentTopic = topic ? decodeURIComponent(topic).toUpperCase() : undefined;
  const subMap = parentTopic ? SUBTOPIC_MAP[parentTopic] : undefined;

  useEffect(() => {
    (async () => {
      let q = supabase
        .from("public_testimonies")
        .select("id, author_handle, chapter_title, topic, subtopic, wlb_category, doctrine, tags, created_at")
        .eq("is_published", true)
        .order("created_at", { ascending: false })
        .limit(500);
      if (parentTopic) q = q.eq("topic", parentTopic);
      const { data } = await q;
      setRows((data as TestimonyRow[]) || []);
    })();
  }, [parentTopic]);

  // Apply filter selections
  const filtered = useMemo(() => {
    return rows.filter(r => {
      if (selections.doctrine && r.doctrine !== selections.doctrine) return false;
      if (selections.wlb && r.wlb_category !== selections.wlb) return false;
      if (selections.topic && r.topic !== selections.topic.toUpperCase()) return false;
      return true;
    });
  }, [rows, selections]);

  // Group by the letter-facing key: parent view groups by topic, drill-down view groups by subtopic
  const testimoniesByTopic = useMemo(() => {
    const map: Record<string, TestimonyRow[]> = {};
    for (const r of filtered) {
      const key = (parentTopic ? r.subtopic : r.topic)?.toUpperCase();
      if (!key) continue;
      (map[key] = map[key] || []).push(r);
    }
    return map;
  }, [filtered, parentTopic]);

  const topicsForLetter = (letter: string): string[] => {
    if (parentTopic) return subMap?.[letter] || [];
    return topicsFor(letter, selections.wlb);
  };

  const title = parentTopic ? `A-Z ${parentTopic}` : "A-Z TESTIMONY";

  return (
    <div className="min-h-screen bg-background">
      <V1SystemPublicHeader />

      {!menuOpen && (
        <button
          onClick={() => setMenuOpen(true)}
          className="fixed left-0 top-1/2 -translate-y-1/2 z-30 bg-primary text-primary-foreground rounded-r-md px-2 py-3 flex flex-col items-center gap-2 shadow-lg hover:bg-primary/90"
          aria-label="Open filters"
        >
          <Filter className="w-4 h-4" />
          <span className="text-[10px] font-bold [writing-mode:vertical-rl] rotate-180 tracking-wider">FILTER</span>
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-background" />
        </button>
      )}

      <FilterSideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        selections={selections}
        setSelections={setSelections}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          {parentTopic && (
            <button
              onClick={() => navigate("/v1system/a-z-testimony")}
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}
          <h1 className="text-3xl md:text-4xl font-bold underline underline-offset-4">{title}</h1>
          <button
            onClick={() => setMenuOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md border bg-card hover:bg-muted text-sm font-medium"
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <Link
            to="/v1system/submit-testimony"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium"
          >
            <PenSquare className="w-4 h-4" />
            Submit Testimony
          </Link>
          {!parentTopic && selections.wlb && (
            <span className="text-xs text-muted-foreground">
              Scoped to <span className="font-semibold text-foreground">{selections.wlb}</span>
            </span>
          )}
        </div>

        <div className="flex gap-8">
          <LetterColumn letters={LEFT_LETTERS} topicsForLetter={topicsForLetter} parentTopic={parentTopic} testimoniesByTopic={testimoniesByTopic} />
          <LetterColumn letters={RIGHT_LETTERS} topicsForLetter={topicsForLetter} parentTopic={parentTopic} testimoniesByTopic={testimoniesByTopic} />
        </div>
      </main>
    </div>
  );
}

