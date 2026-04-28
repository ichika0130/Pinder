-- Pinder — Helper RPC functions
-- Run AFTER migration.sql in Supabase SQL Editor

-- Returns lat/lng for a pet
CREATE OR REPLACE FUNCTION get_pet_location(pet_id UUID)
RETURNS TABLE(lat DOUBLE PRECISION, lng DOUBLE PRECISION)
LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT
    ST_Y(location::geometry) AS lat,
    ST_X(location::geometry) AS lng
  FROM pets
  WHERE id = pet_id AND location IS NOT NULL;
$$;

-- Returns candidate pets with distance, excluding already-swiped ones
CREATE OR REPLACE FUNCTION get_swipe_candidates(
  p_pet_id   UUID,
  p_lat      DOUBLE PRECISION,
  p_lng      DOUBLE PRECISION,
  p_radius_km DOUBLE PRECISION DEFAULT 100
)
RETURNS TABLE(
  id               UUID,
  owner_id         UUID,
  name             TEXT,
  type             pet_type,
  breed            TEXT,
  age_months       INT,
  gender           pet_gender,
  bio              TEXT,
  photos           TEXT[],
  personality_tags TEXT[],
  location_city    TEXT,
  is_active        BOOLEAN,
  created_at       TIMESTAMPTZ,
  distance_km      DOUBLE PRECISION
)
LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT
    p.id,
    p.owner_id,
    p.name,
    p.type,
    p.breed,
    p.age_months,
    p.gender,
    p.bio,
    p.photos,
    p.personality_tags,
    p.location_city,
    p.is_active,
    p.created_at,
    ST_Distance(
      p.location,
      ST_GeographyFromText('SRID=4326;POINT(' || p_lng || ' ' || p_lat || ')')
    ) / 1000.0 AS distance_km
  FROM pets p
  WHERE
    p.id != p_pet_id
    AND p.is_active = true
    AND p.location IS NOT NULL
    AND ST_Distance(
      p.location,
      ST_GeographyFromText('SRID=4326;POINT(' || p_lng || ' ' || p_lat || ')')
    ) <= p_radius_km * 1000
    AND p.id NOT IN (
      SELECT swiped_pet_id FROM swipes WHERE swiper_pet_id = p_pet_id
    )
  ORDER BY distance_km ASC;
$$;
