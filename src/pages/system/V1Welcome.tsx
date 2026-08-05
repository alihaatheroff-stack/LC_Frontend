import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { navigationCategories } from "@/config/routes";
import PledgeCommitmentDialog from "./PledgeCommitmentDialog";
import { DonationCheckoutDialog } from "@/components/DonationCheckoutDialog";
import { Header } from "@/components/layout/Header";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeftSidebarProvider } from "@/components/layout/LeftSidebarContext";
import LiveUrgencyStats from "./LiveUrgencyStats";
import FeaturesPlatformsGrid from "./FeaturesPlatformsGrid";
import PlatformsSystemSection from "./PlatformsSystemSection";
import OutdoorPlatformSection from "./OutdoorPlatformSection";
import {
  DirectoryEvolutionSection,
  SpherePlatformSection,
  DatingPlatformSection,
  StreamPlatformSection,
  NewsPlatformSection,
  AppStorePlatformSection,
  TreasuryPlatformSection,
  CareerPlatformSection,
  OfficePlatformSection,
  LearnTeachPlatformSection,
  VotingPlatformSection,
  DataBankPlatformSection,
  CloudServicePlatformSection,
  SecurityPlatformSection,
  ArtificialIntelligencePlatformSection,
} from "./DirectoryNewsSections";
import PledgePlatformsDialog from "./PledgePlatformsDialog";
import FundingVisionSection from "./FundingVisionSection";
import CrisisUrgencySections from "./CrisisUrgencySections";
import V1WelcomeClosing from "./V1WelcomeClosing";

const pageStyles = `
@keyframes pulseGlow {
  0%, 100% { box-shadow: 0 0 18px rgba(48, 40, 138, 0.28), 0 0 48px rgba(48, 40, 138, 0.12); }
  50% { box-shadow: 0 0 28px rgba(48, 40, 138, 0.45), 0 0 72px rgba(48, 40, 138, 0.2); }
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes fillGrow {
  from { width: 0%; }
  to { width: var(--fill-target, 12%); }
}
@keyframes tickFlip {
  0% { transform: translateY(-40%); opacity: 0; }
  60% { transform: translateY(6%); opacity: 1; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes heroRise {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes softDrift {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(2%, -1.5%, 0) scale(1.04); }
}
@keyframes countPulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}
@keyframes softLight {
  0%, 100% { opacity: 0.7; box-shadow: 0 0 4px 1px rgba(52,211,153,0.55); }
  50% { opacity: 1; box-shadow: 0 0 8px 2px rgba(52,211,153,0.95), 0 0 14px 3px rgba(16,185,129,0.6); }
}
`;

/**
 * /v1welcome — shared landing for registered and non-registered users.
 * Features funnel + pledge / raise thermometers + urgency CTA.
 */

const ALL_FEATURES = navigationCategories.flatMap((cat) => {
  const own = cat.directLink
    ? [{ title: cat.title, path: cat.directLink, icon: cat.icon, category: cat.title }]
    : [];
  const children = (cat.items ?? []).map((i) => ({
    title: i.title,
    path: i.path,
    icon: i.icon ?? cat.icon,
    category: cat.title,
  }));
  return [...own, ...children];
}).filter((f, i, arr) => arr.findIndex((x) => x.path === f.path) === i);

void ALL_FEATURES;

const STATS = [
  { value: "1", label: "Soul pledgers" },
  { value: "1", label: "Volunteers" },
  { value: "1", label: "Board of Director" },
  { value: "1", label: "Tithers / donations" },
  { value: "→", label: "See more", href: "#" },
];

type GoalProgressBarProps = {
  leftLabel: string;
  leftValue: string;
  rightLabel: string;
  rightValue: string;
  percent: number;
  centerLabel?: string;
  centerValue?: string;
  tone?: "pledge" | "raised";
  showDates?: boolean;
  underlineLeftValue?: boolean;
  underlineCenterLabel?: boolean;
  leftValueHref?: string;
};

