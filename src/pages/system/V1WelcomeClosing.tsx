import { Link } from "react-router-dom";
import { Coins } from "lucide-react";
import { Button } from "@/components/ui/button";

const FOOTER_COLS = [
  {
    title: "Platform",
    links: [
      { label: "About Us", to: "/about-us" },
      { label: "Founder's Message", to: "/founders-message" },
      { label: "Board of Directors", to: "/board-of-directors" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Sphere", to: "/sphere" },
      { label: "Groups", to: "/groups" },
      { label: "Forums", to: "/forums" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Bible", to: "/bible" },
      { label: "Devotionals", to: "/step-devotionals" },
      { label: "Learning", to: "/learn" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Treasury", to: "/treasury" },
      { label: "Donations", to: "/donations" },
      { label: "Marketplace", to: "/shop" },
    ],
  },
] as const;

type Props = {
  onPledge?: () => void;
};

const V1WelcomeClosing = ({ onPledge }: Props) => {
  return (
    <>
      {/* CTA */}
      <section className="bg-white">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-primary px-6 py-12 text-center shadow-[0_20px_50px_-28px_rgba(15,23,42,0.55)] md:px-12 md:py-14">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
              Ready to Begin Your Journey?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/80 md:text-lg">
              Join millions of believers worldwide in building a stronger, more connected faith
              community.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
              <Button
                asChild
                size="lg"
                className="h-11 rounded-full bg-primary px-8 text-sm font-bold text-white hover:bg-primary/80"
              >
                <Link to="/auth/register-extended">Get Started Today</Link>
              </Button>
              {onPledge ? (
                <Button
                  type="button"
                  size="lg"
                  onClick={onPledge}
                  className="h-11 rounded-full border-2 border-white/30 bg-white/10 px-8 text-sm font-bold text-white hover:bg-white/20"
                >
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-zinc-950">
                      <Coins className="h-3.5 w-3.5" />
                    </span>
                    PLEDGE:
                  </span>
                </Button>
              ) : (
                <Button
                  asChild
                  size="lg"
                  className="h-11 rounded-full border-2 border-white/30 bg-white/10 px-8 text-sm font-bold text-white hover:bg-white/20"
                >
                  <Link to="/pledge" className="inline-flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-zinc-950">
                      <Coins className="h-3.5 w-3.5" />
                    </span>
                    PLEDGE:
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8 grid grid-cols-2 gap-8 md:grid-cols-4">
            {FOOTER_COLS.map((col) => (
              <div key={col.title}>
                <h4 className="mb-4 font-semibold text-white">{col.title}</h4>
                <ul className="space-y-2 text-sm text-white/70">
                  {col.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="hover:text-white transition-colors">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-sm text-white/50">
            <p>&copy; 2026 Life Coordination. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default V1WelcomeClosing;
