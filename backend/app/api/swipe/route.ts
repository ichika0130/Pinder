import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';
import { SwipeResult } from '@/lib/types';

// POST /api/swipe
// Body: { swiper_pet_id, swiped_pet_id, direction: 'like'|'pass' }
// Returns: { matched: boolean, matchId?: string }
export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  try {
    const { swiper_pet_id, swiped_pet_id, direction } = await req.json();

    if (!swiper_pet_id || !swiped_pet_id || !direction) {
      return badRequest('swiper_pet_id, swiped_pet_id, and direction are required');
    }
    if (!['like', 'pass'].includes(direction)) {
      return badRequest('direction must be "like" or "pass"');
    }

    // Verify swiper belongs to the authenticated user
    const { data: swiper } = await supabaseAdmin
      .from('pets')
      .select('id')
      .eq('id', swiper_pet_id)
      .eq('owner_id', user.id)
      .single();

    if (!swiper) return badRequest('Swiper pet not found or not owned by you');

    // Record the swipe (upsert in case of retry)
    const { error: swipeErr } = await supabaseAdmin
      .from('swipes')
      .upsert({ swiper_pet_id, swiped_pet_id, direction }, { onConflict: 'swiper_pet_id,swiped_pet_id' });

    if (swipeErr) throw swipeErr;

    // Only check for match if this was a like
    if (direction !== 'like') {
      return Response.json<SwipeResult>({ matched: false });
    }

    // Check if a reverse like already exists
    const { data: reverseSwipe } = await supabaseAdmin
      .from('swipes')
      .select('id')
      .eq('swiper_pet_id', swiped_pet_id)
      .eq('swiped_pet_id', swiper_pet_id)
      .eq('direction', 'like')
      .maybeSingle();

    if (!reverseSwipe) {
      return Response.json<SwipeResult>({ matched: false });
    }

    // Mutual like — check if match already exists (avoid duplicates)
    const petAId = swiper_pet_id < swiped_pet_id ? swiper_pet_id : swiped_pet_id;
    const petBId = swiper_pet_id < swiped_pet_id ? swiped_pet_id : swiper_pet_id;

    const { data: existingMatch } = await supabaseAdmin
      .from('matches')
      .select('id')
      .eq('pet_a_id', petAId)
      .eq('pet_b_id', petBId)
      .maybeSingle();

    if (existingMatch) {
      return Response.json<SwipeResult>({ matched: true, matchId: existingMatch.id });
    }

    // Create new match
    const { data: newMatch, error: matchErr } = await supabaseAdmin
      .from('matches')
      .insert({ pet_a_id: petAId, pet_b_id: petBId })
      .select()
      .single();

    if (matchErr) throw matchErr;

    return Response.json<SwipeResult>({ matched: true, matchId: newMatch.id });
  } catch (err) {
    return serverError(err);
  }
}