const GoalProgressBar = ({
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
  percent,
  centerLabel,
  centerValue,
  tone = "raised",
  showDates = true,
  underlineLeftValue = false,
  underlineCenterLabel = false,
  leftValueHref,
}: GoalProgressBarProps) => {
  const fillPct = Math.min(100, Math.max(percent, percent > 0 ? 1.5 : 0));
  const markerPct = Math.min(100, Math.max(percent, percent > 0 ? 1.5 : 0));
  const fillGradient =
    tone === "pledge"
      ? "from-indigo-400 via-primary to-indigo-800"
      : "from-indigo-300 via-primary to-indigo-900";

  const valueClassName =
    "text-base md:text-xl font-black tracking-tight tabular-nums leading-none mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]";
  const leftValueClassName = `${valueClassName} text-white${
    underlineLeftValue ? " underline underline-offset-4 decoration-2" : ""
  }${leftValueHref ? " hover:text-indigo-200 transition-colors cursor-pointer" : ""}`;
  const sideValueClassName = `${valueClassName} text-indigo-200`;

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 mb-1">
        <div className="text-left min-w-0">
          <div className="text-[8px] uppercase tracking-[0.18em] text-white font-bold leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {leftLabel}
          </div>
          {leftValueHref ? (
            <Link to={leftValueHref} className={leftValueClassName}>
              {leftValue}
            </Link>
          ) : (
            <div className={leftValueClassName}>{leftValue}</div>
          )}
        </div>
        {centerLabel && centerValue ? (
          <div className="text-center hidden sm:flex shrink-0 self-stretch flex-col justify-between">
            <div
              className={`text-[8px] uppercase tracking-[0.18em] text-white/90 font-bold leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]${
                underlineCenterLabel ? " underline underline-offset-2 decoration-2" : ""
              }`}
            >
              {centerLabel}
            </div>
            <div className={sideValueClassName}>{centerValue}</div>
          </div>
        ) : null}
        <div className="text-right min-w-0">
          <div className="text-[8px] uppercase tracking-[0.18em] text-white font-bold leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {rightLabel}
          </div>
          <div className={sideValueClassName}>{rightValue}</div>
        </div>
      </div>

      <div className="relative h-4 md:h-[18px] w-full rounded-full border-2 border-white bg-black/70 shadow-[0_2px_12px_rgba(0,0,0,0.55)] overflow-visible">
        <div
          className={`absolute -left-1 top-1/2 -translate-y-1/2 h-5 w-5 md:h-6 md:w-6 rounded-full border-2 border-white bg-gradient-to-br ${fillGradient} shadow-[0_0_14px_rgba(48,40,138,0.7)] z-10`}
        />
        {fillPct > 0 ? (
          <div
            className={`absolute top-0.5 bottom-0.5 left-4 md:left-5 rounded-full bg-gradient-to-r ${fillGradient} shadow-[0_0_10px_rgba(48,40,138,0.55)] overflow-hidden`}
            style={{
              width: `calc(${fillPct}% - 0.85rem)`,
              animation: "fillGrow 1.6s cubic-bezier(.2,.8,.2,1) both",
              ["--fill-target" as string]: `calc(${fillPct}% - 0.85rem)`,
            }}
          >
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)",
                backgroundSize: "200% 100%",
                animation: "shimmer 2.4s linear infinite",
              }}
            />
          </div>
        ) : null}
        {markerPct > 0 ? (
          <div
            className="absolute -top-1 h-5 w-[3px] rounded-full bg-primary shadow-[0_0_8px_rgba(129,140,248,0.9)] z-10"
            style={{ left: `${markerPct}%` }}
          >
            <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-1.5 py-0.5 text-[7px] font-extrabold tracking-wide text-white shadow-lg ring-1 ring-white/40">
              You are here
            </div>
          </div>
        ) : null}
        {[0, 25, 50, 75, 100].map((pct) => (
          <div key={pct} className="absolute top-full mt-0.5" style={{ left: `${pct}%` }}>
            <div className="h-1 w-px bg-white/80 mx-auto" />
            <div className="text-[8px] text-white font-semibold -translate-x-1/2 relative leading-none mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              {pct}%
            </div>
          </div>
        ))}
      </div>

      {showDates ? (
        <div className="mt-3 flex items-center justify-between text-[10px] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          <span className="inline-flex items-center gap-1.5 text-white font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-primary ring-1 ring-white/50" />
            Launched <span className="font-bold">07-24-2026</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-white font-medium">
            Due <span className="font-bold text-indigo-200">06-15-2027</span>
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse ring-1 ring-white/50" />
          </span>
        </div>
      ) : (
        <div className="h-3" aria-hidden />
      )}
    </div>
  );
};

