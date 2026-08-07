import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageCarousel } from "@/components/ui/image-carousel";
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
import PledgeCommitmentDialog from "./PledgeCommitmentDialog";
import FundingVisionSection from "./FundingVisionSection";
import CrisisUrgencySections from "./CrisisUrgencySections";
import V1WelcomeClosing from "./V1WelcomeClosing";

/**
 * / — shared landing for registered and non-registered users.
 * First-version Life Coordination carousel hero + current landing body.
 */

const STATS = [
  { value: "1", label: "Soul pledgers" },
  { value: "1", label: "Volunteers" },
  { value: "1", label: "Board of Director" },
  { value: "1", label: "Tithers / donations" },
  { value: "→", label: "See more", href: "#" },
];

const SLIDESHOW_IMAGES = [
  "/images/system.png",
  "/images/browse.png",
  "/images/camping.png",
  "/images/crowd.jpg",
  "/images/internet.png",
  "/images/media.png",
];

const SQUARE_CATEGORIES = [
  { name: "Sphere", path: "/sphere", image: "/images/church-community.jpg" },
  { name: "Faith", path: "/bible", image: "/images/faith-centered.jpg" },
  { name: "Outdoors", path: "/out-doors", image: "/images/nature-path.jpg" },
  { name: "Learning", path: "/learn", image: "/images/learn.png" },
  { name: "Career", path: "/career", image: "/images/community-driven.jpg" },
  { name: "Worship", path: "/videos", image: "/images/worship-space.jpg" },
  { name: "System", path: "/system", image: "/images/bible-study.jpg" },
  {
    name: "Communications",
    path: "/communications",
    image: "/images/connect.jpg",
  },
  { name: "Treasury", path: "/treasury", image: "/images/unity-sunrise.jpg" },
  { name: "Soulmate", path: "/soulmate", image: "/images/unity-embrace.jpg" },
  { name: "Voting", path: "/voting", image: "/images/unity-circle.jpg" },
  { name: "Office", path: "/drive", image: "/images/peaceful-landscape.jpg" },
  { name: "News", path: "/news", image: "/images/faith-centered.jpg" },
  { name: "Shop", path: "/shop", image: "/images/holistic-wellness.jpg" },
  {
    name: "AI Evolution",
    path: "/ai-evolution",
    image: "/images/personalized-growth.jpg",
  },
];

const INFINITE_CATEGORIES = [
  ...SQUARE_CATEGORIES,
  ...SQUARE_CATEGORIES,
  ...SQUARE_CATEGORIES,
];

const setupLoopScroll = (ref: React.RefObject<HTMLDivElement | null>) => {
  const el = ref.current;
  if (!el) return () => {};
  let adjusting = false;

  const onScroll = () => {
    if (adjusting) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    if (scrollLeft >= scrollWidth - clientWidth - 1) {
      adjusting = true;
      el.scrollLeft = 0;
      requestAnimationFrame(() => {
        adjusting = false;
      });
    }
  };
  el.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    el.removeEventListener("scroll", onScroll);
  };
};

