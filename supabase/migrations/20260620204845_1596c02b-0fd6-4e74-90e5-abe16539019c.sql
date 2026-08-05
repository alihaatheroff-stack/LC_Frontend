ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username text;
UPDATE public.profiles SET username = lower(regexp_replace(split_part(email, '@', 1), '[^a-zA-Z0-9_-]', '', 'g')) WHERE username IS NULL AND email IS NOT NULL;
-- Ensure uniqueness by appending short suffix where collisions exist
DO $$
DECLARE r record; n int;
BEGIN
  FOR r IN SELECT username FROM public.profiles WHERE username IS NOT NULL GROUP BY username HAVING count(*) > 1 LOOP
    n := 0;
    UPDATE public.profiles p SET username = r.username || '-' || substr(p.id::text, 1, 4)
      WHERE p.username = r.username;
  END LOOP;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_unique ON public.profiles (lower(username)) WHERE username IS NOT NULL;