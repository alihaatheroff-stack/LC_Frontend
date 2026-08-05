import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  Building2,
  HeartOff,
  DollarSign,
  HeartCrack,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const sectionStyles = `
@keyframes livePulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.45; transform: scale(0.85); }
}
@keyframes numberPop {
  0% { transform: translateY(8px); opacity: 0.35; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes sheen {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@keyframes floatOrb {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(12px, -10px, 0); }
}
`;

type StatDef = {
  id: string;
  icon: typeof ShieldAlert;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  accentText: string;
  accentRing: string;
  headline: string;
  researchNote: string;
  highlightNote?: string;
  /** When set, show this fixed display value instead of the live counter. */
  staticValue?: string;
  intervalMs: number;
  format?: "int" | "money";
  step?: number;
  seed?: number;
};

const STATS: StatDef[] = [
  {
    id: "tech",
    icon: DollarSign,
    accent: "from-primary to-indigo-900",
    accentSoft: "bg-primary/5",
    accentBorder: "border-primary/60",
    accentText: "text-primary",
    accentRing: "ring-primary/20",
    headline: "Dollars flowed to Corporate Tech ",
    researchNote: "Research: Tech earns ~$2.1 million per minute.",
    highlightNote: "$ 403.6B to Corporate Tech (2024)",
    intervalMs: 1000,
    format: "money",
    step: 35_000,
  },
  {
    id: "divorce",
    icon: HeartCrack,
    accent: "from-zinc-600 to-zinc-800",
    accentSoft: "bg-zinc-50",
    accentBorder: "border-zinc-400",
    accentText: "text-zinc-700",
    accentRing: "ring-zinc-500/20",
    headline: "Divorces filed in last second",
    researchNote: "Research: ~1 divorce filed every ~32 seconds in America.",
    highlightNote: "986,810 WorldWide Divorces (2024)",
    intervalMs: 32000,
    seed: 1,
  },
  {
    id: "porn",
    icon: ShieldAlert,
    accent: "from-primary to-indigo-900",
    accentSoft: "bg-primary/5",
    accentBorder: "border-primary/60",
    accentText: "text-primary",
    accentRing: "ring-primary/20",
    headline: "Children exposed to pornography since you opened this page",
    researchNote: "Research: Average first exposure age is 12. ~1 child every 39 seconds.",
    highlightNote: "300M Childrens Exposed (2024)",
    intervalMs: 39000,
    seed: 1,
  },
  {
    id: "churches",
    icon: Building2,
    accent: "from-primary to-indigo-950",
    accentSoft: "bg-primary/5",
    accentBorder: "border-primary/60",
    accentText: "text-primary",
    accentRing: "ring-primary/20",
    headline: "Churches closed in the West since you opened this page",
    researchNote: "Research: ~12 churches close per day in the Western world.",
    highlightNote: "4,000 Churches Closed (2024)",
    intervalMs: Math.round((24 * 60 * 60 * 1000) / 12),
    seed: 1,
  },
  {
    id: "gospel",
    icon: HeartOff,
    accent: "from-zinc-700 to-zinc-900",
    accentSoft: "bg-zinc-50",
    accentBorder: "border-zinc-400",
    accentText: "text-zinc-800",
    accentRing: "ring-zinc-500/20",
    headline: "People who died without hearing the Gospel",
    researchNote: "Research: ~1 unreached person dies every 1.2 seconds.",
    highlightNote: "57M Deaths without the Gospel (2024)",
    intervalMs: 1200,
  },
];

/** Persist across remounts so counters never jump back to 0. */
const liveCountStartedAt = new Map<string, number>();
const liveCountHighWater = new Map<string, number>();

function useLiveCount(id: string, intervalMs: number, step = 1, seed = 0) {
  const compute = () => {
    if (!liveCountStartedAt.has(id)) {
      liveCountStartedAt.set(id, Date.now());
    }
    const started = liveCountStartedAt.get(id)!;
    const ticks = Math.max(0, Math.floor((Date.now() - started) / intervalMs));
    const value = seed + ticks * step;
    const prev = liveCountHighWater.get(id) ?? seed;
    const next = value > prev ? value : prev;
    liveCountHighWater.set(id, next);
    return next;
  };

  const [count, setCount] = useState(compute);

  useEffect(() => {
    const tick = () => setCount(compute());
    tick();
    const timer = setInterval(tick, Math.min(Math.max(intervalMs, 50), 250));
    return () => clearInterval(timer);
  }, [id, intervalMs, step, seed]);

  return count;
}

function formatValue(n: number, format: "int" | "money" = "int") {
  if (format === "money") {
    if (n >= 1_000_000) {
      return `$${(n / 1_000_000).toFixed(2)}M`;
    }
    return `$${n.toLocaleString("en-US")}`;
  }
  return n.toLocaleString("en-US");
}

