import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../constants';
import { Playdate, PlaydateStatus } from '../lib/types';

const STATUS_COLORS: Record<PlaydateStatus, string> = {
  pending: COLORS.secondary,
  accepted: COLORS.matchGreen,
  declined: COLORS.primary,
  completed: COLORS.muted,
};

interface Props {
  playdate: Playdate;
  matchLabel: string;
  isProposer: boolean;
  onAccept?: () => void;
  onDecline?: () => void;
}

export default function PlaydateCard({ playdate, matchLabel, isProposer, onAccept, onDecline }: Props) {
  const daysUntil = () => {
    const diff = new Date(playdate.scheduled_at).getTime() - Date.now();
    const days = Math.ceil(diff / 86400000);
    if (days < 0) return null;
    if (days === 0) return 'Today!';
    if (days === 1) return 'Tomorrow!';
    return `In ${days} days`;
  };
  const countdown = daysUntil();

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.matchName}>{matchLabel}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[playdate.status] + '22' }]}>
          <Text style={[styles.badgeText, { color: STATUS_COLORS[playdate.status] }]}>
            {playdate.status.charAt(0).toUpperCase() + playdate.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.detailRow}>
        <Ionicons name="location-outline" size={15} color={COLORS.muted} />
        <Text style={styles.detail}>{playdate.location_name}</Text>
      </View>
      <View style={styles.detailRow}>
        <Ionicons name="time-outline" size={15} color={COLORS.muted} />
        <Text style={styles.detail}>
          {new Date(playdate.scheduled_at).toLocaleDateString([], {
            weekday: 'short', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}
        </Text>
      </View>

      {playdate.status === 'accepted' && countdown && (
        <Text style={styles.countdown}>🎉 {countdown}</Text>
      )}

      {!isProposer && playdate.status === 'pending' && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.declineBtn} onPress={onDecline}>
            <Text style={styles.declineText}>Decline</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.white, borderRadius: 20, padding: 18 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  matchName: { fontFamily: 'Nunito_700Bold', fontSize: 16, color: COLORS.text },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontFamily: 'Nunito_700Bold', fontSize: 12 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  detail: { fontFamily: 'Nunito_400Regular', fontSize: 14, color: COLORS.text },
  countdown: { fontFamily: 'Nunito_700Bold', fontSize: 15, color: COLORS.matchGreen, marginTop: 8 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  acceptBtn: { flex: 1, height: 38, borderRadius: 20, backgroundColor: COLORS.matchGreen, justifyContent: 'center', alignItems: 'center' },
  acceptText: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.white },
  declineBtn: { flex: 1, height: 38, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  declineText: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.muted },
});
