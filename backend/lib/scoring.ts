import { Pet } from './types';

const WEIGHTS = { distance: 0.50, breed: 0.20, age: 0.15, personality: 0.15 };

export function scoreCandidate(myPet: Pet, candidate: Pet & { distance_km: number }): number {
  const distKm = candidate.distance_km;
  const distScore =
    distKm <= 10 ? 1.0
    : distKm <= 50 ? 1 - (distKm - 10) / 40
    : 0;

  const breedScore =
    myPet.breed && candidate.breed && myPet.breed === candidate.breed ? 1.0
    : myPet.type === candidate.type ? 0.5
    : 0.2;

  const ageDiff = Math.abs(myPet.age_months - candidate.age_months);
  const ageScore =
    ageDiff <= 6 ? 1.0
    : ageDiff <= 24 ? 1 - (ageDiff - 6) / 18
    : 0.1;

  const myTags = myPet.personality_tags ?? [];
  const shared = myTags.filter(t => candidate.personality_tags?.includes(t));
  const personalityScore = myTags.length > 0 ? shared.length / myTags.length : 0.5;

  return (
    distScore * WEIGHTS.distance +
    breedScore * WEIGHTS.breed +
    ageScore * WEIGHTS.age +
    personalityScore * WEIGHTS.personality
  );
}
