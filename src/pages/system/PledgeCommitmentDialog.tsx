import { useCallback, useEffect, useMemo, useState } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SoulPledgeSection from "@/components/registration/SoulPledgeSection";
import TithePledgeSection from "@/components/registration/TithePledgeSection";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

const LS_KEY = "v1welcome_pledge_seen_v1";
const PRESETS = [10, 25, 50, 100, 250, 500];

type PledgeCommitmentDialogProps = {
  onPledge?: () => void;
};

const PledgeCommitmentDialog = ({ onPledge }: PledgeCommitmentDialogProps) => {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState<number>(50);
  const [signature, setSignature] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!localStorage.getItem(LS_KEY)) {
      const t = setTimeout(() => {
        if (onPledge) onPledge();
        else setOpen(true);
        localStorage.setItem(LS_KEY, "1");
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [onPledge]);

  const handleClose = (next: boolean) => {
    setOpen(next);
    if (!next) localStorage.setItem(LS_KEY, "1");
  };

  const openPledge = () => {
    if (onPledge) {
      onPledge();
      localStorage.setItem(LS_KEY, "1");
      return;
    }
    setOpen(true);
  };

  const fetchClientSecret = useCallback(async (): Promise<string> => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.functions.invoke("create-donation-checkout", {
      body: {
        amountInCents: Math.max(1, Math.floor(amount)) * 100,
        environment: getStripeEnvironment(),
        returnUrl: `${window.location.origin}/v1welcome?donation=success&session_id={CHECKOUT_SESSION_ID}`,
        ...(user?.email && { customerEmail: user.email }),
        ...(user?.id && { userId: user.id, signature }),
      },
    });
    if (error || !data?.clientSecret) {
      throw new Error(error?.message || data?.error || "Failed to start checkout");
    }
    return data.clientSecret;
  }, [amount, signature]);

  // Remount embedded checkout when amount changes (clientSecret is bound at mount)
  const checkoutKey = useMemo(() => `chk-${amount}`, [amount]);
  const stripePromise = useMemo(() => getStripe(), []);

  return (
    <>
      <div className="text-left">
        <div className="flex w-full max-w-2xl flex-col items-start gap-3.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">
            Investing in Jesus Initiative&apos;s
          </p>
          <h3 className="font-display text-3xl font-bold tracking-tight text-zinc-900 md:text-4xl">
            Pledge Commitment
          </h3>
          <p className="max-w-lg text-sm leading-relaxed text-zinc-600 md:text-base">
            Take your Soul Pledge and Tithe Pledge — stand with the movement before you read what a
            world without it looks like.
          </p>
          <Button
            size="lg"
            onClick={openPledge}
            className="mt-1 h-11 rounded-full bg-primary px-7 text-sm font-bold text-white shadow-[0_10px_28px_-10px_rgba(48,40,138,0.65)] transition-all hover:bg-primary/90 hover:shadow-[0_14px_32px_-10px_rgba(48,40,138,0.75)] hover:-translate-y-0.5"
          >
            Open Pledge Commitment
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-zinc-900">Pledge Commitment</DialogTitle>
            <DialogDescription className="text-zinc-600">
              Investing in Jesus Initiative&apos;s — choose your Soul Pledge level and Tithe Pledge below.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-2">
            <SoulPledgeSection sectionNumber="1" />
            <TithePledgeSection sectionNumber="2" />

            {/* Inline card details — no button click required */}
            <div className="rounded-lg border bg-card p-5 space-y-4">
              <div>
                <h4 className="font-serif text-lg font-semibold">💳 3. Card Details</h4>
                <p className="text-sm text-muted-foreground">Secure payment. Adjust the amount, then enter your card below.</p>
              </div>

              <div>
                <Label className="text-sm font-medium mb-2 block">Donation amount (USD)</Label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {PRESETS.map((p) => (
                    <Button
                      key={p}
                      type="button"
                      variant={amount === p ? "default" : "outline"}
                      onClick={() => setAmount(p)}
                    >
                      ${p}
                    </Button>
                  ))}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    type="number"
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(Math.max(1, Math.floor(Number(e.target.value) || 0)))}
                    className="pl-7"
                    placeholder="Custom amount"
                  />
                </div>
              </div>

              <div id="pledge-checkout" className="min-h-[480px]">
                <EmbeddedCheckoutProvider key={checkoutKey} stripe={stripePromise} options={{ fetchClientSecret }}>
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              </div>
            </div>

            {/* Signature — date, signature, current time, centered submit */}
            <div className="rounded-lg border bg-card p-5 space-y-4">
              <h4 className="font-serif text-lg font-semibold">✍️ 4. Signature</h4>
              <div className="text-sm text-muted-foreground">
                Date: <span className="font-medium text-foreground">{new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
              </div>
              <Input
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="Type your full name to seal your pledge"
                className="font-serif italic text-lg"
              />
              <div className="text-sm text-muted-foreground">
                Time: <span className="font-medium text-foreground">{new Date().toLocaleTimeString()}</span>
              </div>
              <div className="flex justify-center pt-2">
                <Button
                  size="lg"
                  disabled={!signature.trim()}
                  onClick={() => handleClose(false)}
                >
                  Submit Pledge
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PledgeCommitmentDialog;
