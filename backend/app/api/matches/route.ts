import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';

// GET /api/matches?petId=xxx
export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  const petId = req.nextUrl.searchParams.get('petId');
  if (!petId) return badRequest('petId is required');

  try {
    // Verify pet ownership
    const { data: pet } = await supabaseAdmin
      .from('pets')
      .select('id')
      .eq('id', petId)
      .eq('owner_id', user.id)
      .single();

    if (!pet) return badRequest('Pet not found or not owned by you');

    // Fetch matches with both pets' data
    const { data: matches, error } = await supabaseAdmin
      .from('matches')
      .select(`
        id, created_at,
        pet_a_id, pet_b_id,
        pet_a:pets!matches_pet_a_id_fkey(id, name, type, breed, photos, location_city),
        pet_b:pets!matches_pet_b_id_fkey(id, name, type, breed, photos, location_city)
      `)
      .or(`pet_a_id.eq.${petId},pet_b_id.eq.${petId}`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Also attach last message for each match
    const enriched = await Promise.all(
      (matches ?? []).map(async (m) => {
        const { data: lastMsg } = await supabaseAdmin
          .from('messages')
          .select('content, created_at, sender_pet_id')
          .eq('match_id', m.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        return { ...m, last_message: lastMsg ?? null };
      })
    );

    return Response.json(enriched);
  } catch (err) {
    return serverError(err);
  }
}
