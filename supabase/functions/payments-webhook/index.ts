import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, verifyWebhook } from "../_shared/stripe.ts";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
  }
  return _supabase;
}

async function handleCheckoutCompleted(session: any, env: StripeEnv) {
  const supabase = getSupabase();

  const donorEmail: string | null =
    session.customer_details?.email ?? session.customer_email ?? null;
  const donorName: string | null = session.customer_details?.name ?? null;
  const userId: string | null = session.metadata?.userId ?? null;
  const amountCents: number = session.amount_total ?? 0;
  const currency: string = (session.currency ?? "usd").toLowerCase();

  const { data: inserted, error: insertErr } = await supabase
    .from("stripe_donations")
    .upsert(
      {
        stripe_session_id: session.id,
        stripe_payment_intent_id: session.payment_intent ?? null,
        stripe_customer_id: session.customer ?? null,
        user_id: userId,
        donor_email: donorEmail,
        donor_name: donorName,
        amount_cents: amountCents,
        currency,
        status: session.payment_status === "paid" ? "completed" : session.payment_status,
        environment: env,
      },
      { onConflict: "stripe_session_id" },
    )
    .select()
    .single();

  if (insertErr) {
    console.error("Failed to record donation:", insertErr);
    return;
  }

  // Fire-and-forget thank-you email (silently no-op if email infra isn't set up yet).
  if (donorEmail) {
    try {
      const { error: emailErr } = await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "donation-thank-you",
          recipientEmail: donorEmail,
          idempotencyKey: `donation-thanks-${session.id}`,
          templateData: {
            name: donorName ?? "",
            amount: (amountCents / 100).toFixed(2),
            currency: currency.toUpperCase(),
          },
        },
      });
      if (!emailErr && inserted) {
        await supabase
          .from("stripe_donations")
          .update({ thank_you_email_sent_at: new Date().toISOString() })
          .eq("id", (inserted as any).id);
      } else if (emailErr) {
        console.warn("Thank-you email skipped/failed:", emailErr.message);
      }
    } catch (e) {
      console.warn("Thank-you email invoke error:", (e as Error).message);
    }
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }
  const rawEnv = new URL(req.url).searchParams.get("env");
  const env: StripeEnv = rawEnv === "live" ? "live" : "sandbox";

  try {
    const event = await verifyWebhook(req, env);
    console.log("Stripe webhook:", event.type, "env=", env);

    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await handleCheckoutCompleted(event.data.object, env);
        break;
      default:
        console.log("Unhandled event:", event.type);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Webhook error:", (e as Error).message);
    return new Response("Webhook error", { status: 400 });
  }
});
