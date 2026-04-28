import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { COLORS } from '../constants';
import { getMatches } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { Match, RootStackParamList } from '../lib/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diffH = (now.getTime() - d.getTime()) / 3600000;
  if (diffH < 24) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diffH < 168) return d.toLocaleDateString([], { weekday: 'short' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function ChatListScreen() {
  const { pet } = useAuth();
  const navigation = useNavigation<Nav>();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMatches = useCallback(async () => {
    if (!pet) return;
    try {
      const data = await getMatches(pet.id);
      setMatches(data);
    } finally {
      setLoading(false);
    }
  }, [pet]);

  useFocusEffect(useCallback(() => { loadMatches(); }, [loadMatches]));

  function getOtherPet(match: Match) {
    return match.pet_a_id === pet?.id ? match.pet_b : match.pet_a;
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <Text style={styles.heading}>Matches</Text>
      {matches.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🐾</Text>
          <Text style={styles.emptyTitle}>No matches yet</Text>
          <Text style={styles.emptySubtitle}>Keep swiping to find your pet's perfect friend!</Text>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={m => m.id}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          renderItem={({ item: match }) => {
            const other = getOtherPet(match);
            if (!other) return null;
            const photo = other.photos?.[0];
            const lastMsg = match.last_message;
            return (
              <TouchableOpacity
                style={styles.row}
                onPress={() => navigation.navigate('Chat', {
                  matchId: match.id,
                  otherPet: other,
                  myPetId: pet!.id,
                })}
              >
                <View style={styles.avatarWrap}>
                  {photo
                    ? <Image source={{ uri: photo }} style={styles.avatar} />
                    : <View style={[styles.avatar, styles.avatarFallback]}>
                        <Text style={styles.avatarInitial}>{other.name[0]}</Text>
                      </View>
                  }
                </View>
                <View style={styles.textWrap}>
                  <Text style={styles.petName}>{other.name}</Text>
                  <Text style={styles.lastMsg} numberOfLines={1}>
                    {lastMsg?.content ?? 'Say hello! 👋'}
                  </Text>
                </View>
                {lastMsg && (
                  <Text style={styles.time}>{formatTime(lastMsg.created_at)}</Text>
                )}
              </TouchableOpacity>
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  heading: {
    fontFamily: 'Nunito_800ExtraBold', fontSize: 26, color: COLORS.text,
    paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16,
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontFamily: 'Nunito_700Bold', fontSize: 20, color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.muted, textAlign: 'center' },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    backgroundColor: COLORS.white, borderRadius: 20, paddingHorizontal: 16, marginBottom: 2,
  },
  avatarWrap: { marginRight: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  avatarFallback: { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontFamily: 'Nunito_700Bold', fontSize: 20, color: COLORS.white },
  textWrap: { flex: 1 },
  petName: { fontFamily: 'Nunito_700Bold', fontSize: 16, color: COLORS.text, marginBottom: 3 },
  lastMsg: { fontFamily: 'Nunito_400Regular', fontSize: 14, color: COLORS.muted },
  time: { fontFamily: 'Nunito_400Regular', fontSize: 12, color: COLORS.muted, marginLeft: 8 },
  separator: { height: 8 },
});
