import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Modal, TextInput, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { COLORS } from '../constants';
import { getPlaydates, proposePlaydate, updatePlaydate, getMatches } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { Playdate, Match, PlaydateStatus } from '../lib/types';

const STATUS_COLORS: Record<PlaydateStatus, string> = {
  pending: COLORS.secondary,
  accepted: COLORS.matchGreen,
  declined: COLORS.primary,
  completed: COLORS.muted,
};

function daysUntil(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return 'Past';
  if (days === 0) return 'Today!';
  if (days === 1) return 'Tomorrow!';
  return `In ${days} days`;
}

export default function PlaydateScreen() {
  const { pet } = useAuth();
  const [playdates, setPlaydates] = useState<Playdate[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPropose, setShowPropose] = useState(false);

  // Propose form state
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [locationName, setLocationName] = useState('');
  const [scheduledAt, setScheduledAt] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    if (!pet) return;
    try {
      const [pds, ms] = await Promise.all([getPlaydates(pet.id), getMatches(pet.id)]);
      setPlaydates(pds);
      setMatches(ms);
    } finally {
      setLoading(false);
    }
  }, [pet]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  async function handleRespond(id: string, status: 'accepted' | 'declined') {
    try {
      await updatePlaydate(id, status);
      setPlaydates(prev => prev.map(p => p.id === id ? { ...p, status } : p));
    } catch {
      Alert.alert('Error', 'Could not update playdate.');
    }
  }

  async function handlePropose() {
    if (!pet || !selectedMatchId || !locationName.trim()) {
      Alert.alert('Required fields', 'Please select a match and enter a location.');
      return;
    }
    setSubmitting(true);
    try {
      await proposePlaydate({
        match_id: selectedMatchId,
        proposed_by_pet_id: pet.id,
        location_name: locationName.trim(),
        scheduled_at: scheduledAt.toISOString(),
        notes: notes.trim() || undefined,
      });
      setShowPropose(false);
      setLocationName(''); setNotes(''); setSelectedMatchId('');
      loadData();
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to propose playdate');
    } finally {
      setSubmitting(false);
    }
  }

  function getMatchLabel(matchId: string) {
    const m = matches.find(x => x.id === matchId);
    if (!m) return matchId;
    const other = m.pet_a_id === pet?.id ? m.pet_b : m.pet_a;
    return other?.name ?? matchId;
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Text style={styles.heading}>Playdates</Text>
        <TouchableOpacity style={styles.proposeBtn} onPress={() => setShowPropose(true)}>
          <Ionicons name="add" size={20} color={COLORS.white} />
          <Text style={styles.proposeBtnText}>Propose</Text>
        </TouchableOpacity>
      </View>

      {playdates.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📅</Text>
          <Text style={styles.emptyTitle}>No playdates yet</Text>
          <Text style={styles.emptySubtitle}>Match with pets and propose a playdate!</Text>
        </View>
      ) : (
        <FlatList
          data={playdates}
          keyExtractor={p => p.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.matchName}>{getMatchLabel(item.match_id)}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] + '22' }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[item.status] }]}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.cardRow}>
                <Ionicons name="location-outline" size={16} color={COLORS.muted} />
                <Text style={styles.cardDetail}>{item.location_name}</Text>
              </View>
              <View style={styles.cardRow}>
                <Ionicons name="time-outline" size={16} color={COLORS.muted} />
                <Text style={styles.cardDetail}>
                  {new Date(item.scheduled_at).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              {item.status === 'accepted' && (
                <Text style={styles.countdown}>🎉 {daysUntil(item.scheduled_at)}</Text>
              )}
              {item.notes ? (
                <Text style={styles.notes}>{item.notes}</Text>
              ) : null}

              {item.status === 'pending' && item.proposed_by_pet_id !== pet?.id && (
                <View style={styles.respondRow}>
                  <TouchableOpacity style={styles.acceptBtn} onPress={() => handleRespond(item.id, 'accepted')}>
                    <Text style={styles.acceptBtnText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.declineBtn} onPress={() => handleRespond(item.id, 'declined')}>
                    <Text style={styles.declineBtnText}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}

      {/* Propose Modal */}
      <Modal visible={showPropose} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Propose a Playdate</Text>
            <TouchableOpacity onPress={() => setShowPropose(false)}>
              <Ionicons name="close" size={26} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.fieldLabel}>With *</Text>
            {matches.map(m => {
              const other = m.pet_a_id === pet?.id ? m.pet_b : m.pet_a;
              if (!other) return null;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[styles.matchOption, selectedMatchId === m.id && styles.matchOptionActive]}
                  onPress={() => setSelectedMatchId(m.id)}
                >
                  <Text style={[styles.matchOptionText, selectedMatchId === m.id && { color: COLORS.primary }]}>
                    {other.name}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <Text style={styles.fieldLabel}>Location *</Text>
            <TextInput
              style={styles.modalInput} value={locationName} onChangeText={setLocationName}
              placeholder="e.g. Łazienki Park" placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.fieldLabel}>Date & Time *</Text>
            <TouchableOpacity style={styles.modalInput} onPress={() => setShowDatePicker(true)}>
              <Text style={{ fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.text }}>
                {scheduledAt.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={scheduledAt}
                mode="datetime"
                minimumDate={new Date()}
                onChange={(_, date) => { setShowDatePicker(false); if (date) setScheduledAt(date); }}
              />
            )}

            <Text style={styles.fieldLabel}>Notes</Text>
            <TextInput
              style={[styles.modalInput, { height: 80, textAlignVertical: 'top' }]}
              value={notes} onChangeText={setNotes}
              placeholder="Bring treats! 🦴" placeholderTextColor={COLORS.muted}
              multiline
            />

            <TouchableOpacity
              style={[styles.proposeFinalBtn, submitting && { opacity: 0.7 }]}
              onPress={handlePropose}
              disabled={submitting}
            >
              {submitting
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.proposeFinalBtnText}>Propose Playdate 🐾</Text>
              }
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  heading: { fontFamily: 'Nunito_800ExtraBold', fontSize: 26, color: COLORS.text },
  proposeBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  proposeBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.white },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontFamily: 'Nunito_700Bold', fontSize: 20, color: COLORS.text, marginBottom: 8 },
  emptySubtitle: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.muted, textAlign: 'center' },
  card: { backgroundColor: COLORS.white, borderRadius: 20, padding: 18 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  matchName: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.text },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontFamily: 'Nunito_700Bold', fontSize: 13 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  cardDetail: { fontFamily: 'Nunito_400Regular', fontSize: 14, color: COLORS.text },
  countdown: { fontFamily: 'Nunito_700Bold', fontSize: 15, color: COLORS.matchGreen, marginTop: 8 },
  notes: { fontFamily: 'Nunito_400Regular', fontSize: 14, color: COLORS.muted, marginTop: 8, fontStyle: 'italic' },
  respondRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  acceptBtn: { flex: 1, height: 40, borderRadius: 20, backgroundColor: COLORS.matchGreen, justifyContent: 'center', alignItems: 'center' },
  acceptBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.white },
  declineBtn: { flex: 1, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  declineBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.muted },
  modalSafe: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  modalTitle: { fontFamily: 'Nunito_800ExtraBold', fontSize: 22, color: COLORS.text },
  modalContent: { flex: 1, paddingHorizontal: 20 },
  fieldLabel: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.text, marginBottom: 8, marginTop: 16 },
  modalInput: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 16, padding: 14, fontSize: 15, fontFamily: 'Nunito_400Regular', color: COLORS.text, backgroundColor: COLORS.white },
  matchOption: { padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.border, marginBottom: 8, backgroundColor: COLORS.white },
  matchOptionActive: { borderColor: COLORS.primary, backgroundColor: '#FFF0F0' },
  matchOptionText: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: COLORS.text },
  proposeFinalBtn: { height: 56, borderRadius: 50, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  proposeFinalBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.white },
});
