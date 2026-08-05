import { useCallback, useState } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

const PRESETS = [10, 25, 50, 100, 250, 500];

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function DonationCheckoutDialog({ open, onOpenChange }: Props) {
  const [amount, setAmount] = useState<number>(50);
  const [custom, setCustom] = useState<string>("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalAmount = custom ? Math.max(1, Math.floor(Number(custom) || 0)) : amount;

  const fetchClientSecret = useCallback(async (): Promise<string> => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.functions.invoke("create-donation-checkout", {
      body: {
        amountInCents: finalAmount * 100,
        environment: getStripeEnvironment(),
        returnUrl: `${window.location.origin}/v1welcome?donation=success&session_id={CHECKOUT_SESSION_ID}`,
        ...(user?.email && { customerEmail: user.email }),
        ...(user?.id && { userId: user.id }),
      },
    });
    if (error || !data?.clientSecret) {
      throw new Error(error?.message || data?.error || "Failed to start checkout");
    }
    return data.clientSecret;
  }, [finalAmount]);

  const handleClose = (v: boolean) => {
    if (!v) {
      setShowCheckout(false);
      setError(null);
    }
    onOpenChange(v);
  };

  const handleContinue = () => {
    if (finalAmount < 1) {
      setError("Minimum donation is $1");
      return;
    }
    setError(null);
    setShowCheckout(true);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Donate to Life Coordination</DialogTitle>
          <DialogDescription>
            Secure card payment. All major cards accepted.
          </DialogDescription>
        </DialogHeader>

        {!showCheckout ? (
          <div className="space-y-6 py-2">
            <div>
              <label className="text-sm font-medium mb-2 block">Choose an amount (USD)</label>
              <div className="grid grid-cols-3 gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p}
                    type="button"
                    variant={!custom && amount === p ? "default" : "outline"}
                    onClick={() => {
                      setAmount(p);
                      setCustom("");
                    }}
                  >
                    ${p}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Or enter a custom amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  min={1}
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  className="pl-7"
                  placeholder="Custom amount"
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="rounded-lg border bg-muted/40 p-4 text-sm">
              <div className="flex justify-between font-semibold">
                <span>Donation total</span>
                <span>${finalAmount}.00</span>
              </div>
            </div>
            <Button onClick={handleContinue} size="lg" className="w-full">
              Continue to card payment →
            </Button>
          </div>
        ) : (
          <div id="checkout" className="min-h-[500px]">
            <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
              <EmbeddedCheckout />
            </EmbeddedCheckoutProvider>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
