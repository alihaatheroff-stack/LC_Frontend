
CREATE TYPE public.media_note_status AS ENUM ('uploaded','transcribing','analyzing','ready','error');
CREATE TYPE public.media_note_kind AS ENUM ('audio','video');

CREATE TABLE public.media_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  wlb_category public.wlb_category NOT NULL DEFAULT 'soul',
  source_kind TEXT,
  source_id UUID,
  media_kind public.media_note_kind NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT,
  duration_seconds NUMERIC,
  size_bytes BIGINT,
  transcript TEXT,
  analysis JSONB,
  status public.media_note_status NOT NULL DEFAULT 'uploaded',
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_media_notes_user_wlb_created ON public.media_notes (user_id, wlb_category, created_at DESC);
CREATE INDEX idx_media_notes_source ON public.media_notes (source_kind, source_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_notes TO authenticated;
GRANT ALL ON public.media_notes TO service_role;

ALTER TABLE public.media_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own media notes" ON public.media_notes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own media notes" ON public.media_notes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own media notes" ON public.media_notes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own media notes" ON public.media_notes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TRIGGER update_media_notes_updated_at
  BEFORE UPDATE ON public.media_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage policies: user can only touch files under their own uid prefix
CREATE POLICY "Users read own media-notes files" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'media-notes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users upload own media-notes files" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media-notes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users update own media-notes files" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'media-notes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users delete own media-notes files" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'media-notes' AND auth.uid()::text = (storage.foldername(name))[1]);
