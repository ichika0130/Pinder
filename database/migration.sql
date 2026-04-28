-- Pinder — Database Migration v1
-- Run once in Supabase SQL Editor

-- ─── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─── Enums ────────────────────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE pet_type AS ENUM ('cat', 'dog');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE pet_gender AS ENUM ('male', 'female', 'unknown');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE playdate_status AS ENUM ('pending', 'accepted', 'declined', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ─── Profiles ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT        NOT NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select" ON profiles;
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
DROP POLICY IF EXISTS "profiles_update" ON profiles;

CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- ─── Pets ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pets (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id          UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name              TEXT        NOT NULL,
  type              pet_type    NOT NULL,
  breed             TEXT,
  age_months        INT         NOT NULL,
  gender            pet_gender  DEFAULT 'unknown',
  bio               TEXT,
  photos            TEXT[]      DEFAULT '{}',
  personality_tags  TEXT[]      DEFAULT '{}',
  location          GEOGRAPHY(POINT, 4326),
  location_city     TEXT,
  is_active         BOOLEAN     DEFAULT TRUE,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "pets_select" ON pets;
DROP POLICY IF EXISTS "pets_insert" ON pets;
DROP POLICY IF EXISTS "pets_update" ON pets;

CREATE POLICY "pets_select" ON pets FOR SELECT
  USING (is_active = true OR owner_id = auth.uid());
CREATE POLICY "pets_insert" ON pets FOR INSERT
  WITH CHECK (owner_id = auth.uid());
CREATE POLICY "pets_update" ON pets FOR UPDATE
  USING (owner_id = auth.uid());

-- ─── Swipes ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS swipes (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_pet_id  UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  swiped_pet_id  UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  direction      TEXT NOT NULL CHECK (direction IN ('like', 'pass')),
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(swiper_pet_id, swiped_pet_id)
);

ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "swipes_select" ON swipes;
DROP POLICY IF EXISTS "swipes_insert" ON swipes;

CREATE POLICY "swipes_select" ON swipes FOR SELECT USING (
  swiper_pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
);
CREATE POLICY "swipes_insert" ON swipes FOR INSERT WITH CHECK (
  swiper_pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
);

-- ─── Matches ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS matches (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_a_id   UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  pet_b_id   UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(pet_a_id, pet_b_id)
);

ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "matches_select" ON matches;
DROP POLICY IF EXISTS "matches_insert" ON matches;

CREATE POLICY "matches_select" ON matches FOR SELECT USING (
  pet_a_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) OR
  pet_b_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
);
-- Inserted server-side only (service role), no client insert policy needed.

-- ─── Messages ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id       UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_pet_id  UUID NOT NULL REFERENCES pets(id)    ON DELETE CASCADE,
  content        TEXT NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "messages_select" ON messages;
DROP POLICY IF EXISTS "messages_insert" ON messages;

CREATE POLICY "messages_select" ON messages FOR SELECT USING (
  match_id IN (
    SELECT id FROM matches
    WHERE pet_a_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
       OR pet_b_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
  )
);
CREATE POLICY "messages_insert" ON messages FOR INSERT WITH CHECK (
  sender_pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) AND
  match_id IN (
    SELECT id FROM matches
    WHERE pet_a_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
       OR pet_b_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
  )
);

-- ─── Playdates ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS playdates (
  id                   UUID             PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id             UUID             NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  proposed_by_pet_id   UUID             NOT NULL REFERENCES pets(id),
  location_name        TEXT             NOT NULL,
  location             GEOGRAPHY(POINT, 4326),
  scheduled_at         TIMESTAMPTZ      NOT NULL,
  status               playdate_status  DEFAULT 'pending',
  notes                TEXT,
  created_at           TIMESTAMPTZ      DEFAULT NOW()
);

ALTER TABLE playdates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "playdates_select" ON playdates;
DROP POLICY IF EXISTS "playdates_insert" ON playdates;
DROP POLICY IF EXISTS "playdates_update" ON playdates;

CREATE POLICY "playdates_select" ON playdates FOR SELECT USING (
  match_id IN (
    SELECT id FROM matches
    WHERE pet_a_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
       OR pet_b_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
  )
);
CREATE POLICY "playdates_insert" ON playdates FOR INSERT WITH CHECK (
  proposed_by_pet_id IN (SELECT id FROM pets WHERE owner_id = auth.uid()) AND
  match_id IN (
    SELECT id FROM matches
    WHERE pet_a_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
       OR pet_b_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
  )
);
CREATE POLICY "playdates_update" ON playdates FOR UPDATE USING (
  match_id IN (
    SELECT id FROM matches
    WHERE pet_a_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
       OR pet_b_id IN (SELECT id FROM pets WHERE owner_id = auth.uid())
  )
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS pets_location_idx  ON pets     USING GIST(location);
CREATE INDEX IF NOT EXISTS pets_owner_idx     ON pets     (owner_id);
CREATE INDEX IF NOT EXISTS swipes_swiper_idx  ON swipes   (swiper_pet_id);
CREATE INDEX IF NOT EXISTS swipes_swiped_idx  ON swipes   (swiped_pet_id);
CREATE INDEX IF NOT EXISTS messages_match_idx ON messages (match_id);
CREATE INDEX IF NOT EXISTS messages_time_idx  ON messages (created_at);
CREATE INDEX IF NOT EXISTS matches_a_idx      ON matches  (pet_a_id);
CREATE INDEX IF NOT EXISTS matches_b_idx      ON matches  (pet_b_id);

-- ─── Auto-create profile on signup ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── Realtime ─────────────────────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE matches;
