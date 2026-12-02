-- updated_at helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

-- PROFILES
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  nickname text NOT NULL CHECK (char_length(nickname) BETWEEN 2 AND 24),
  avatar_url text CHECK (avatar_url IS NULL OR char_length(avatar_url) <= 500),
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 200),
  languages text[] NOT NULL DEFAULT '{}' CHECK (cardinality(languages) <= 10),
  region text NOT NULL DEFAULT '' CHECK (char_length(region) <= 40),
  timezone text NOT NULL DEFAULT '' CHECK (char_length(timezone) <= 60),
  platform text NOT NULL DEFAULT 'pc' CHECK (platform IN ('pc','mobile','console','crossplay')),
  mic text NOT NULL DEFAULT 'mic_on' CHECK (mic IN ('mic_on','no_mic')),
  play_style text NOT NULL DEFAULT 'casual' CHECK (play_style IN ('competitive','casual','fun')),
  games text[] NOT NULL DEFAULT '{}' CHECK (cardinality(games) <= 20),
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profiles_platform_idx ON public.profiles (platform);
CREATE INDEX profiles_mic_idx ON public.profiles (mic);
CREATE INDEX profiles_languages_idx ON public.profiles USING gin (languages);
CREATE INDEX profiles_created_idx ON public.profiles (created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in players can browse profiles" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Players create their own profile" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid() AND is_demo = false);
CREATE POLICY "Players edit their own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid() AND is_demo = false);
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- SWIPES
CREATE TABLE public.swipes (
  swiper_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('team_up','skip')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (swiper_id, target_id),
  CHECK (swiper_id <> target_id)
);
CREATE INDEX swipes_target_idx ON public.swipes (target_id);
GRANT SELECT, INSERT, UPDATE ON public.swipes TO authenticated;
GRANT ALL ON public.swipes TO service_role;
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players see their own choices" ON public.swipes
  FOR SELECT TO authenticated USING (swiper_id = auth.uid());
CREATE POLICY "Players record their own choices" ON public.swipes
  FOR INSERT TO authenticated WITH CHECK (swiper_id = auth.uid());
CREATE POLICY "Players change their own choices" ON public.swipes
  FOR UPDATE TO authenticated USING (swiper_id = auth.uid()) WITH CHECK (swiper_id = auth.uid());

-- MATCHES
CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_a, user_b),
  CHECK (user_a < user_b)
);
CREATE INDEX matches_user_b_idx ON public.matches (user_b);
GRANT SELECT ON public.matches TO authenticated;
GRANT ALL ON public.matches TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Players see their own squads" ON public.matches
  FOR SELECT TO authenticated USING (auth.uid() IN (user_a, user_b));

-- Create a match when both players chose Team Up (sample players team up back automatically)
CREATE OR REPLACE FUNCTION public.handle_swipe()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  mutual boolean;
BEGIN
  IF NEW.action <> 'team_up' THEN
    RETURN NEW;
  END IF;
  SELECT EXISTS (
    SELECT 1 FROM public.swipes s
    WHERE s.swiper_id = NEW.target_id AND s.target_id = NEW.swiper_id AND s.action = 'team_up'
  ) OR EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = NEW.target_id AND p.is_demo
  ) INTO mutual;
  IF mutual THEN
    INSERT INTO public.matches (user_a, user_b)
    VALUES (LEAST(NEW.swiper_id, NEW.target_id), GREATEST(NEW.swiper_id, NEW.target_id))
    ON CONFLICT (user_a, user_b) DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_swipe() FROM public, anon, authenticated;
CREATE TRIGGER swipes_handle_match AFTER INSERT OR UPDATE ON public.swipes
  FOR EACH ROW EXECUTE FUNCTION public.handle_swipe();

-- CONTACT IDS (visible to owner and matched players only)
CREATE TABLE public.profile_contacts (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  discord text NOT NULL DEFAULT '' CHECK (char_length(discord) <= 60),
  steam text NOT NULL DEFAULT '' CHECK (char_length(steam) <= 60),
  game_id text NOT NULL DEFAULT '' CHECK (char_length(game_id) <= 60),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profile_contacts TO authenticated;
GRANT ALL ON public.profile_contacts TO service_role;
ALTER TABLE public.profile_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner and matched players see contact IDs" ON public.profile_contacts
  FOR SELECT TO authenticated USING (
    user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.matches m
      WHERE (m.user_a = auth.uid() AND m.user_b = profile_contacts.user_id)
         OR (m.user_b = auth.uid() AND m.user_a = profile_contacts.user_id)
    )
  );
CREATE POLICY "Players add their own contact IDs" ON public.profile_contacts
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Players edit their own contact IDs" ON public.profile_contacts
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TRIGGER profile_contacts_set_updated_at BEFORE UPDATE ON public.profile_contacts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- MESSAGES
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_match_created_idx ON public.messages (match_id, created_at);
CREATE INDEX messages_sender_idx ON public.messages (sender_id);
GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Matched players read their chat" ON public.messages
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.matches m WHERE m.id = messages.match_id AND auth.uid() IN (m.user_a, m.user_b))
  );
CREATE POLICY "Matched players send messages" ON public.messages
  FOR INSERT TO authenticated WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (SELECT 1 FROM public.matches m WHERE m.id = messages.match_id AND auth.uid() IN (m.user_a, m.user_b))
  );

ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;

