import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ImageCarousel } from "@/components/ui/image-carousel";

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  Heart,
  Globe,
  Shield,
  Sparkles,
  MessageCircle,
  Calendar,
  Briefcase,
  DollarSign,
  Vote,
  Newspaper,
  Store,
  Brain,
  MapPin,
  Video,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  Compass,
  Church,
  Cloud,
  Search,
  Scale,
  HelpCircle,
  ArrowUpRight,
  ChevronLeft,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { MainLayout } from "@/components/layout/MainLayout";
import { LeftSidebarProvider } from "@/components/layout/LeftSidebarContext";
import { CommitmentLevels } from "@/components/CommitmentLevels";
import PlatformFeaturesIntroduction from "@/components/PlatformFeaturesIntroduction";
import PlatformsCarousel from "@/components/PlatformsCarousel";
import { StripeDonateModal } from "@/components/StripeDonateModal";
// import { PlatformFeaturesIntroduction } from "@/components/PlatformFeaturesIntroduction";

const Index = () => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [donateModalOpen, setDonateModalOpen] = useState(false);

  // CTA button handler - always goes to /auth
  const handleGetStarted = () => {
    navigate("/auth");
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const categoryScrollAmount = 140;
  const categoryItemWidth = 120 + 16; // item width + gap
  const upperCategoriesRef = useRef<HTMLDivElement>(null);
  const lowerCategoriesRef = useRef<HTMLDivElement>(null);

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

  // Slideshow images for center carousel
  const slideshowImages = [
    "/images/system.png",
    "/images/browse.png",
    "/images/camping.png",
    "/images/meeting.png",
    "/images/crowd.jpg",
    "/images/internet.png",
    "/images/media.png",
  ];

  // Square category images - from navigation categories
  const squareCategories = [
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

  const infiniteCategories = [
    ...squareCategories,
    ...squareCategories,
    ...squareCategories,
  ];

  const setupLoopScroll = (ref: React.RefObject<HTMLDivElement | null>) => {
    const el = ref.current;
    if (!el) return () => {};
    let adjusting = false;

    const onScroll = () => {
      if (adjusting) return;
      const { scrollLeft, scrollWidth, clientWidth } = el;
      // When user reaches the end, scroll back to start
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

  useEffect(() => {
    const cleanup1 = setupLoopScroll(upperCategoriesRef);
    const cleanup2 = setupLoopScroll(lowerCategoriesRef);
    return () => {
      cleanup1();
      cleanup2();
    };
  }, []);

  // Platforms data array
  const platforms = [
    {
      id: 1,
      title: "SYSTEM",
      image: "/images/system.png",
      alt: "System - Word cloud with SYSTEM highlighted",
      description:
        "Stop wandering. Start growing. The System is your intelligent spiritual companion that guides you from where you are to where you're called to be. By understanding your unique background, current challenges, and goals, it creates a custom, step-by-step journey of learning, mentorship, and community. Begin your transformation now your personalized path starts with a single click.",
      cta: "Begin My Journey Now!",
      path: "/v1/",
    },
    {
      id: 2,
      title: "OUTDOOR",
      image: "/images/camping.png",
      alt: "Outdoor Missions - Campfire gathering",
      description:
        "Take Back the Ground. Our Outdoor Missions are where online conviction becomes offline revival. We host spiritually charged camps, revival meetups, and service projects designed to build disciples and displace darkness giving no quarter to the enemy. Your coordinated faith deserves a battlefield. Step into yours.",
      cta: "View the Map of Events & Go",
      path: "/outdoors",
    },
    {
      id: 3,
      title: "DIRECTORY EVOLUTION",
      image: "/images/directory.jpg",
      alt: "Directory Evolution - Search interface",
      description:
        "The First Directory That Curates for the Kingdom. For too long, search has been a gateway to compromise. No more. This is the evolution of discovery a sovereign, clean, truth-rooted engine that indexes only what aligns with light. Find businesses, communities, scriptures, and services vetted for mission, not profit. Every result builds up; nothing tears down. This is how we reclaim the digital landscape, one search at a time.",
      cta: "Enter the Directory",
      path: "/platforms?category=directory-evolution",
    },
    {
      id: 4,
      title: "NEWS",
      image: "/images/news.jpg",
      alt: "LCNN - News platform",
      description:
        "LCNN, Good News, Actually. Tired of scrolling through crisis after crisis? We deliver curated, uplifting news from around the world focusing on faith, solutions, service, and hope. No outrage. No fear. Just stories that reflect light, truth, and the ongoing work of the Kingdom. Your morning read just got a renewal.",
      cta: "Get Your Positive Feed",
      path: "/platforms?category=news",
    },
    {
      id: 5,
      title: "APP STORE",
      image: "/images/app-store.jfif",
      alt: "App Store - Application icons",
      description:
        "Your Tools Should Serve Your Mission. The mainstream app store promotes distraction, compromise, and data exploitation. Our App Store is different a curated, clean, faith-first marketplace where every application aligns with Kingdom values. Discover productivity tools without privacy invasions, entertainment without immorality, and discipleship resources designed for growth. Reclaim your digital toolkit.",
      cta: "Explore the Curated Collection",
      path: "/platforms?category=app-store",
    },
    {
      id: 6,
      title: "TREASURY",
      image: "/images/treasury.png",
      alt: "Treasury - Bank vault with gold bars",
      description:
        "Governance, Clarity, Control. Complex networks require unified financial oversight. Our platform provides real-time visibility and secure management of all funds donations, platform revenue, operational budgets, and project funding. Track every dollar, streamline allocation, and maintain fiscal integrity as you scale.",
      cta: "Access Financial Dashboard",
      path: "/treasury",
    },
    {
      id: 7,
      title: "CAREER",
      image: "/images/career.png",
      alt: "Career Platform - Professional progression",
      description:
        "Where Career Meets Character. Move beyond the resume. Our Career Platform highlights who you are, not just what you've done. Employers here value integrity, drive, and cultural fit as much as experience. Whether you're seeking flexibility, leadership, or a role with deeper meaning find opportunities that respect the whole professional.",
      cta: "Build Your Purpose-Driven Profile",
      path: "/career",
    },
    {
      id: 8,
      title: "DATING",
      image: "/images/dating.png",
      alt: "Dating Platform - Couple connection",
      description:
        " Date With Your Values at the Center. If you believe relationships should reflect who you are and who you aspire to be you've found your community. We facilitate meaningful connections for individuals committed to integrity, faith, and purposeful partnership. No games. No compromise. Just authentic possibility.",
      cta: "Start Your Journey",
      path: "/platforms?category=dating",
    },
    {
      id: 9,
      title: "OFFICE",
      image: "/images/office.avif",
      alt: "Office - Business intelligence dashboards",
      description:
        " Your Work, Your Tools, Your Standards. Reclaim your workflow. Our complete Office environment offers secure document creation, cloud storage, encrypted communication, and shared calendaring all designed to protect your data, respect your values, and enhance collaboration for teams and organizations making a difference.",
      cta: "Start Working Securely",
      path: "/platforms?category=office",
    },
    {
      id: 10,
      title: "LEARN, TEACH",
      image: "/images/learn.png",
      alt: "E-Learning - Educational platform",
      description:
        " Your Classroom, Reimagined for Truth. From homeschool to higher learning, we provide the tools for faith-integrated education at every level. Access customizable curriculum, recorded and live teaching, interactive assignments, and parent/teacher resources all within a safe, ed-free environment that supports discipleship as much as academics.",
      cta: "Start Learning or Teaching",
      path: "/learn",
    },
    {
      id: 11,
      title: "VOTING",
      image: "/images/VOTING.png",
      alt: "Voting Platform - Ballot box",
      description:
        "Your Voice, Your Community, Your Standards. Take back the power of decision-making. Our Voting Platform offers end-to-end encryption, verifiable results, and tamper-proof auditing so every vote counts and every voice is heard. Built for ministries, organizations, and groups who value transparency, security, and self-governance.",
      cta: "Explore Secure Voting",
      path: "/platforms?category=civic-core",
    },
    {
      id: 12,
      title: "DATA-BANK",
      image: "/images/data-bank.png",
      alt: "Data-Bank - Network and AI visualization",
      description:
        "Your Intelligence, Amplified. Data is more than information it's insight, foresight, and the fuel for innovation. Our Data-Bank is the secure, centralized foundation for research, analytics, and AI-driven tools designed to serve your mission. From real-time collaboration to predictive strategy, we're building the infrastructure for a smarter, more purposeful future.",
      cta: "Explore Data & AI Capabilities",
      path: "/platforms?category=artificial-intelligence",
    },
    {
      id: 13,
      title: "CLOUD SERVICE",
      image: "/images/cloud.jpg",
      alt: "Cloud Service - Server room",
      description:
        " Secure Hosting and Storage, Built for Your Values. Your resources deserve a digital home that reflects what matters to you. Our Cloud Service delivers safe file storage, reliable hosting, and customizable organization so you can manage projects, share content, and grow your work on a platform you can trust.",
      cta: "Discover Tailored Cloud Tools",
      path: "/platforms?category=cloud",
    },
    {
      id: 14,
      title: "SECURITY",
      image: "/images/security.jpg",
      alt: "Security Architecture - Cloud technology",
      description:
        " Protected by Design. Aligned by Conviction. We don't just react to threats we architect against them. Our security model combines advanced encryption, identity-based access control, and proactive content curation to maintain a digital space that is both technically secure and morally consistent. This is safe technology, built on strong values.",
      cta: "Understand Our Security Architecture",
      path: "/platforms?category=security",
    },
    {
      id: 15,
      title: "ARTIFICIAL INTELLIGENCE",
      image: "/images/ai-fight.png",
      alt: "AI Stance - Transformers robots",
      description:
        " Life Coordination's Stance on Artificial Intelligence. Think of AI not as a tool, but as a suit of armor. In the wrong hands, it becomes a weapon of manipulation, data exploitation, and spiritual compromise a digital 'evil Ranger' piloted by those who seek dominance, not discipleship. But in our hands, AI is power harnessed for holy purpose. It becomes the mind of the faithful digital ranger: protecting privacy, guiding growth, curating truth, and operating under the direct authority of God-honoring values. We do not fear AI. We redeem its use. Here, artificial intelligence serves as an extension of divine intention a force for clarity, connection, and coordinated revival, giving zero foothold to the enemy. This is where technology wears the white helmet.",
      cta: "",
      path: "/platforms?category=artificial-intelligence",
    },
  ];

  return (
    <LeftSidebarProvider>
      <div className="min-h-screen bg-background">
        <Header />

        <MainLayout skipProvider>
        {/* Hero Section with Banners + Slideshow Layout */}
        <section className="bg-gradient-to-b from-slate-900 to-slate-800 pt-2 pb-24 relative">
          <div className="container mx-auto pt-2 px-4">
            {/* Main Banner Grid: Left Banners | Slideshow + Squares | Right Banners */}
            <div className="grid grid-cols-12 gap-3 mb-4">
              {/* Left Side Banners - Tall Rectangles */}
              <div className="col-span-2 hidden lg:flex flex-col gap-3">
                <div
                  className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden cursor-pointer group border border-primary/15 bg-slate-50 flex items-start justify-start hover:border-primary/30 hover:bg-white transition-all duration-300 p-4"
                  onClick={() => navigate("/pledge")}
                >
                  <span className="text-primary underline group-hover:scale-105 transition-transform duration-300">
                    Sponsor:
                  </span>
                </div>
                <div
                  className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden cursor-pointer group border border-primary/15 bg-slate-50 flex items-start justify-start hover:border-primary/30 hover:bg-white transition-all duration-300 p-4"
                  onClick={() => navigate("/pledge")}
                >
                  <span className="text-primary underline group-hover:scale-105 transition-transform duration-300">
                    Sponsor:
                  </span>
                </div>
              </div>

              {/* Center Content: Slideshow + Square Categories */}
              <div className="col-span-12 lg:col-span-8 flex flex-col gap-3">
                {/* Slideshow - Smooth Image Carousel */}
                <div className="relative flex-1 min-h-[412px] rounded-xl overflow-hidden">
                  <ImageCarousel
                    images={slideshowImages}
                    autoPlay={false}
                    showControls={true}
                    className="h-full"
                  />
                  <div className="absolute bottom-8 left-4 right-4 flex justify-between items-end pointer-events-none">
                    <div>
                      <h2 className="text-2xl font-bold text-white drop-shadow-lg">
                        Discover What 2.4 Billion Christians Could Accomplish
                        Together
                      </h2>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleGetStarted}
                      className="bg-primary hover:bg-primary/90 pointer-events-auto"
                    >
                      Get Started
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Side Banners - Tall Rectangles */}
              <div className="col-span-2 hidden lg:flex flex-col gap-3">
                <div
                  className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden cursor-pointer group border border-primary/15 bg-slate-50 flex items-start justify-start hover:border-primary/30 hover:bg-white transition-all duration-300 p-4"
                  onClick={() => navigate("/pledge")}
                >
                  <span className="text-primary underline group-hover:scale-105 transition-transform duration-300">
                    Sponsor:
                  </span>
                </div>
                <div
                  className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden cursor-pointer group border border-primary/15 bg-slate-50 flex items-start justify-start hover:border-primary/30 hover:bg-white transition-all duration-300 p-4"
                  onClick={() => navigate("/pledge")}
                >
                  <span className="text-primary underline group-hover:scale-105 transition-transform duration-300">
                    Sponsor:
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="py-10 absolute -bottom-[300px] left-0 right-0">
            {/* Upper Categories */}
            <div className="relative w-full">
              <div
                ref={upperCategoriesRef}
                className="flex gap-4 items-center overflow-x-auto scroll-smooth scrollbar-hide p-4 pl-14 pr-14"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {infiniteCategories.map((category, index) => (
                  <div
                    key={`upper-${index}`}
                    className="flex-shrink-0 cursor-pointer group"
                    onClick={() => navigate(category.path)}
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
                onClick={() => scrollCategories(upperCategoriesRef, "left")}
                className="absolute left-10 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 shadow-lg hover:bg-white hover:scale-110 transition-all text-foreground"
                aria-label="Scroll categories left"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => scrollCategories(upperCategoriesRef, "right")}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 shadow-lg hover:bg-white hover:scale-110 transition-all text-foreground"
                aria-label="Scroll categories right"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
            {/* Lower Categories */}
            <div className="relative w-full">
              <div
                ref={lowerCategoriesRef}
                className="flex gap-4 items-center overflow-x-auto scroll-smooth scrollbar-hide p-4 pl-14 pr-14"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {infiniteCategories.map((category, index) => (
                  <div
                    key={`lower-${index}`}
                    className="flex-shrink-0 cursor-pointer group"
                    onClick={() => navigate(category.path)}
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
                onClick={() => scrollCategories(lowerCategoriesRef, "left")}
                className="absolute left-10 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 shadow-lg hover:bg-white hover:scale-110 transition-all text-foreground"
                aria-label="Scroll categories left"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => scrollCategories(lowerCategoriesRef, "right")}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 shadow-lg hover:bg-white hover:scale-110 transition-all text-foreground"
                aria-label="Scroll categories right"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          </div>
        </section>

        {/* <PlatformFeaturesIntroduction /> */}
        <PlatformFeaturesIntroduction />

        <StripeDonateModal
          open={donateModalOpen}
          onOpenChange={setDonateModalOpen}
        />

        {/* Platforms Carousel Section */}
        {/* <section className="w-full">
          <PlatformsCarousel platforms={platformCategories} />
        </section> */}

        <section className="w-full container mx-auto px-4 py-8 md:py-12">
          <h2 className="text-2xl md:text-3xl text-center font-bold text-foreground py-6 md:py-12">
            PLATFORMS
          </h2>

          {/* Platforms Grid - Using map to render all platforms */}
          <div className="space-y-6">
            {platforms.map((platform, index) => {
              // Alternate layout: odd indices (0, 2, 4...) = image left, even indices (1, 3, 5...) = image right
              const isImageLeft = index % 2 === 0;

              return (
                <div
                  key={platform.id}
                  className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 items-center"
                >
                  {/* Image Column */}
                  <div
                    className={`w-full ${
                      isImageLeft ? "order-1 md:order-1" : "order-1 md:order-2"
                    }`}
                  >
                    <img
                      src={platform.image}
                      alt={platform.alt}
                      className="w-full h-[200px] sm:h-[250px] md:h-[350px] rounded-lg object-cover object-top"
                    />
                  </div>

                  {/* Text Column */}
                  <div
                    className={`flex flex-col justify-center space-y-4 md:space-y-6 ${
                      isImageLeft ? "order-2 md:order-2" : "order-2 md:order-1"
                    }`}
                  >
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">
                      {platform.title}
                    </h3>
                    <p className="text-foreground text-sm sm:text-base leading-relaxed">
                      {platform.description}
                    </p>
                    {platform.cta && (
                      <Button
                        onClick={() => {
                          // /v1 is a separate SPA (proxied); use full navigation
                          if (platform.path.startsWith("/v1")) {
                            window.location.href = platform.path;
                            return;
                          }
                          navigate(platform.path);
                        }}
                        variant="link"
                        className="text-[#30288a] hover:text-[#4938b8] font-semibold text-sm sm:text-base p-0 h-auto w-fit"
                      >
                        {platform.cta.replace(/[\[\]]/g, "")}
                        <ArrowUpRight className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        {/* CTA Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="bg-gradient-to-r from-primary to-primary/80 rounded-3xl p-12 text-center">
            <h2 className="text-4xl font-bold text-white mb-4">
              Ready to Begin Your Journey?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join millions of believers worldwide in building a stronger, more
              connected faith community.
            </p>
            <Button
              size="lg"
              variant="secondary"
              onClick={handleGetStarted}
              className="text-lg px-8"
            >
              Get Started Today
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 text-white py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
              <div>
                <h4 className="font-semibold mb-4">Platform</h4>
                <ul className="space-y-2 text-sm text-white/70">
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/about-us")}
                  >
                    About Us
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/founders-message")}
                  >
                    Founder's Message
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/board-of-directors")}
                  >
                    Board of Directors
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Community</h4>
                <ul className="space-y-2 text-sm text-white/70">
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/sphere")}
                  >
                    Sphere
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/groups")}
                  >
                    Groups
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/forums")}
                  >
                    Forums
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Resources</h4>
                <ul className="space-y-2 text-sm text-white/70">
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/bible")}
                  >
                    Bible
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/step-devotionals")}
                  >
                    Devotionals
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/learn")}
                  >
                    Learning
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Services</h4>
                <ul className="space-y-2 text-sm text-white/70">
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/treasury")}
                  >
                    Treasury
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/donations")}
                  >
                    Donations
                  </li>
                  <li
                    className="cursor-pointer hover:text-white"
                    onClick={() => navigate("/shop")}
                  >
                    Marketplace
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-t border-white/10 pt-8 text-center text-sm text-white/50">
              <p>&copy; 2026 Life Coordination. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </MainLayout>
      </div>
    </LeftSidebarProvider>
  );
};

export default Index;
