import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS } from '../constants';
import { Pet } from '../lib/types';

const { width: SCREEN_W } = Dimensions.get('window');
export const CARD_WIDTH = SCREEN_W - 32;
export const CARD_HEIGHT = CARD_WIDTH * 1.3;

interface Props {
  pet: Pet;
  overlayLabel?: 'like' | 'pass' | null;
  overlayOpacity?: number;
}

export default function PetCard({ pet, overlayLabel, overlayOpacity = 0 }: Props) {
  const mainPhoto = pet.photos?.[0];
  const ageLabel = () => {
    const y = Math.floor(pet.age_months / 12);
    const m = pet.age_months % 12;
    if (y === 0) return `${m}mo`;
    if (m === 0) return `${y}yr`;
    return `${y}yr ${m}mo`;
  };

  return (
    <View style={styles.card}>
      {mainPhoto ? (
        <Image source={{ uri: mainPhoto }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.photoFallback]}>
          <Text style={styles.photoFallbackText}>{pet.type === 'dog' ? '🐶' : '🐱'}</Text>
        </View>
      )}

      {/* Distance badge */}
      {pet.distance_km != null && (
        <View style={styles.distanceBadge}>
          <Text style={styles.distanceText}>
            {pet.distance_km < 1 ? '<1 km' : `${Math.round(pet.distance_km)} km`}
          </Text>
        </View>
      )}

      {/* Swipe overlay — LIKE */}
      {overlayLabel === 'like' && (
        <View style={[styles.overlay, styles.overlayLike, { opacity: overlayOpacity }]}>
          <Text style={styles.overlayTextLike}>WOOF! 🐾</Text>
        </View>
      )}

      {/* Swipe overlay — PASS */}
      {overlayLabel === 'pass' && (
        <View style={[styles.overlay, styles.overlayPass, { opacity: overlayOpacity }]}>
          <Text style={styles.overlayTextPass}>PASS</Text>
        </View>
      )}

      {/* Bottom gradient + info */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.75)']}
        style={styles.gradient}
      >
        <View style={styles.infoRow}>
          <Text style={styles.name}>{pet.name}</Text>
          <Text style={styles.age}>{ageLabel()}</Text>
        </View>
        {pet.breed && (
          <Text style={styles.breed}>{pet.breed}</Text>
        )}
        {pet.location_city && (
          <Text style={styles.city}>📍 {pet.location_city}</Text>
        )}
        <View style={styles.tagsRow}>
          {(pet.personality_tags ?? []).slice(0, 4).map(tag => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  photo: { width: '100%', height: '100%', position: 'absolute' },
  photoFallback: {
    backgroundColor: '#F5F0FF', justifyContent: 'center', alignItems: 'center',
  },
  photoFallbackText: { fontSize: 80 },
  distanceBadge: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  distanceText: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: COLORS.white },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'flex-start', alignItems: 'flex-start',
    padding: 24, borderRadius: 24,
  },
  overlayLike: { backgroundColor: 'rgba(0, 200, 83, 0.25)', borderWidth: 4, borderColor: COLORS.matchGreen },
  overlayPass: { backgroundColor: 'rgba(255, 107, 107, 0.25)', borderWidth: 4, borderColor: COLORS.primary },
  overlayTextLike: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 36, color: COLORS.matchGreen,
    transform: [{ rotate: '-15deg' }],
    borderWidth: 3, borderColor: COLORS.matchGreen, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  overlayTextPass: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 36, color: COLORS.primary,
    transform: [{ rotate: '15deg' }], alignSelf: 'flex-end',
    borderWidth: 3, borderColor: COLORS.primary, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  gradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 20, paddingBottom: 20, paddingTop: 60,
  },
  infoRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  name: { fontFamily: 'Nunito_800ExtraBold', fontSize: 28, color: COLORS.white },
  age: { fontFamily: 'Nunito_600SemiBold', fontSize: 18, color: 'rgba(255,255,255,0.85)' },
  breed: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  city: { fontFamily: 'Nunito_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  tag: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontFamily: 'Nunito_600SemiBold', fontSize: 12, color: COLORS.white },
});