const LiveStatCard = ({ stat, index }: { stat: StatDef; index: number }) => {
  const liveValue = useLiveCount(stat.id, stat.intervalMs, stat.step ?? 1, stat.seed ?? 0);
  const Icon = stat.icon;
  const isMoney = stat.format === "money";
  const displayValue = stat.staticValue ?? formatValue(liveValue, stat.format);

  return (
    <article
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-xl border-2 ${stat.accentBorder} bg-white shadow-[0_8px_28px_-20px_rgba(15,23,42,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-18px_rgba(15,23,42,0.35)]`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute -right-6 -top-8 h-16 w-16 rounded-full ${stat.accentSoft} blur-2xl opacity-60`}
      />

      <div className="relative flex h-full flex-col gap-2 p-3">
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${stat.accentSoft} ring-1 ${stat.accentRing}`}
          >
            <Icon className={`h-3.5 w-3.5 ${stat.accentText}`} />
          </div>
          {stat.highlightNote ? (
            <p className="min-w-0 text-[10px] font-medium leading-[1.25] text-zinc-900">
              {stat.highlightNote}
            </p>
          ) : null}
        </div>

        <div>
          <p className="mb-0.5 text-[10px] font-medium leading-none text-zinc-500">
            Today&apos;s count:
          </p>
          <div
            className={`font-mono font-black tabular-nums leading-none tracking-tight ${stat.accentText} ${isMoney || Boolean(stat.staticValue)
              ? "text-xl md:text-[1.35rem]"
              : "text-2xl md:text-[1.65rem]"
              }`}
          >
            {stat.staticValue ? (
              <span className="inline-block">{displayValue}</span>
            ) : (
              <span key={liveValue} className="inline-block" style={{ animation: "numberPop 0.35s ease" }}>
                {displayValue}
              </span>
            )}
          </div>
        </div>

        <p className="font-display text-[12px] font-bold leading-[1.3] tracking-tight text-zinc-900">
          {stat.headline}
        </p>

        <div className="mt-auto border-t border-zinc-100 pt-1.5">
          <p className="text-[10px] leading-[1.35] text-zinc-600 font-medium whitespace-pre-line">
            {stat.researchNote}
          </p>
        </div>
      </div>
    </article>
  );
};

const LiveUrgencyStats = () => {
  return (
    <section className="relative isolate overflow-hidden bg-white py-8 md:py-10 border-y border-zinc-200/80">
      <style>{sectionStyles}</style>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(48,40,138,0.07),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_100%_20%,rgba(15,23,42,0.04),transparent_50%)]" />
      </div>

      <div className="relative container mx-auto px-4">
        <div className="mb-5 text-left md:mb-6">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 md:text-3xl md:leading-tight">
              While you read this,{" "}
              <span className="bg-gradient-to-r from-primary via-indigo-500 to-indigo-300 bg-clip-text text-transparent">
                the crisis keeps counting.
              </span>
            </h2>
          </div>
          <p className="mt-1.5 whitespace-nowrap overflow-x-auto text-left text-[10px] leading-snug text-zinc-600 sm:text-xs md:text-sm [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            Live estimates based on published research. Exact second-by-second global rates cannot be measured precisely — these counters model urgency from cited averages.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-primary">
            <span
              className="h-1.5 w-1.5 rounded-full bg-primary"
              style={{ animation: "livePulse 1.4s ease-in-out infinite" }}
            />
            Real-life statistics — numbers moving now
          </div>
        </div>

        <div className="flex items-stretch gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-5 md:items-stretch md:overflow-visible md:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {STATS.map((stat, i) => (
            <div
              key={stat.id}
              className="flex h-auto snap-start w-[190px] flex-shrink-0 md:h-full md:w-auto md:min-w-0"
            >
              <LiveStatCard stat={stat} index={i} />
            </div>
          ))}
        </div>

        <div className="relative mt-6 flex w-fit max-w-full flex-wrap items-center justify-start gap-3 md:mt-7 md:gap-4">
          <p className="whitespace-nowrap text-left text-sm font-semibold text-zinc-800 md:text-base">
            You could help stop this. Build Life Coordination with us.
          </p>
          <Button
            asChild
            size="sm"
            className="h-9 shrink-0 rounded-full bg-primary px-6 text-xs font-bold text-white shadow-[0_8px_22px_-8px_rgba(48,40,138,0.55)] hover:bg-primary/90"
          >
            <Link to="/auth/register-extended" className="inline-flex items-center gap-1.5">
              Join Life Coordination Now
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LiveUrgencyStats;
