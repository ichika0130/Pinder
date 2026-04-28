import { NextRequest } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthUser, unauthorized, badRequest, serverError } from '@/lib/auth';

// PUT /api/pets/[id] — update pet profile
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  try {
    const body = await req.json();
    const { name, breed, age_months, gender, bio, photos, personality_tags, lat, lng, location_city, is_active } = body;

    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name;
    if (breed !== undefined) updates.breed = breed;
    if (age_months !== undefined) updates.age_months = Number(age_months);
    if (gender !== undefined) updates.gender = gender;
    if (bio !== undefined) updates.bio = bio;
    if (photos !== undefined) updates.photos = photos;
    if (personality_tags !== undefined) updates.personality_tags = personality_tags;
    if (location_city !== undefined) updates.location_city = location_city;
    if (is_active !== undefined) updates.is_active = is_active;
    if (lat != null && lng != null) updates.location = `SRID=4326;POINT(${lng} ${lat})`;

    if (Object.keys(updates).length === 0) return badRequest('No fields to update');

    const { data, error } = await supabaseAdmin
      .from('pets')
      .update(updates)
      .eq('id', params.id)
      .eq('owner_id', user.id)
      .select()
      .single();

    if (error) throw error;
    return Response.json(data);
  } catch (err) {
    return serverError(err);
  }
}

// GET /api/pets/[id] — get single pet (my pet or any active pet)
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  try {
    const { data, error } = await supabaseAdmin
      .from('pets')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) throw error;
    return Response.json(data);
  } catch (err) {
    return serverError(err);
  }
}
