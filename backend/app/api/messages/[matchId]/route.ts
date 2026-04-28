import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';

async function verifyMatchAccess(matchId: string, userId: string) {
  const { data } = await supabaseAdmin
    .from('matches')
    .select('id, pet_a_id, pet_b_id')
    .eq('id', matchId)
    .single();

  if (!data) return null;

  const { data: pets } = await supabaseAdmin
    .from('pets')
    .select('id')
    .eq('owner_id', userId)
    .in('id', [data.pet_a_id, data.pet_b_id]);

  if (!pets?.length) return null;
  return { match: data, myPetId: pets[0].id };
}

// GET /api/messages/[matchId]?cursor=xxx&limit=50
export async function GET(req: NextRequest, { params }: { params: { matchId: string } }) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  const access = await verifyMatchAccess(params.matchId, user.id);
  if (!access) return unauthorized();

  const cursor = req.nextUrl.searchParams.get('cursor');
  const limit = Math.min(Number(req.nextUrl.searchParams.get('limit') ?? 50), 100);

  try {
    let query = supabaseAdmin
      .from('messages')
      .select('id, match_id, sender_pet_id, content, created_at')
      .eq('match_id', params.matchId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (cursor) query = query.lt('created_at', cursor);

    const { data, error } = await query;
    if (error) throw error;

    return Response.json({ messages: (data ?? []).reverse(), myPetId: access.myPetId });
  } catch (err) {
    return serverError(err);
  }
}

// POST /api/messages/[matchId]
// Body: { sender_pet_id, content }
export async function POST(req: NextRequest, { params }: { params: { matchId: string } }) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  const access = await verifyMatchAccess(params.matchId, user.id);
  if (!access) return unauthorized();

  try {
    const { sender_pet_id, content } = await req.json();
    if (!sender_pet_id || !content?.trim()) return badRequest('sender_pet_id and content are required');

    // Verify sender_pet_id belongs to user and is part of this match
    if (sender_pet_id !== access.myPetId) return badRequest('sender_pet_id is not your pet in this match');

    const { data, error } = await supabaseAdmin
      .from('messages')
      .insert({ match_id: params.matchId, sender_pet_id, content: content.trim() })
      .select()
      .single();

    if (error) throw error;
    return Response.json(data, { status: 201 });
  } catch (err) {
    return serverError(err);
  }
}