-- DISCOVERY: players I have not chosen on yet, with optional filters
CREATE OR REPLACE FUNCTION public.discover_players(
  _game text DEFAULT NULL,
  _language text DEFAULT NULL,
  _platform text DEFAULT NULL,
  _mic text DEFAULT NULL
)
RETURNS SETOF public.profiles
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT p.* FROM public.profiles p
  WHERE p.id <> auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.swipes s WHERE s.swiper_id = auth.uid() AND s.target_id = p.id)
    AND (_language IS NULL OR _language = '' OR p.languages @> ARRAY[_language])
    AND (_platform IS NULL OR _platform = '' OR p.platform = _platform)
    AND (_mic IS NULL OR _mic = '' OR p.mic = _mic)
    AND (_game IS NULL OR btrim(_game) = '' OR EXISTS (
      SELECT 1 FROM unnest(p.games) g WHERE position(lower(btrim(_game)) IN lower(g)) > 0
    ))
  ORDER BY p.is_demo, p.updated_at DESC
  LIMIT 50
$$;
REVOKE EXECUTE ON FUNCTION public.discover_players(text, text, text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.discover_players(text, text, text, text) TO authenticated, service_role;

-- AVATAR FILES: each player manages only their own folder
CREATE POLICY "Players upload their own avatar" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Players replace their own avatar" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Players delete their own avatar" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Players list their own avatar files" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- SAMPLE PLAYERS so the feed is not empty at launch
INSERT INTO public.profiles (id, nickname, bio, languages, region, timezone, platform, mic, play_style, games, is_demo) VALUES
  ('00000000-0000-4000-8000-000000000001', 'NovaStrike', 'Ranked grinder, IGL when needed. Evenings CET.', ARRAY['English','German'], 'Europe', 'Europe/Berlin', 'pc', 'mic_on', 'competitive', ARRAY['Valorant','Counter-Strike 2','Apex Legends'], true),
  ('00000000-0000-4000-8000-000000000002', 'PixelMochi', 'Cozy co-op nights, zero tilt.', ARRAY['English','Japanese'], 'Asia', 'Asia/Tokyo', 'console', 'no_mic', 'casual', ARRAY['Minecraft','Stardew Valley','Fortnite'], true),
  ('00000000-0000-4000-8000-000000000003', 'RiftWalker', 'Jungle main looking for a duo.', ARRAY['English','Spanish'], 'South America', 'America/Sao_Paulo', 'pc', 'mic_on', 'competitive', ARRAY['League of Legends','Dota 2'], true),
  ('00000000-0000-4000-8000-000000000004', 'TapTapTara', 'Mobile squads on lunch breaks.', ARRAY['English','Hindi'], 'Asia', 'Asia/Kolkata', 'mobile', 'mic_on', 'fun', ARRAY['PUBG Mobile','Mobile Legends','Brawl Stars'], true),
  ('00000000-0000-4000-8000-000000000005', 'GhostOfKyiv', 'Tactical shooters and extraction runs.', ARRAY['Ukrainian','English','Polish'], 'Europe', 'Europe/Kyiv', 'pc', 'mic_on', 'competitive', ARRAY['Escape from Tarkov','Rainbow Six Siege','Counter-Strike 2'], true),
  ('00000000-0000-4000-8000-000000000006', 'LootGoblin', 'Here for memes and loot.', ARRAY['English','French'], 'North America', 'America/Toronto', 'crossplay', 'no_mic', 'fun', ARRAY['Fortnite','Rocket League','Among Us'], true),
  ('00000000-0000-4000-8000-000000000007', 'AquaVex', 'Support main, shot-calls politely.', ARRAY['English','Korean'], 'Asia', 'Asia/Seoul', 'pc', 'mic_on', 'casual', ARRAY['Overwatch 2','Valorant','Genshin Impact'], true),
  ('00000000-0000-4000-8000-000000000008', 'SandstormSam', 'Weekend raids, chill vibes.', ARRAY['English','Arabic'], 'Middle East', 'Asia/Dubai', 'console', 'mic_on', 'casual', ARRAY['Call of Duty: Warzone','EA Sports FC','Destiny 2'], true);
INSERT INTO public.profile_contacts (user_id, discord, steam, game_id) VALUES
  ('00000000-0000-4000-8000-000000000001', 'novastrike', 'NovaStrike', 'Nova#EUW1'),
  ('00000000-0000-4000-8000-000000000002', 'pixelmochi', '', 'Mochi-7731'),
  ('00000000-0000-4000-8000-000000000003', 'riftwalker', '', 'RiftWalker#BR1'),
  ('00000000-0000-4000-8000-000000000004', 'taptaptara', '', '5123998771'),
  ('00000000-0000-4000-8000-000000000005', 'ghostofkyiv', 'GhostOfKyiv', ''),
  ('00000000-0000-4000-8000-000000000006', 'lootgoblin', '', 'LootGoblin_NA'),
  ('00000000-0000-4000-8000-000000000007', 'aquavex', 'AquaVex', 'Aqua#KR1'),
  ('00000000-0000-4000-8000-000000000008', 'sandstormsam', '', 'SandstormSam');