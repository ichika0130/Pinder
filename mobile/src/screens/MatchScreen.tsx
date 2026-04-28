import React, { useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConfettiCannon from 'react-native-confetti-cannon';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withDelay, withSequence,
} from 'react-native-reanimated';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';

import { COLORS } from '../constants';
import { RootStackParamList } from '../lib/types';

type Props = NativeStackScreenProps<RootStackParamList, 'MatchModal'>;

const { width: SCREEN_W } = Dimensions.get('window');

export default function MatchScreen({ route, navigation }: Props) {
  const { matchId, myPet, matchedPet } = route.params;
  const confettiRef = useRef<ConfettiCannon>(null);

  const scaleA = useSharedValue(0);
  const scaleB = useSharedValue(0);
  const heartScale = useSharedValue(0);
  const titleOpacity = useSharedValue(0);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => confettiRef.current?.start(), 300);

    scaleA.value = withDelay(200, withSpring(1, { damping: 10 }));
    scaleB.value = withDelay(400, withSpring(1, { damping: 10 }));
    heartScale.value = withDelay(600, withSequence(
      withSpring(1.4, { damping: 6 }),
      withSpring(1.0, { damping: 10 })
    ));
    titleOpacity.value = withDelay(700, withSpring(1));
  }, []);

  const styleA = useAnimatedStyle(() => ({ transform: [{ scale: scaleA.value }] }));
  const styleB = useAnimatedStyle(() => ({ transform: [{ scale: scaleB.value }] }));
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heartScale.value }] }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: titleOpacity.value }));

  function PetAvatar({ pet, style }: { pet: typeof myPet; style: ReturnType<typeof useAnimatedStyle> }) {
    return (
      <Animated.View style={[styles.avatarWrap, style]}>
        {pet.photos?.[0]
          ? <Image source={{ uri: pet.photos[0] }} style={styles.avatar} />
          : <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>{pet.name[0]}</Text>
            </View>
        }
        <Text style={styles.petNameLabel}>{pet.name}</Text>
      </Animated.View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ConfettiCannon
        ref={confettiRef}
        count={120}
        origin={{ x: SCREEN_W / 2, y: -10 }}
        autoStart={false}
        colors={[COLORS.primary, COLORS.secondary, COLORS.matchGreen, '#FFD700', '#FF69B4']}
        fadeOut
      />

      <View style={styles.content}>
        <Animated.Text style={[styles.matchBanner, titleStyle]}>It's a Match! 🎉</Animated.Text>

        <View style={styles.petsRow}>
          <PetAvatar pet={myPet} style={styleA} />
          <Animated.Text style={[styles.heart, heartStyle]}>❤️</Animated.Text>
          <PetAvatar pet={matchedPet} style={styleB} />
        </View>

        <Animated.Text style={[styles.matchMessage, titleStyle]}>
          {myPet.name} and {matchedPet.name} want to be friends!
        </Animated.Text>

        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => navigation.replace('Chat', {
            matchId,
            otherPet: matchedPet,
            myPetId: myPet.id,
          })}
        >
          <Text style={styles.chatButtonText}>Send a Message 💬</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.keepSwipingButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.keepSwipingText}>Keep Swiping</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF0F5' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  matchBanner: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 38, color: COLORS.primary,
    textAlign: 'center', marginBottom: 40,
  },
  petsRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 32 },
  avatarWrap: { alignItems: 'center', gap: 10 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: COLORS.white },
  avatarFallback: { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontFamily: 'Nunito_800ExtraBold', fontSize: 40, color: COLORS.white },
  petNameLabel: { fontFamily: 'Nunito_700Bold', fontSize: 16, color: COLORS.text },
  heart: { fontSize: 40 },
  matchMessage: {
    fontFamily: 'Nunito_600SemiBold', fontSize: 18, color: COLORS.muted,
    textAlign: 'center', marginBottom: 40, lineHeight: 26,
  },
  chatButton: {
    width: '100%', height: 56, borderRadius: 50,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: 14,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  chatButtonText: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.white },
  keepSwipingButton: {
    width: '100%', height: 52, borderRadius: 50,
    borderWidth: 2, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center',
  },
  keepSwipingText: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.muted },
});