const CountdownBar = () => {
  const dueDate = new Date("2027-06-15T23:59:59");
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = Math.max(0, dueDate.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const units = [
    { value: days, label: "Days" },
    { value: hours, label: "Hours" },
    { value: minutes, label: "Minutes" },
    { value: seconds, label: "Seconds" },
  ];

  return (
    <div className="mt-1 w-full max-w-lg mx-auto">
      <div className="flex items-center justify-center gap-1.5 mb-1">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 animate-ping" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
        </span>
        <span className="text-[9px] uppercase tracking-[0.16em] font-extrabold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
          Deadline approaching — every second counts
        </span>
      </div>
      <div
        className="relative rounded-xl border-2 border-white/90 bg-black/75 backdrop-blur-sm px-2 py-1.5 grid grid-cols-4 gap-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
        style={{ animation: "pulseGlow 2.6s ease-in-out infinite" }}
      >
        {units.map((u, i) => (
          <div key={u.label} className="relative text-center">
            <div className="font-mono text-lg md:text-2xl font-black tabular-nums text-white leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
              {String(u.value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[8px] uppercase tracking-[0.14em] font-bold text-indigo-200 leading-none">
              {u.label}
            </div>
            {i < units.length - 1 && (
              <span className="hidden md:block absolute -right-1 top-0 text-base font-black text-white/50 select-none">
                :
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[11px] font-semibold drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)] leading-tight">
        <span className="text-white">Be part of the Civilization — </span>
        <span className="text-indigo-200">donate before the clock hits zero.</span>
      </p>
    </div>
  );
};

const V1Welcome = () => {
  const [donateOpen, setDonateOpen] = useState(false);
  const [pledgeSelectOpen, setPledgeSelectOpen] = useState(false);
  return (
    <>
      <style>{pageStyles}</style>
      <DonationCheckoutDialog open={donateOpen} onOpenChange={setDonateOpen} />
      <PledgePlatformsDialog
        open={pledgeSelectOpen}
        onOpenChange={setPledgeSelectOpen}
        onContinue={() => setDonateOpen(true)}
      />
      <LeftSidebarProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Header />

          <MainLayout skipProvider>
            {/* HERO — tight above-the-fold stack */}
            <section className="relative min-h-[calc(100svh-10rem)] overflow-hidden flex flex-col pt-10">
              <div aria-hidden className="absolute inset-0">
                <img
                  src="/v1welcome-hero-bg.png"
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/25 to-black/50" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_50%,transparent_25%,rgba(0,0,0,0.4)_100%)]" />
              </div>

              <div className="relative flex-1 flex flex-col justify-center container mx-auto px-3 py-3 text-center">
                <div className="mx-auto w-full max-w-3xl rounded-2xl border border-white/30 bg-gradient-to-b from-white/20 via-white/[0.10] to-black/40 px-3 py-3 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_20px_50px_-20px_rgba(0,0,0,0.7)] md:px-6 md:py-4 space-y-1.5 md:space-y-2">
                  <div style={{ animation: "heroRise 0.6s cubic-bezier(.2,.8,.2,1) both" }}>
                    <h1 className="font-display text-[clamp(1.5rem,4.2vw,2.4rem)] font-black leading-none tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.95)]">
                      2.4B+ For Jesus
                    </h1>
                    <p className="mt-1 font-display text-xs md:text-base text-white italic drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] leading-tight">
                      All Church Demographics
                    </p>
                    <p className="mt-1 text-[9px] md:text-[11px] text-indigo-200 tracking-[0.16em] uppercase font-extrabold drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] leading-tight">
                      84+ alternative features and platforms
                    </p>
                  </div>

                  <div
                    className="w-full max-w-xl mx-auto space-y-2"
                    style={{ animation: "heroRise 0.65s cubic-bezier(.2,.8,.2,1) 0.08s both" }}
                  >
                    <GoalProgressBar
                      leftLabel="Pledger's"
                      leftValue="1 / 2.4B"
                      rightLabel="Goal"
                      rightValue="2.4B+"
                      percent={(1 / 2_400_000_000) * 100}
                      centerLabel="Soul Pledge"
                      centerValue="0%"
                      tone="pledge"
                      showDates={false}
                      underlineLeftValue
                      underlineCenterLabel
                      leftValueHref="/pledger"
                    />
                    <GoalProgressBar
                      leftLabel="Raised"
                      leftValue="$0.00"
                      rightLabel="Goal"
                      rightValue="$1M"
                      percent={0}
                      centerLabel="Tithe Pledge"
                      centerValue="0%"
                      tone="raised"
                      underlineCenterLabel
                    />
                  </div>

                  <div
                    className="flex items-center justify-center gap-2.5"
                    style={{ animation: "heroRise 0.65s cubic-bezier(.2,.8,.2,1) 0.1s both" }}
                  >
                    <Button
                      size="sm"
                      onClick={() => setDonateOpen(true)}
                      className="h-9 bg-primary hover:bg-primary/90 text-white text-xs font-bold px-5 shadow-[0_8px_22px_rgba(0,0,0,0.45)] ring-1 ring-white/30"
                    >
                      Donate with card
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      className="h-9 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold px-5 shadow-[0_8px_22px_rgba(0,0,0,0.45)] ring-1 ring-white/30"
                    >
                      <a
                        href="https://www.paypal.com/donate/?hosted_button_id=SZ74UJHNGVBN4"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Donate with PayPal
                      </a>
                    </Button>
                  </div>

                  <div style={{ animation: "heroRise 0.65s cubic-bezier(.2,.8,.2,1) 0.12s both" }}>
                    <CountdownBar />
                  </div>

                  <div
                    className="flex flex-nowrap max-w-2xl mx-auto gap-1.5 md:gap-2"
                    style={{ animation: "heroRise 0.65s cubic-bezier(.2,.8,.2,1) 0.14s both" }}
                  >
                    {STATS.map((s) => (
                      <div
                        key={s.label}
                        className="relative flex-1 min-w-0 rounded-xl border border-white/35 bg-white/[0.07] px-1.5 py-2 md:px-2 md:py-2.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_14px_rgba(0,0,0,0.25)] backdrop-blur-sm transition-colors duration-200 hover:border-white/55 hover:bg-white/[0.12]"
                      >
                        <span
                          className="pointer-events-none absolute left-1.5 top-1.5 z-10 inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 ring-1 ring-emerald-200/60"
                          style={{ animation: "softLight 2.8s ease-in-out infinite" }}
                        />
                        <div className="text-lg md:text-xl font-black text-white whitespace-nowrap tabular-nums leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] underline underline-offset-4 decoration-2">
                          {s.value}
                        </div>
                        <div className="mt-1.5 text-[7px] md:text-[9px] uppercase tracking-[0.08em] text-indigo-100/90 font-semibold whitespace-nowrap leading-tight drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]">
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <LiveUrgencyStats />
            <FeaturesPlatformsGrid />
            <PlatformsSystemSection onPledge={() => setPledgeSelectOpen(true)} />
            <OutdoorPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <DirectoryEvolutionSection onPledge={() => setPledgeSelectOpen(true)} />
            <SpherePlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <DatingPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <StreamPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <NewsPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <AppStorePlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <TreasuryPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <CareerPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <OfficePlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <LearnTeachPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <VotingPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <DataBankPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <CloudServicePlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <SecurityPlatformSection onPledge={() => setPledgeSelectOpen(true)} />
            <ArtificialIntelligencePlatformSection onPledge={() => setPledgeSelectOpen(true)} />

            <FundingVisionSection />

            <section className="relative isolate overflow-hidden bg-white py-10 md:py-12 border-b border-zinc-200/80">
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(48,40,138,0.07),transparent_55%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_40%_at_50%_100%,rgba(15,23,42,0.03),transparent_50%)]" />
              </div>
              <div className="relative container mx-auto px-4">
                <PledgeCommitmentDialog onPledge={() => setPledgeSelectOpen(true)} />
                <div className="mt-7 md:mt-8 w-full overflow-hidden rounded-2xl border-2 border-zinc-400 bg-gradient-to-b from-white to-primary/5/60 shadow-[0_12px_36px_-20px_rgba(15,23,42,0.35)]">
                  <div className="flex flex-nowrap divide-x-2 divide-zinc-400">
                    {STATS.map((s) => (
                      <div
                        key={s.label}
                        className={`group flex-1 min-w-0 px-3 py-5 text-left transition-colors duration-200 hover:bg-primary/5${
                          s.href ? " bg-primary/[0.04]" : ""
                        }`}
                      >
                        <div className="font-display text-2xl md:text-3xl font-black text-primary whitespace-nowrap tabular-nums leading-none tracking-tight transition-transform duration-200 group-hover:scale-105 underline underline-offset-4 decoration-2">
                          {s.value}
                        </div>
                        <div className="mt-2 text-[8px] md:text-[10px] uppercase tracking-[0.12em] text-zinc-600 font-semibold whitespace-nowrap leading-none">
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <CrisisUrgencySections />
            <V1WelcomeClosing onPledge={() => setPledgeSelectOpen(true)} />
          </MainLayout>
        </div>
      </LeftSidebarProvider>
    </>
  );
};

export default V1Welcome;
