import { useCallback, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import SoulPledgeSection from "@/components/registration/SoulPledgeSection";
import TithePledgeSection from "@/components/registration/TithePledgeSection";
import PledgeFormSection from "@/components/registration/PledgeFormSection";
import PledgeCardDetailsSection from "@/components/registration/PledgeCardDetailsSection";
import PledgeConfirmationSection from "@/components/registration/PledgeConfirmationSection";

type PledgePlatformsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue?: (selectedIds: string[]) => void;
};

const PledgePlatformsDialog = ({
  open,
  onOpenChange,
  onContinue,
}: PledgePlatformsDialogProps) => {
  const [selectedList, setSelectedList] = useState<string[]>([]);
  const handleSovereigntyChange = useCallback((ids: string[]) => {
    setSelectedList(ids);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl w-[96vw] max-h-[90vh] flex flex-col gap-0 p-0 overflow-hidden">
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-zinc-200 shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
            Investing in Jesus Initiative&apos;s
          </p>
          <DialogTitle className="font-display text-xl md:text-2xl">
            Pledge Commitment
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-600">
            Soul &amp; Tithe pledge above — then choose nested feature&apos;s and platforms to support.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {/*
            Left (Soul) sets row height.
            Right scrolls: Tithe aligns with Soul end; Card Details continues in the scroller beyond.
          */}
          <div className="grid grid-cols-1 md:grid-cols-2 md:items-stretch divide-y md:divide-y-0 md:divide-x divide-zinc-200 border-b border-zinc-200">
            <div className="p-4 md:p-5">
              <SoulPledgeSection sectionNumber="1st" />
            </div>
            <div className="relative p-4 md:p-5 min-h-[28rem] md:min-h-0">
              <div className="space-y-4 md:absolute md:inset-0 md:overflow-y-auto md:overscroll-contain md:p-5">
                <div className="rounded-lg border border-zinc-200 bg-white shadow-sm overflow-hidden">
                  <TithePledgeSection
                    sectionNumber="…"
                    onSovereigntyChange={handleSovereigntyChange}
                  />
                  <PledgeCardDetailsSection />
                </div>
              </div>
            </div>
          </div>

          {/* Pledge form — bottom center under both columns */}
          <div className="border-b border-zinc-200 bg-zinc-50/40">
            <PledgeFormSection />
            <PledgeConfirmationSection
              submitDisabled={selectedList.length === 0}
              onSubmit={() => {
                onContinue?.(selectedList);
                onOpenChange(false);
              }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PledgePlatformsDialog;
