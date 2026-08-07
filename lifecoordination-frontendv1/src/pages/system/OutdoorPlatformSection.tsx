import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { LivePledgeActions } from "./LivePledgeActions";

type OutdoorPlatformSectionProps = {
  onPledge?: () => void;
};

const OutdoorPlatformSection = ({ onPledge }: OutdoorPlatformSectionProps) => {
  return (
    <section className="bg-white py-6 md:py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-center w-full">
          <div className="text-left w-full order-2 md:order-1">
            <h3 className="text-xl md:text-2xl lg:text-3xl font-black uppercase tracking-[0.06em] text-zinc-900">
              Outdoor
            </h3>
            <p className="mt-3 text-base md:text-lg leading-relaxed text-zinc-600 max-w-none">
              Take Back the Ground. Our Outdoor Missions are where online conviction becomes offline
              revival. We host spiritually charged camps, revival meetups, and service projects
              designed to build disciples and displace darkness — giving no quarter to the enemy.
              Your coordinated faith deserves a battlefield. Step into yours.
            </p>
            <Link
              to="/outdoors"
              className="mt-4 inline-flex items-center gap-1.5 text-base md:text-lg font-semibold text-zinc-900 hover:text-primary transition-colors"
            >
              View the Map of Events &amp; Go
              <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-zinc-200 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] bg-zinc-50 w-full aspect-[16/9] order-1 md:order-2">
            <img
              src="/images/camping.png"
              alt="Outdoor missions around the campfire"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </div>
        </div>

        <LivePledgeActions onPledge={onPledge} liveTo="/outdoors" />
      </div>
    </section>
  );
};

export default OutdoorPlatformSection;
