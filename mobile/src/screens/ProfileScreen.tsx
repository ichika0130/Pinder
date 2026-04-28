import React, { useState } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity, StyleSheet,
  Alert, Switch, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, PERSONALITY_TAGS } from '../constants';
import { useAuth } from '../lib/AuthContext';
import { updatePet } from '../lib/api';

export default function ProfileScreen() {
  const { pet, setPet, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState(pet?.bio ?? '');
  const [selectedTags, setSelectedTags] = useState<string[]>(pet?.personality_tags ?? []);
  const [saving, setSaving] = useState(false);
  const [radiusKm, setRadiusKm] = useState(50);
  const [notifications, setNotifications] = useState(true);

  if (!pet) return null;

  function ageLabel(months: number) {
    const y = Math.floor(months / 12);
    const m = months % 12;
    if (y === 0) return `${m}mo`;
    if (m === 0) return `${y}yr`;
    return `${y}yr ${m}mo`;
  }

  function toggleTag(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag)
      : prev.length < 5 ? [...prev, tag] : prev
    );
  }

  async function saveChanges() {
    setSaving(true);
    try {
      const updated = await updatePet(pet.id, { bio, personality_tags: selectedTags });
      setPet(updated);
      setEditing(false);
    } catch {
      Alert.alert('Error', 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and pet profile. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            await updatePet(pet.id, { is_active: false });
            await signOut();
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.heading}>Profile</Text>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => editing ? saveChanges() : setEditing(true)}
            disabled={saving}
          >
            <Text style={styles.editBtnText}>{editing ? (saving ? 'Saving...' : 'Save') : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        {/* Photos */}
        {pet.photos.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoScroll} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
            {pet.photos.map((uri, i) => (
              <Image key={i} source={{ uri }} style={styles.photo} />
            ))}
          </ScrollView>
        )}

        {/* Pet info card */}
        <View style={styles.infoCard}>
          <Text style={styles.petName}>{pet.name}</Text>
          <View style={styles.infoRow}>
            <InfoChip icon="paw" label={pet.type === 'dog' ? '🐶 Dog' : '🐱 Cat'} />
            <InfoChip icon="calendar-outline" label={ageLabel(pet.age_months)} />
            {pet.breed && <InfoChip icon="information-circle-outline" label={pet.breed} />}
            {pet.location_city && <InfoChip icon="location-outline" label={pet.location_city} />}
          </View>

          {/* Bio */}
          <Text style={styles.sectionLabel}>Bio</Text>
          {editing ? (
            <TextInput
              style={styles.bioInput}
              value={bio}
              onChangeText={t => setBio(t.slice(0, 150))}
              multiline
              placeholder="Tell us about yourself..."
              placeholderTextColor={COLORS.muted}
            />
          ) : (
            <Text style={styles.bioText}>{pet.bio || 'No bio yet.'}</Text>
          )}

          {/* Tags */}
          <Text style={styles.sectionLabel}>Personality</Text>
          {editing ? (
            <View style={styles.tagsGrid}>
              {PERSONALITY_TAGS.map(tag => {
                const active = selectedTags.includes(tag);
                return (
                  <TouchableOpacity
                    key={tag}
                    style={[styles.tag, active && styles.tagActive]}
                    onPress={() => toggleTag(tag)}
                  >
                    <Text style={[styles.tagText, active && styles.tagTextActive]}>{tag}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={styles.tagsRow}>
              {pet.personality_tags.map(tag => (
                <View key={tag} style={styles.tagActive}>
                  <Text style={styles.tagTextActive}>{tag}</Text>
                </View>
              ))}
              {pet.personality_tags.length === 0 && (
                <Text style={styles.bioText}>No tags yet.</Text>
              )}
            </View>
          )}
        </View>

        {/* Settings */}
        {!editing && (
          <View style={styles.settingsCard}>
            <Text style={styles.settingsHeading}>Settings</Text>

            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ true: COLORS.primary, false: COLORS.border }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.settingRow}>
              <View>
                <Text style={styles.settingLabel}>Search Radius</Text>
                <Text style={styles.settingValue}>{radiusKm} km</Text>
              </View>
              <View style={styles.radiusButtons}>
                {[10, 25, 50, 100].map(r => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.radiusBtn, radiusKm === r && styles.radiusBtnActive]}
                    onPress={() => setRadiusKm(r)}
                  >
                    <Text style={[styles.radiusBtnText, radiusKm === r && { color: COLORS.primary }]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.signOutBtn} onPress={() => Alert.alert('Sign Out', 'Are you sure?', [{ text: 'Cancel' }, { text: 'Sign Out', onPress: signOut }])}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.muted} />
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
              <Ionicons name="trash-outline" size={20} color={COLORS.primary} />
              <Text style={styles.deleteText}>Delete Account</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoChip({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.background, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 }}>
      <Text style={{ fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: COLORS.text }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  heading: { fontFamily: 'Nunito_800ExtraBold', fontSize: 26, color: COLORS.text },
  editBtn: { backgroundColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 },
  editBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.white },
  photoScroll: { marginBottom: 20 },
  photo: { width: 140, height: 180, borderRadius: 20 },
  infoCard: { margin: 16, backgroundColor: COLORS.white, borderRadius: 24, padding: 20 },
  petName: { fontFamily: 'Nunito_800ExtraBold', fontSize: 28, color: COLORS.text, marginBottom: 10 },
  infoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  sectionLabel: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.muted, marginBottom: 8, marginTop: 12 },
  bioText: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.text, lineHeight: 22 },
  bioInput: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 16, padding: 14, fontSize: 15, fontFamily: 'Nunito_400Regular', color: COLORS.text, minHeight: 80, textAlignVertical: 'top' },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white },
  tagActive: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.primary, backgroundColor: '#FFF0F0' },
  tagText: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: COLORS.muted },
  tagTextActive: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: COLORS.primary },
  settingsCard: { margin: 16, backgroundColor: COLORS.white, borderRadius: 24, padding: 20 },
  settingsHeading: { fontFamily: 'Nunito_700Bold', fontSize: 18, color: COLORS.text, marginBottom: 16 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  settingLabel: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: COLORS.text },
  settingValue: { fontFamily: 'Nunito_400Regular', fontSize: 13, color: COLORS.muted, marginTop: 2 },
  radiusButtons: { flexDirection: 'row', gap: 6 },
  radiusBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center' },
  radiusBtnActive: { borderColor: COLORS.primary, backgroundColor: '#FFF0F0' },
  radiusBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 12, color: COLORS.muted },
  signOutBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  signOutText: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: COLORS.muted },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 16 },
  deleteText: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: COLORS.primary },
});