const CategoryScroller = ({
  scrollRef,
  onNavigate,
  onScroll,
}: {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onNavigate: (path: string) => void;
  onScroll: (direction: "left" | "right") => void;
}) => (
  <div className="relative w-full">
    <div
      ref={scrollRef}
      className="flex gap-4 items-center overflow-x-auto scroll-smooth scrollbar-hide p-4 pl-14 pr-14"
      style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
    >
      {INFINITE_CATEGORIES.map((category, index) => (
        <div
          key={`${category.name}-${index}`}
          className="flex-shrink-0 cursor-pointer group"
          onClick={() => onNavigate(category.path)}
        >
          <div className="relative h-[120px] w-[120px] rounded-full overflow-hidden mb-1">
            <img
              src={category.image}
              alt={category.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
          </div>
          <p className="text-center text-black text-xs font-medium truncate">
            {category.name}
          </p>
        </div>
      ))}
    </div>
    <button
      type="button"
      onClick={() => onScroll("left")}
      className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 shadow-lg hover:bg-white hover:scale-110 transition-all text-foreground"
      aria-label="Scroll categories left"
    >
      <ChevronLeft className="h-6 w-6" />
    </button>
    <button
      type="button"
      onClick={() => onScroll("right")}
      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 shadow-lg hover:bg-white hover:scale-110 transition-all text-foreground"
      aria-label="Scroll categories right"
    >
      <ChevronRight className="h-6 w-6" />
    </button>
  </div>
);

const SponsorSlot = ({ onClick }: { onClick: () => void }) => (
  <div
    className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden cursor-pointer group border border-primary/15 bg-slate-50 flex items-start justify-start hover:border-primary/30 hover:bg-white transition-all duration-300 p-4"
    onClick={onClick}
  >
    <span className="text-primary underline group-hover:scale-105 transition-transform duration-300">
      Sponsor:
    </span>
  </div>
);

const V1Welcome = () => {
  const navigate = useNavigate();
  const [donateOpen, setDonateOpen] = useState(false);
  const [pledgeSelectOpen, setPledgeSelectOpen] = useState(false);
  const upperCategoriesRef = useRef<HTMLDivElement>(null);
  const lowerCategoriesRef = useRef<HTMLDivElement>(null);
  const categoryScrollAmount = 140;

  const handleGetStarted = () => {
    navigate("/auth");
  };

  const scrollCategories = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: "left" | "right"
  ) => {
    const el = ref.current;
    if (!el) return;
    const delta =
      direction === "left" ? -categoryScrollAmount : categoryScrollAmount;
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  useEffect(() => {
    const cleanup1 = setupLoopScroll(upperCategoriesRef);
    const cleanup2 = setupLoopScroll(lowerCategoriesRef);
    return () => {
      cleanup1();
      cleanup2();
    };
  }, []);

  return (
    <>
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
            {/* Hero — first-version Life Coordination carousel */}
            <section className="bg-gradient-to-b from-slate-900 to-slate-800 pt-2 pb-6 relative">
              <div className="container mx-auto pt-2 px-4">
                <div className="grid grid-cols-12 gap-3 mb-4">
                  <div className="col-span-2 hidden lg:flex flex-col gap-3">
                    <SponsorSlot onClick={() => setPledgeSelectOpen(true)} />
                    <SponsorSlot onClick={() => setPledgeSelectOpen(true)} />
                  </div>

                  <div className="col-span-12 lg:col-span-8 flex flex-col gap-3">
                    <div className="relative h-[280px] sm:h-[360px] md:h-[412px] rounded-xl overflow-hidden">
                      <ImageCarousel
                        images={SLIDESHOW_IMAGES}
                        autoPlay={false}
                        showControls={true}
                        className="h-full w-full"
                      />
                      <div className="absolute bottom-8 left-4 right-4 flex justify-between items-end pointer-events-none gap-4">
                        <div>
                          <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                            Discover What 2.4 Billion Christians Could Accomplish
                            Together
                          </h2>
                        </div>
                        <Button
                          size="sm"
                          onClick={handleGetStarted}
                          className="bg-primary hover:bg-primary/90 pointer-events-auto shrink-0"
                        >
                          Get Started
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="col-span-2 hidden lg:flex flex-col gap-3">
                    <SponsorSlot onClick={() => setPledgeSelectOpen(true)} />
                    <SponsorSlot onClick={() => setPledgeSelectOpen(true)} />
                  </div>
                </div>
              </div>

              <div className="py-6 bg-background">
                <CategoryScroller
                  scrollRef={upperCategoriesRef}
                  onNavigate={navigate}
                  onScroll={(dir) => scrollCategories(upperCategoriesRef, dir)}
                />
                <CategoryScroller
                  scrollRef={lowerCategoriesRef}
                  onNavigate={navigate}
                  onScroll={(dir) => scrollCategories(lowerCategoriesRef, dir)}
                />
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
