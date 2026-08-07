import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import SoulPledgeSection from "@/components/registration/SoulPledgeSection";
import TithePledgeSection from "@/components/registration/TithePledgeSection";
import PledgeFormSection from "@/components/registration/PledgeFormSection";
import PledgeCardDetailsSection from "@/components/registration/PledgeCardDetailsSection";

const LS_KEY = "v1welcome_ai_pledge_popup_v1";

type Props = {
  children: ReactNode;
};

/**
 * Wraps the AI platform section. When it scrolls into view, opens a
 * two-column pledge popup: Soul (left) + Tithe (right). Once per browser.
 */
const AiSectionPledgePopup = ({ children }: Props) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(LS_KEY)) return;

    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || triggeredRef.current) return;
        triggeredRef.current = true;
        setOpen(true);
        localStorage.setItem(LS_KEY, "1");
        observer.disconnect();
      },
      { threshold: 0.25, rootMargin: "0px 0px -12% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) localStorage.setItem(LS_KEY, "1");
  };

  return (
    <div ref={sectionRef}>
      {children}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-6xl w-[96vw] max-h-[90vh] overflow-hidden p-0 gap-0">
          <DialogHeader className="px-5 pt-5 pb-3 border-b border-zinc-200 shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              Investing in Jesus Initiative&apos;s
            </p>
            <DialogTitle className="font-display text-xl md:text-2xl text-zinc-900">
              Pledge Commitment
            </DialogTitle>
            <DialogDescription className="text-zinc-600 text-sm">
              Soul Pledge on the left — Tithe Pledge on the right.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[calc(90vh-6.5rem)] overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 md:items-stretch divide-y md:divide-y-0 md:divide-x divide-zinc-200 border-b border-zinc-200">
              <div className="p-4 md:p-5">
                <SoulPledgeSection sectionNumber="1st" />
              </div>
              <div className="relative p-4 md:p-5 min-h-[28rem] md:min-h-0">
                <div className="space-y-4 md:absolute md:inset-0 md:overflow-y-auto md:overscroll-contain md:p-5">
                  <TithePledgeSection sectionNumber="…" />
                  <PledgeCardDetailsSection />
                </div>
              </div>
            </div>
            <div className="bg-zinc-50/40">
              <PledgeFormSection />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AiSectionPledgePopup;
