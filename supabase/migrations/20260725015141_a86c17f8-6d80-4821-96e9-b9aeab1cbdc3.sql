
CREATE TABLE public.stripe_donations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_session_id text NOT NULL UNIQUE,
  stripe_payment_intent_id text,
  stripe_customer_id text,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  donor_email text,
  donor_name text,
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'usd',
  status text NOT NULL DEFAULT 'completed',
  environment text NOT NULL DEFAULT 'sandbox',
  thank_you_email_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_stripe_donations_user_id ON public.stripe_donations(user_id);
CREATE INDEX idx_stripe_donations_email ON public.stripe_donations(donor_email);
CREATE INDEX idx_stripe_donations_created_at ON public.stripe_donations(created_at DESC);

GRANT SELECT ON public.stripe_donations TO authenticated;
GRANT ALL ON public.stripe_donations TO service_role;

ALTER TABLE public.stripe_donations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Donors can view their own donations"
  ON public.stripe_donations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all donations"
  ON public.stripe_donations FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Service role manages donations"
  ON public.stripe_donations FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
