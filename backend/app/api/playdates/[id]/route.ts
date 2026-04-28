import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';
import { PlaydateStatus } from '@/lib/types';

// PUT /api/playdates/[id]
// Body: { status: 'accepted'|'declined'|'completed' }
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  try {
    const { status } = await req.json() as { status: PlaydateStatus };

    const validTransitions: PlaydateStatus[] = ['accepted', 'declined', 'completed'];
    if (!validTransitions.includes(status)) {
      return badRequest('status must be accepted, declined, or completed');
    }

    // Fetch playdate and verify access via match membership
    const { data: playdate } = await supabaseAdmin
      .from('playdates')
      .select('id, match_id, proposed_by_pet_id, status')
      .eq('id', params.id)
      .single();

    if (!playdate) return badRequest('Playdate not found');

    // Verify the user's pet is in this match
    const { data: match } = await supabaseAdmin
      .from('matches')
      .select('pet_a_id, pet_b_id')
      .eq('id', playdate.match_id)
      .single();

    if (!match) return badRequest('Match not found');

    const { data: userPets } = await supabaseAdmin
      .from('pets')
      .select('id')
      .eq('owner_id', user.id)
      .in('id', [match.pet_a_id, match.pet_b_id]);

    if (!userPets?.length) return unauthorized();

    const { data, error } = await supabaseAdmin
      .from('playdates')
      .update({ status })
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw error;
    return Response.json(data);
  } catch (err) {
    return serverError(err);
  }
}
