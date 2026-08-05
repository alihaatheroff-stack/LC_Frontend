import { useCallback, useMemo, useState } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { supabase } from "@/integrations/supabase/client";

const PRESETS = [10, 25, 50, 100, 250, 500];

/** Card / Stripe checkout block used inside the left pledge scroller */
const PledgeCardDetailsSection = () => {
  const [amount, setAmount] = useState(50);

  const fetchClientSecret = useCallback(async (): Promise<string> => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { data, error } = await supabase.functions.invoke("create-donation-checkout", {
      body: {
        amountInCents: Math.max(1, Math.floor(amount)) * 100,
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
  }, [amount]);

  const checkoutKey = useMemo(() => `chk-${amount}`, [amount]);
  const stripePromise = useMemo(() => getStripe(), []);

  return (
    <div className="p-4 md:p-5 space-y-4">
      <div>
        <h4 className="font-serif text-lg font-semibold text-zinc-900">💳 Card Details</h4>
        <p className="text-sm text-muted-foreground">
          Secure payment. Adjust the amount, then enter your card below.
        </p>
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

      <div id="pledge-checkout" className="min-h-[420px]">
        <EmbeddedCheckoutProvider
          key={checkoutKey}
          stripe={stripePromise}
          options={{ fetchClientSecret }}
        >
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    </div>
  );
};

export default PledgeCardDetailsSection;
