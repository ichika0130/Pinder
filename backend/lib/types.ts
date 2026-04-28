export type PetType = 'cat' | 'dog';
export type PetGender = 'male' | 'female' | 'unknown';
export type PlaydateStatus = 'pending' | 'accepted' | 'declined' | 'completed';

export interface Pet {
  id: string;
  owner_id: string;
  name: string;
  type: PetType;
  breed: string | null;
  age_months: number;
  gender: PetGender;
  bio: string | null;
  photos: string[];
  personality_tags: string[];
  location_city: string | null;
  is_active: boolean;
  created_at: string;
  // Populated by candidate query
  distance_km?: number;
  score?: number;
}

export interface Match {
  id: string;
  pet_a_id: string;
  pet_b_id: string;
  created_at: string;
  pet_a?: Pet;
  pet_b?: Pet;
}

export interface Message {
  id: string;
  match_id: string;
  sender_pet_id: string;
  content: string;
  created_at: string;
}

export interface Playdate {
  id: string;
  match_id: string;
  proposed_by_pet_id: string;
  location_name: string;
  scheduled_at: string;
  status: PlaydateStatus;
  notes: string | null;
  created_at: string;
}

export interface SwipeResult {
  matched: boolean;
  matchId?: string;
}
