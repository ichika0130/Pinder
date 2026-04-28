import { supabase } from './supabase';
import { API_BASE_URL } from '../constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pet, Match, Message, Playdate } from './types';

const SWIPE_QUEUE_KEY = '@pinder/swipe_queue';

async function getAuthHeader(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return {};
  return { Authorization: `Bearer ${session.access_token}` };
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...headers, ...options?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

// ─── Pets ─────────────────────────────────────────────────────────────────────

export async function getMyPet(): Promise<Pet | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('pets')
    .select('*')
    .eq('owner_id', user.id)
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  return data as Pet | null;
}

export async function createPet(payload: Partial<Pet> & { lat?: number; lng?: number }): Promise<Pet> {
  return apiFetch<Pet>('/api/pets', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updatePet(id: string, payload: Partial<Pet> & { lat?: number; lng?: number }): Promise<Pet> {
  return apiFetch<Pet>(`/api/pets/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function getCandidates(petId: string): Promise<Pet[]> {
  return apiFetch<Pet[]>(`/api/pets/candidates?petId=${petId}`);
}

// ─── Swipes ───────────────────────────────────────────────────────────────────

interface SwipePayload {
  swiper_pet_id: string;
  swiped_pet_id: string;
  direction: 'like' | 'pass';
}

interface SwipeResult {
  matched: boolean;
  matchId?: string;
}

export async function recordSwipe(payload: SwipePayload): Promise<SwipeResult> {
  try {
    return await apiFetch<SwipeResult>('/api/swipe', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch {
    // Queue for offline retry
    await queueSwipe(payload);
    return { matched: false };
  }
}

async function queueSwipe(payload: SwipePayload) {
  const raw = await AsyncStorage.getItem(SWIPE_QUEUE_KEY);
  const queue: SwipePayload[] = raw ? JSON.parse(raw) : [];
  queue.push(payload);
  await AsyncStorage.setItem(SWIPE_QUEUE_KEY, JSON.stringify(queue));
}

export async function flushSwipeQueue(): Promise<void> {
  const raw = await AsyncStorage.getItem(SWIPE_QUEUE_KEY);
  if (!raw) return;
  const queue: SwipePayload[] = JSON.parse(raw);
  if (!queue.length) return;

  const remaining: SwipePayload[] = [];
  for (const item of queue) {
    try {
      await apiFetch('/api/swipe', { method: 'POST', body: JSON.stringify(item) });
    } catch {
      remaining.push(item);
    }
  }
  await AsyncStorage.setItem(SWIPE_QUEUE_KEY, JSON.stringify(remaining));
}

// ─── Matches ──────────────────────────────────────────────────────────────────

export async function getMatches(petId: string): Promise<Match[]> {
  return apiFetch<Match[]>(`/api/matches?petId=${petId}`);
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export async function getMessages(matchId: string): Promise<{ messages: Message[]; myPetId: string }> {
  return apiFetch(`/api/messages/${matchId}`);
}

export async function sendMessage(matchId: string, senderPetId: string, content: string): Promise<Message> {
  return apiFetch<Message>(`/api/messages/${matchId}`, {
    method: 'POST',
    body: JSON.stringify({ sender_pet_id: senderPetId, content }),
  });
}

// ─── Playdates ────────────────────────────────────────────────────────────────

export async function getPlaydates(petId: string): Promise<Playdate[]> {
  return apiFetch<Playdate[]>(`/api/playdates?petId=${petId}`);
}

export async function proposePlaydate(payload: {
  match_id: string;
  proposed_by_pet_id: string;
  location_name: string;
  scheduled_at: string;
  lat?: number;
  lng?: number;
  notes?: string;
}): Promise<Playdate> {
  return apiFetch<Playdate>('/api/playdates', { method: 'POST', body: JSON.stringify(payload) });
}

export async function updatePlaydate(id: string, status: 'accepted' | 'declined' | 'completed'): Promise<Playdate> {
  return apiFetch<Playdate>(`/api/playdates/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
}

// ─── Photos ───────────────────────────────────────────────────────────────────

export async function uploadPetPhoto(uri: string, petId: string): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const filename = `${petId}/${Date.now()}.jpg`;
  const base64 = await fetch(uri).then(r => r.blob());

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(filename, base64, { contentType: 'image/jpeg', upsert: false });

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage.from('pet-photos').getPublicUrl(filename);
  return publicUrl;
}
