import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';
import { scoreCandidate } from '@/lib/scoring';
import { Pet } from '@/lib/types';

// GET /api/pets/candidates?petId=xxx
export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  const petId = req.nextUrl.searchParams.get('petId');
  if (!petId) return badRequest('petId is required');

  try {
    // Fetch my pet
    const { data: myPet, error: petErr } = await supabaseAdmin
      .from('pets')
      .select('*')
      .eq('id', petId)
      .eq('owner_id', user.id)
      .single();

    if (petErr || !myPet) return badRequest('Pet not found or not owned by you');

    // Fetch location as lat/lng
    const { data: locRow } = await supabaseAdmin
      .rpc('get_pet_location', { pet_id: petId })
      .single()
      .throwOnError();

    // Fetch all eligible candidates with distance
    const { data: candidates, error: candErr } = await supabaseAdmin.rpc(
      'get_swipe_candidates',
      {
        p_pet_id: petId,
        p_lat: (locRow as { lat: number } | null)?.lat ?? 52.2297,
        p_lng: (locRow as { lng: number } | null)?.lng ?? 21.0122,
        p_radius_km: 100,
      }
    );

    if (candErr) throw candErr;

    const scored = ((candidates ?? []) as (Pet & { distance_km: number })[])
      .map(c => ({ ...c, score: scoreCandidate(myPet as Pet, c) }))
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
      .slice(0, 50);

    return Response.json(scored);
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/pets — create pet profile
export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  try {
    const body = await req.json();
    const { name, type, breed, age_months, gender, bio, photos, personality_tags, lat, lng, location_city } = body;

    if (!name || !type || !age_months) return badRequest('name, type, age_months are required');

    const locationGeo = lat != null && lng != null
      ? `SRID=4326;POINT(${lng} ${lat})`
      : null;

    const { data, error } = await supabaseAdmin
      .from('pets')
      .insert({
        owner_id: user.id,
        name,
        type,
        breed: breed || null,
        age_months: Number(age_months),
        gender: gender || 'unknown',
        bio: bio || null,
        photos: photos || [],
        personality_tags: personality_tags || [],
        location: locationGeo,
        location_city: location_city || null,
      })
      .select()
      .single();

    if (error) throw error;
    return Response.json(data, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
