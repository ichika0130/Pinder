import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Image, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as ImageManipulator from 'expo-image-manipulator';

import { COLORS, PERSONALITY_TAGS, CAT_BREEDS, DOG_BREEDS } from '../constants';
import { createPet, uploadPetPhoto } from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import type { PetType, PetGender } from '../lib/types';

export default function CreatePetProfileScreen() {
  const { setPet } = useAuth();

  const [name, setName] = useState('');
  const [type, setType] = useState<PetType>('dog');
  const [breed, setBreed] = useState('');
  const [ageYears, setAgeYears] = useState('');
  const [ageMonths, setAgeMonths] = useState('0');
  const [gender, setGender] = useState<PetGender>('unknown');
  const [bio, setBio] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [showBreedPicker, setShowBreedPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const breeds = type === 'cat' ? CAT_BREEDS : DOG_BREEDS;
  const totalAgeMonths = (parseInt(ageYears || '0') * 12) + parseInt(ageMonths || '0');

  function toggleTag(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : prev.length < 5 ? [...prev, tag] : prev
    );
  }

  async function pickPhoto() {
    if (photos.length >= 5) { Alert.alert('Maximum 5 photos'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [4, 5], quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos(prev => [...prev, result.assets[0].uri]);
    }
  }

  function removePhoto(uri: string) {
    setPhotos(prev => prev.filter(p => p !== uri));
  }

  async function handleSubmit() {
    if (!name.trim()) { Alert.alert('Name required'); return; }
    if (totalAgeMonths <= 0) { Alert.alert('Age required', 'Please enter a valid age.'); return; }

    setLoading(true);
    try {
      // Get location
      let lat: number | undefined, lng: number | undefined, location_city: string | undefined;
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        lat = loc.coords.latitude;
        lng = loc.coords.longitude;
        const geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
        location_city = geocode[0]?.city ?? geocode[0]?.district ?? undefined;
      }

      // Create pet first (need ID for photo upload)
      const newPet = await createPet({
        name: name.trim(),
        type, breed: breed || undefined,
        age_months: totalAgeMonths,
        gender, bio: bio.trim() || undefined,
        personality_tags: selectedTags,
        photos: [], lat, lng, location_city,
      } as Parameters<typeof createPet>[0]);

      // Upload photos
      if (photos.length > 0) {
        const uploadedUrls: string[] = [];
        for (const uri of photos) {
          const compressed = await ImageManipulator.manipulateAsync(
            uri, [{ resize: { width: 800 } }], { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
          );
          const url = await uploadPetPhoto(compressed.uri, newPet.id);
          uploadedUrls.push(url);
        }
        const { updatePet } = await import('../lib/api');
        const updated = await updatePet(newPet.id, { photos: uploadedUrls });
        setPet(updated);
      } else {
        setPet(newPet);
      }
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Create Your Pet's Profile</Text>
        <Text style={styles.subheading}>Let your pet speak for themselves!</Text>

        {/* Photos */}
        <Text style={styles.label}>Photos (up to 5)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
          {photos.map((uri, i) => (
            <View key={uri} style={styles.photoWrap}>
              <Image source={{ uri }} style={styles.photo} />
              {i === 0 && <View style={styles.mainBadge}><Text style={styles.mainBadgeText}>Main</Text></View>}
              <TouchableOpacity style={styles.removePhoto} onPress={() => removePhoto(uri)}>
                <Ionicons name="close-circle" size={22} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          ))}
          {photos.length < 5 && (
            <TouchableOpacity style={styles.addPhoto} onPress={pickPhoto}>
              <Ionicons name="camera-outline" size={28} color={COLORS.muted} />
              <Text style={styles.addPhotoText}>Add Photo</Text>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* Name */}
        <Text style={styles.label}>Pet Name *</Text>
        <TextInput
          style={styles.input} value={name} onChangeText={setName}
          placeholder="What do they call you?" placeholderTextColor={COLORS.muted}
        />

        {/* Type toggle */}
        <Text style={styles.label}>I am a...</Text>
        <View style={styles.toggle}>
          {(['dog', 'cat'] as PetType[]).map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.toggleOption, type === t && styles.toggleActive]}
              onPress={() => { setType(t); setBreed(''); }}
            >
              <Text style={[styles.toggleText, type === t && styles.toggleTextActive]}>
                {t === 'dog' ? '🐶 Dog' : '🐱 Cat'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Breed */}
        <Text style={styles.label}>Breed</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowBreedPicker(!showBreedPicker)}>
          <Text style={breed ? styles.inputText : styles.placeholder}>
            {breed || 'Select breed'}
          </Text>
        </TouchableOpacity>
        {showBreedPicker && (
          <View style={styles.picker}>
            <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
              {breeds.map(b => (
                <TouchableOpacity
                  key={b} style={styles.pickerItem}
                  onPress={() => { setBreed(b); setShowBreedPicker(false); }}
                >
                  <Text style={[styles.pickerItemText, breed === b && { color: COLORS.primary }]}>{b}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Age */}
        <Text style={styles.label}>Age *</Text>
        <View style={styles.ageRow}>
          <View style={styles.ageField}>
            <TextInput
              style={styles.input} value={ageYears} onChangeText={setAgeYears}
              placeholder="0" placeholderTextColor={COLORS.muted} keyboardType="number-pad"
            />
            <Text style={styles.ageUnit}>years</Text>
          </View>
          <View style={styles.ageField}>
            <TextInput
              style={styles.input} value={ageMonths} onChangeText={setAgeMonths}
              placeholder="0" placeholderTextColor={COLORS.muted} keyboardType="number-pad"
            />
            <Text style={styles.ageUnit}>months</Text>
          </View>
        </View>

        {/* Gender */}
        <Text style={styles.label}>Gender</Text>
        <View style={styles.genderRow}>
          {(['male', 'female', 'unknown'] as PetGender[]).map(g => (
            <TouchableOpacity
              key={g}
              style={[styles.genderOption, gender === g && styles.genderActive]}
              onPress={() => setGender(g)}
            >
              <Text style={[styles.genderText, gender === g && styles.genderTextActive]}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bio */}
        <Text style={styles.label}>Bio <Text style={styles.charCount}>{bio.length}/150</Text></Text>
        <TextInput
          style={[styles.input, styles.bioInput]}
          value={bio} onChangeText={t => setBio(t.slice(0, 150))}
          placeholder="Tell us about yourself in your pet's voice..."
          placeholderTextColor={COLORS.muted}
          multiline numberOfLines={4}
        />

        {/* Personality Tags */}
        <Text style={styles.label}>Personality (up to 5)</Text>
        <View style={styles.tagsGrid}>
          {PERSONALITY_TAGS.map(tag => {
            const selected = selectedTags.includes(tag);
            return (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, selected && styles.tagActive]}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[styles.tagText, selected && styles.tagTextActive]}>{tag}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitButton, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={COLORS.white} />
            : <Text style={styles.submitText}>Create Profile 🐾</Text>
          }
        </TouchableOpacity>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  content: { padding: 24 },
  heading: { fontFamily: 'Nunito_800ExtraBold', fontSize: 26, color: COLORS.text, marginBottom: 4 },
  subheading: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.muted, marginBottom: 24 },
  label: { fontFamily: 'Nunito_700Bold', fontSize: 14, color: COLORS.text, marginBottom: 8, marginTop: 16 },
  charCount: { fontFamily: 'Nunito_400Regular', color: COLORS.muted, fontWeight: '400' },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 16, padding: 14,
    fontSize: 15, fontFamily: 'Nunito_400Regular', color: COLORS.text, backgroundColor: COLORS.white,
  },
  inputText: { fontSize: 15, fontFamily: 'Nunito_400Regular', color: COLORS.text },
  placeholder: { fontSize: 15, fontFamily: 'Nunito_400Regular', color: COLORS.muted },
  bioInput: { height: 100, textAlignVertical: 'top' },
  toggle: { flexDirection: 'row', gap: 12 },
  toggleOption: {
    flex: 1, height: 50, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white,
  },
  toggleActive: { borderColor: COLORS.primary, backgroundColor: '#FFF0F0' },
  toggleText: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: COLORS.muted },
  toggleTextActive: { color: COLORS.primary },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderOption: {
    flex: 1, height: 44, borderRadius: 50, borderWidth: 1.5, borderColor: COLORS.border,
    justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white,
  },
  genderActive: { borderColor: COLORS.primary, backgroundColor: '#FFF0F0' },
  genderText: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, color: COLORS.muted },
  genderTextActive: { color: COLORS.primary },
  ageRow: { flexDirection: 'row', gap: 12 },
  ageField: { flex: 1 },
  ageUnit: { fontFamily: 'Nunito_400Regular', fontSize: 12, color: COLORS.muted, marginTop: 4, textAlign: 'center' },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white,
  },
  tagActive: { borderColor: COLORS.primary, backgroundColor: '#FFF0F0' },
  tagText: { fontFamily: 'Nunito_600SemiBold', fontSize: 13, color: COLORS.muted },
  tagTextActive: { color: COLORS.primary },
  photoRow: { marginBottom: 4 },
  photoWrap: { marginRight: 10, position: 'relative' },
  photo: { width: 90, height: 110, borderRadius: 16 },
  mainBadge: {
    position: 'absolute', bottom: 6, left: 6, right: 6,
    backgroundColor: COLORS.primary, borderRadius: 8, paddingVertical: 2, alignItems: 'center',
  },
  mainBadgeText: { fontFamily: 'Nunito_700Bold', fontSize: 10, color: COLORS.white },
  removePhoto: { position: 'absolute', top: -6, right: -6 },
  addPhoto: {
    width: 90, height: 110, borderRadius: 16, borderWidth: 1.5,
    borderColor: COLORS.border, borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white,
  },
  addPhotoText: { fontFamily: 'Nunito_400Regular', fontSize: 11, color: COLORS.muted, marginTop: 4 },
  picker: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 16,
    backgroundColor: COLORS.white, marginTop: 4,
  },
  pickerItem: { padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  pickerItemText: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.text },
  submitButton: {
    height: 56, borderRadius: 50, backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center', marginTop: 28,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  submitText: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.white },
});
