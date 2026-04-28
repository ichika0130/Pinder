import { NextRequest } from 'next/server';
import { supabaseAnon } from './supabase-admin';

export async function getAuthUser(req: NextRequest) {
  const header = req.headers.get('Authorization');
  if (!header?.startsWith('Bearer ')) return null;

  const token = header.slice(7);
  const { data: { user }, error } = await supabaseAnon.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

export function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}

export function badRequest(msg: string) {
  return Response.json({ error: msg }, { status: 400 });
}

export function notFound(msg = 'Not found') {
  return Response.json({ error: msg }, { status: 404 });
}

export function serverError(err: unknown) {
  console.error(err);
  return Response.json({ error: 'Internal server error' }, { status: 500 });
}
