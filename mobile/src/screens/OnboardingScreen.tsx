import React, { useRef, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Dimensions, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { COLORS } from '../constants';
import { RootStackParamList } from '../lib/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    key: '1',
    icon: 'paw' as const,
    iconColor: '#FF6B6B',
    bg: '#FFF0F0',
    title: "Hi! I'm looking for my furever friend",
    subtitle: 'Create your pet\'s profile and let them tell the world who they are.',
  },
  {
    key: '2',
    icon: 'heart' as const,
    iconColor: '#FF6B6B',
    bg: '#FFF5F0',
    title: 'Swipe to meet pets near you',
    subtitle: 'Browse adorable cats and dogs in your neighborhood. Swipe right if you like what you see!',
  },
  {
    key: '3',
    icon: 'calendar' as const,
    iconColor: '#4CAF50',
    bg: '#F0FFF4',
    title: 'Plan playdates with your matches',
    subtitle: 'Chat with other pet parents and schedule the perfect playdate at a park near you.',
  },
];

export default function OnboardingScreen({ navigation }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  function goNext() {
    if (currentIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      setCurrentIndex(prev => prev + 1);
    } else {
      navigation.navigate('Auth');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity style={styles.skip} onPress={() => navigation.navigate('Auth')}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <FlatList
        ref={flatRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={item => item.key}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.iconWrap, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={80} color={item.iconColor} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.subtitle}>{item.subtitle}</Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === currentIndex && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={goNext}>
          <Text style={styles.buttonText}>
            {currentIndex < SLIDES.length - 1 ? 'Next' : 'Get Started'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  skip: { position: 'absolute', top: 56, right: 24, zIndex: 10 },
  skipText: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: COLORS.muted },
  slide: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36 },
  iconWrap: {
    width: 160, height: 160, borderRadius: 80,
    justifyContent: 'center', alignItems: 'center', marginBottom: 36,
  },
  title: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 26, color: COLORS.text,
    textAlign: 'center', lineHeight: 34, marginBottom: 16,
  },
  subtitle: {
    fontFamily: 'Nunito_400Regular', fontSize: 16, color: COLORS.muted,
    textAlign: 'center', lineHeight: 24,
  },
  footer: { paddingHorizontal: 28, paddingBottom: 24, gap: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 24, backgroundColor: COLORS.primary },
  button: {
    height: 56, borderRadius: 50, backgroundColor: COLORS.primary,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  buttonText: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.white },
});
