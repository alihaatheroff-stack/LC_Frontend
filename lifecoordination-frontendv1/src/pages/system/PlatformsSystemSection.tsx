import { ArrowUpRight } from "lucide-react";
import { LivePledgeActions } from "./LivePledgeActions";

type PlatformsSystemSectionProps = {
  onPledge?: () => void;
};

const PlatformsSystemSection = ({ onPledge }: PlatformsSystemSectionProps) => {
  return (
    <section className="bg-white py-6 md:py-8">
      <div className="container mx-auto px-4">
        <h2 className="text-center text-lg md:text-xl font-black uppercase tracking-[0.08em] text-zinc-900">
          Platforms
        </h2>

        <div className="mt-4 md:mt-5 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-center w-full">
          <div className="relative overflow-hidden rounded-2xl border border-zinc-200 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] bg-zinc-50 w-full aspect-[16/9]">
            <img
              src="/images/system.png"
              alt="System platform"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>

          <div className="text-left w-full">
            <h3 className="text-xl md:text-2xl lg:text-3xl font-black uppercase tracking-[0.06em] text-zinc-900">
              System
            </h3>
            <p className="mt-3 text-base md:text-lg leading-relaxed text-zinc-600 max-w-none">
              Stop wandering. Start growing. The System is your intelligent spiritual companion that
              guides you from where you are to where you&apos;re called to be. By understanding your
              unique background, current challenges, and goals, it creates a custom, step-by-step
              journey of learning, mentorship, and community. Begin your transformation now — your
              personalized path starts with a single click.
            </p>
            {/* Full navigation into the separate v1 SPA (proxied at /v1) */}
            <a
              href="/v1/"
              className="mt-4 inline-flex items-center gap-1.5 text-base md:text-lg font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Begin My Journey Now!
              <ArrowUpRight className="h-5 w-5" />
            </a>
          </div>
        </div>

        <LivePledgeActions onPledge={onPledge} />
      </div>
    </section>
  );
};

export default PlatformsSystemSection;
