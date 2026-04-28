import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  runOnJS, interpolate, Extrapolation,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { COLORS, SWIPE_THRESHOLD_DISTANCE, SWIPE_THRESHOLD_VELOCITY, CARD_ROTATION_FACTOR } from '../constants';
import { getCandidates, recordSwipe } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import PetCard, { CARD_HEIGHT, CARD_WIDTH } from '../components/PetCard';
import { Pet, RootStackParamList } from '../lib/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const SCREEN_W = Dimensions.get('window').width;

export default function SwipeScreen() {
  const { pet } = useAuth();
  const navigation = useNavigation<Nav>();
  const [deck, setDeck] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [empty, setEmpty] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const swipingRef = useRef(false);

  // Animated values for top card
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const loadCandidates = useCallback(async () => {
    if (!pet) return;
    setLoading(true);
    setEmpty(false);
    try {
      const candidates = await getCandidates(pet.id);
      if (candidates.length === 0) setEmpty(true);
      setDeck(candidates);
      setCurrentIndex(0);
    } finally {
      setLoading(false);
    }
  }, [pet]);

  useEffect(() => { loadCandidates(); }, [loadCandidates]);

  const currentPet = deck[currentIndex] ?? null;
  const nextPet = deck[currentIndex + 1] ?? null;

  async function commitSwipe(direction: 'like' | 'pass') {
    if (!pet || !currentPet || swipingRef.current) return;
    swipingRef.current = true;

    Haptics.impactAsync(
      direction === 'like' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
    );

    const result = await recordSwipe({
      swiper_pet_id: pet.id,
      swiped_pet_id: currentPet.id,
      direction,
    });

    if (result.matched && result.matchId) {
      // Fetch the matched pet data and show modal
      navigation.navigate('MatchModal', {
        matchId: result.matchId,
        myPet: pet,
        matchedPet: currentPet,
      });
    }

    setCurrentIndex(prev => {
      const next = prev + 1;
      if (next >= deck.length) setEmpty(true);
      return next;
    });
    translateX.value = 0;
    translateY.value = 0;
    swipingRef.current = false;
  }

  function swipeCard(direction: 'like' | 'pass') {
    const toX = direction === 'like' ? SCREEN_W * 1.5 : -SCREEN_W * 1.5;
    translateX.value = withTiming(toX, { duration: 300 }, () => {
      runOnJS(commitSwipe)(direction);
    });
  }

  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.3;
    })
    .onEnd(e => {
      const shouldSwipe =
        Math.abs(e.translationX) > SWIPE_THRESHOLD_DISTANCE ||
        Math.abs(e.velocityX) > SWIPE_THRESHOLD_VELOCITY;

      if (shouldSwipe) {
        const direction = e.translationX > 0 ? 'like' : 'pass';
        const toX = direction === 'like' ? SCREEN_W * 1.5 : -SCREEN_W * 1.5;
        translateX.value = withTiming(toX, { duration: 250 }, () => {
          runOnJS(commitSwipe)(direction);
        });
      } else {
        translateX.value = withSpring(0, { damping: 15 });
        translateY.value = withSpring(0, { damping: 15 });
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_W, 0, SCREEN_W],
      [-CARD_ROTATION_FACTOR, 0, CARD_ROTATION_FACTOR],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  // Overlay opacity driven by translateX
  const likeOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD_DISTANCE], [0, 1], Extrapolation.CLAMP),
  }));
  const passOpacity = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, -SWIPE_THRESHOLD_DISTANCE], [0, 1], Extrapolation.CLAMP),
  }));

  // Next card scale up as top card is dragged away
  const nextCardStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      Math.abs(translateX.value),
      [0, SCREEN_W],
      [0.93, 1],
      Extrapolation.CLAMP
    );
    return { transform: [{ scale }] };
  });

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>Pinder</Text>
        <Ionicons name="paw" size={24} color={COLORS.primary} />
      </View>

      <View style={styles.deckArea}>
        {empty || !currentPet ? (
          <View style={styles.emptyDeck}>
            <Text style={styles.emptyIcon}>🐾</Text>
            <Text style={styles.emptyTitle}>No more pets nearby</Text>
            <Text style={styles.emptySubtitle}>Check back later for new furry friends!</Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={loadCandidates}>
              <Ionicons name="refresh" size={18} color={COLORS.white} />
              <Text style={styles.refreshBtnText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Background card (next) */}
            {nextPet && (
              <Animated.View style={[styles.cardContainer, styles.nextCard, nextCardStyle]}>
                <PetCard pet={nextPet} />
              </Animated.View>
            )}

            {/* Top card (current) */}
            <GestureDetector gesture={panGesture}>
              <Animated.View style={[styles.cardContainer, cardStyle]}>
                {/* Overlays via separate animated views on top */}
                <Animated.View style={[StyleSheet.absoluteFill, styles.overlayWrapper, likeOpacity]}>
                  <View style={styles.overlayLike}>
                    <Text style={styles.overlayTextLike}>WOOF! 🐾</Text>
                  </View>
                </Animated.View>
                <Animated.View style={[StyleSheet.absoluteFill, styles.overlayWrapper, passOpacity]}>
                  <View style={styles.overlayPass}>
                    <Text style={styles.overlayTextPass}>PASS</Text>
                  </View>
                </Animated.View>
                <PetCard pet={currentPet} />
              </Animated.View>
            </GestureDetector>
          </>
        )}
      </View>

      {/* Action buttons */}
      {!empty && currentPet && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionPass]}
            onPress={() => swipeCard('pass')}
          >
            <Ionicons name="close" size={36} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionLike]}
            onPress={() => swipeCard('like')}
          >
            <Ionicons name="heart" size={36} color={COLORS.matchGreen} />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 4, paddingBottom: 12,
  },
  logo: { fontFamily: 'Nunito_800ExtraBold', fontSize: 28, color: COLORS.primary },
  deckArea: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
  },
  cardContainer: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 24,
  },
  nextCard: { zIndex: 1 },
  overlayWrapper: { zIndex: 10, borderRadius: 24, overflow: 'hidden', pointerEvents: 'none' },
  overlayLike: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,200,83,0.2)',
    borderWidth: 4, borderColor: COLORS.matchGreen, borderRadius: 24,
    padding: 20, justifyContent: 'flex-start', alignItems: 'flex-start',
  },
  overlayPass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,107,107,0.2)',
    borderWidth: 4, borderColor: COLORS.primary, borderRadius: 24,
    padding: 20, justifyContent: 'flex-start', alignItems: 'flex-end',
  },
  overlayTextLike: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 32, color: COLORS.matchGreen,
    transform: [{ rotate: '-15deg' }],
    borderWidth: 3, borderColor: COLORS.matchGreen, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  overlayTextPass: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 32, color: COLORS.primary,
    transform: [{ rotate: '15deg' }],
    borderWidth: 3, borderColor: COLORS.primary, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  emptyDeck: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 80, marginBottom: 16 },
  emptyTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.muted, textAlign: 'center', marginBottom: 24 },
  refreshBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.primary, borderRadius: 50, paddingHorizontal: 24, paddingVertical: 12,
  },
  refreshBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 15, color: COLORS.white },
  actions: {
    flexDirection: 'row', justifyContent: 'center', gap: 40,
    paddingVertical: 24,
  },
  actionBtn: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: COLORS.white, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12, shadowRadius: 12, elevation: 6,
  },
  actionPass: { borderWidth: 2, borderColor: COLORS.primary + '40' },
  actionLike: { borderWidth: 2, borderColor: COLORS.matchGreen + '40' },
});
