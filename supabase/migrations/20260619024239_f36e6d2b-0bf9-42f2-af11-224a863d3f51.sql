
-- 1. WLB enum
DO $$ BEGIN
  CREATE TYPE public.wlb_category AS ENUM (
    'spirit','soul','body',
    'career','finance',
    'family','relatives','acquaintances',
    'advocate','environment'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Add wlb_category column (default 'soul') to every content table
ALTER TABLE public.stories         ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.journals        ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.goals           ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.devotionals     ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.content_series  ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.practice_tasks  ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.sticky_notes    ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.bible_notes     ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';
ALTER TABLE public.documents       ADD COLUMN IF NOT EXISTS wlb_category public.wlb_category NOT NULL DEFAULT 'soul';

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_stories_user_wlb       ON public.stories         (user_id, wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_journals_user_wlb      ON public.journals        (user_id, wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_goals_user_wlb         ON public.goals           (user_id, wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_devotionals_wlb        ON public.devotionals     (wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_series_user_wlb ON public.content_series (user_id, wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_practice_tasks_wlb     ON public.practice_tasks  (wlb_category);
CREATE INDEX IF NOT EXISTS idx_sticky_notes_user_wlb  ON public.sticky_notes    (user_id, wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bible_notes_user_wlb   ON public.bible_notes     (user_id, wlb_category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_documents_owner_wlb    ON public.documents       (owner_id, wlb_category, created_at DESC);

-- 4. user_wlb_balance view (Coordinator's coordinate system)
-- Note: documents uses owner_id; devotionals & practice_tasks are global content (no user_id) so excluded here.
CREATE OR REPLACE VIEW public.user_wlb_balance
WITH (security_invoker = true)
AS
WITH all_content AS (
  SELECT user_id,  wlb_category, created_at FROM public.stories         WHERE user_id IS NOT NULL
  UNION ALL SELECT user_id,  wlb_category, created_at FROM public.journals        WHERE user_id IS NOT NULL
  UNION ALL SELECT user_id,  wlb_category, created_at FROM public.goals           WHERE user_id IS NOT NULL
  UNION ALL SELECT user_id,  wlb_category, created_at FROM public.sticky_notes    WHERE user_id IS NOT NULL
  UNION ALL SELECT user_id,  wlb_category, created_at FROM public.bible_notes     WHERE user_id IS NOT NULL
  UNION ALL SELECT user_id,  wlb_category, created_at FROM public.content_series  WHERE user_id IS NOT NULL
  UNION ALL SELECT owner_id, wlb_category, created_at FROM public.documents       WHERE owner_id IS NOT NULL
),
categories AS (
  SELECT unnest(enum_range(NULL::public.wlb_category)) AS wlb_category
),
users AS (
  SELECT DISTINCT user_id FROM all_content
)
SELECT
  u.user_id,
  c.wlb_category,
  COALESCE(COUNT(ac.created_at), 0)::int AS item_count,
  MAX(ac.created_at)                     AS last_activity_at
FROM users u
CROSS JOIN categories c
LEFT JOIN all_content ac
  ON ac.user_id = u.user_id AND ac.wlb_category = c.wlb_category
GROUP BY u.user_id, c.wlb_category;

GRANT SELECT ON public.user_wlb_balance TO authenticated;
GRANT SELECT ON public.user_wlb_balance TO service_role;
