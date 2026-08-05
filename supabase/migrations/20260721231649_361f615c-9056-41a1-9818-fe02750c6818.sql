
-- Sequence for anonymous handles
CREATE SEQUENCE IF NOT EXISTS public.anon_author_seq START 1;

-- Chapters table (holds all 9 sections + tags)
CREATE TABLE public.public_testimonies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  author_handle TEXT NOT NULL DEFAULT ('Anonymous #' || nextval('public.anon_author_seq')::text),
  author_token UUID NOT NULL DEFAULT gen_random_uuid(),
  chapter_title TEXT NOT NULL,
  chapter_number INT,
  wlb_category TEXT,
  doctrine TEXT DEFAULT 'Non-denominational',
  topic TEXT,
  subtopic TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  sensitivity TEXT DEFAULT 'general',
  -- 9 sections
  story_raw TEXT,
  bible_perspective TEXT,
  boc_take TEXT,
  good_take TEXT,
  ai_take TEXT,
  bad_take TEXT,
  readers_take TEXT,
  now_what TEXT,
  reframe TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  view_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pt_topic ON public.public_testimonies(topic);
CREATE INDEX idx_pt_wlb ON public.public_testimonies(wlb_category);
CREATE INDEX idx_pt_tags ON public.public_testimonies USING GIN(tags);
CREATE INDEX idx_pt_published ON public.public_testimonies(is_published, created_at DESC);

GRANT SELECT, INSERT ON public.public_testimonies TO anon, authenticated;
GRANT ALL ON public.public_testimonies TO service_role;
GRANT USAGE ON SEQUENCE public.anon_author_seq TO anon, authenticated;

ALTER TABLE public.public_testimonies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published testimonies"
  ON public.public_testimonies FOR SELECT
  USING (is_published = true);

CREATE POLICY "Anyone can submit a testimony"
  ON public.public_testimonies FOR INSERT
  WITH CHECK (true);

CREATE TRIGGER trg_pt_updated
  BEFORE UPDATE ON public.public_testimonies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
