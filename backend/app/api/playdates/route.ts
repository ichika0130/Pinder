import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';

// GET /api/playdates?petId=xxx
export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  const petId = req.nextUrl.searchParams.get('petId');
  if (!petId) return badRequest('petId is required');

  try {
    const { data: pet } = await supabaseAdmin
      .from('pets')
      .select('id')
      .eq('id', petId)
      .eq('owner_id', user.id)
      .single();

    if (!pet) return badRequest('Pet not found or not owned by you');

    // Get matches for this pet
    const { data: matches } = await supabaseAdmin
      .from('matches')
      .select('id')
      .or(`pet_a_id.eq.${petId},pet_b_id.eq.${petId}`);

    const matchIds = (matches ?? []).map(m => m.id);
    if (!matchIds.length) return Response.json([]);

    const { data, error } = await supabaseAdmin
      .from('playdates')
      .select(`
        id, match_id, proposed_by_pet_id, location_name,
        scheduled_at, status, notes, created_at
      `)
      .in('match_id', matchIds)
      .order('scheduled_at', { ascending: true });

    if (error) throw error;
    return Response.json(data ?? []);
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/playdates
// Body: { match_id, proposed_by_pet_id, location_name, scheduled_at, lat?, lng?, notes? }
export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  try {
    const { match_id, proposed_by_pet_id, location_name, scheduled_at, lat, lng, notes } = await req.json();

    if (!match_id || !proposed_by_pet_id || !location_name || !scheduled_at) {
      return badRequest('match_id, proposed_by_pet_id, location_name, scheduled_at are required');
    }

    // Verify ownership
    const { data: pet } = await supabaseAdmin
      .from('pets')
      .select('id')
      .eq('id', proposed_by_pet_id)
      .eq('owner_id', user.id)
      .single();

    if (!pet) return badRequest('proposed_by_pet_id is not your pet');

    const locationGeo = lat != null && lng != null ? `SRID=4326;POINT(${lng} ${lat})` : null;

    const { data, error } = await supabaseAdmin
      .from('playdates')
      .insert({
        match_id,
        proposed_by_pet_id,
        location_name,
        location: locationGeo,
        scheduled_at,
        notes: notes || null,
      })
      .select()
      .single();

    if (error) throw error;
    return Response.json(data, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
