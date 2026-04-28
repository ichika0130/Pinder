export const COLORS = {
  primary: '#FF6B6B',
  secondary: '#FFB347',
  background: '#FAFAFA',
  text: '#1A1A1A',
  muted: '#9B9B9B',
  success: '#4CAF50',
  matchGreen: '#00C853',
  white: '#FFFFFF',
  border: '#E8E8E8',
  cardShadow: 'rgba(0,0,0,0.12)',
} as const;

export const PERSONALITY_TAGS = [
  'Playful', 'Shy', 'Energetic', 'Calm', 'Cuddly',
  'Adventurous', 'Protective', 'Social', 'Independent', 'Goofy',
  'Lazy', 'Foodie', 'Athletic', 'Gentle', 'Curious',
] as const;

export type PersonalityTag = typeof PERSONALITY_TAGS[number];

export const CAT_BREEDS = [
  'British Shorthair', 'Persian', 'Maine Coon', 'Siamese', 'Bengal',
  'Ragdoll', 'Sphynx', 'Scottish Fold', 'Abyssinian', 'Russian Blue',
  'Norwegian Forest Cat', 'Birman', 'Oriental Shorthair', 'Mixed/Domestic', 'Other',
];

export const DOG_BREEDS = [
  'Labrador Retriever', 'Golden Retriever', 'French Bulldog', 'German Shepherd',
  'Poodle', 'Bulldog', 'Beagle', 'Rottweiler', 'Dachshund', 'Husky',
  'Chihuahua', 'Shih Tzu', 'Corgi', 'Border Collie', 'Maltese',
  'Yorkshire Terrier', 'Boxer', 'Doberman', 'Mixed Breed', 'Other',
];

export const SWIPE_THRESHOLD_DISTANCE = 120;
export const SWIPE_THRESHOLD_VELOCITY = 800;
export const CARD_ROTATION_FACTOR = 15;

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';
