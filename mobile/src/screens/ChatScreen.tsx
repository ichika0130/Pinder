import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, Image,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { COLORS } from '../constants';
import { getMessages, sendMessage } from '../lib/api';
import { supabase } from '../lib/supabase';
import { Message, RootStackParamList } from '../lib/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

export default function ChatScreen({ route, navigation }: Props) {
  const { matchId, otherPet, myPetId } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    loadMessages();

    // Subscribe to realtime
    const channel = supabase
      .channel(`messages:${matchId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new as Message]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [matchId]);

  async function loadMessages() {
    try {
      const { messages: msgs } = await getMessages(matchId);
      setMessages(msgs);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    const content = text.trim();
    if (!content || sending) return;
    setText('');
    setSending(true);
    try {
      await sendMessage(matchId, myPetId, content);
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (messages.length > 0) listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerPetInfo}>
          {otherPet.photos?.[0]
            ? <Image source={{ uri: otherPet.photos[0] }} style={styles.headerAvatar} />
            : <View style={[styles.headerAvatar, { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#fff', fontFamily: 'Nunito_700Bold', fontSize: 18 }}>{otherPet.name[0]}</Text>
              </View>
          }
          <Text style={styles.headerName}>{otherPet.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.playdateBtn}
          onPress={() => navigation.navigate('Playdates' as never)}
        >
          <Text style={styles.playdateBtnText}>Playdate</Text>
        </TouchableOpacity>
      </View>

      {loading
        ? <View style={styles.loadingWrap}><ActivityIndicator color={COLORS.primary} /></View>
        : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={m => m.id}
            contentContainerStyle={styles.messageList}
            renderItem={({ item }) => {
              const isMine = item.sender_pet_id === myPetId;
              return (
                <View style={[styles.messageRow, isMine && styles.messageRowMine]}>
                  {!isMine && (
                    <View style={styles.senderAvatar}>
                      {otherPet.photos?.[0]
                        ? <Image source={{ uri: otherPet.photos[0] }} style={styles.smallAvatar} />
                        : <View style={[styles.smallAvatar, { backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' }]}>
                            <Text style={{ color: '#fff', fontFamily: 'Nunito_700Bold' }}>{otherPet.name[0]}</Text>
                          </View>
                      }
                    </View>
                  )}
                  <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
                    <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>
                      {item.content}
                    </Text>
                    <Text style={[styles.bubbleTime, isMine && { color: 'rgba(255,255,255,0.7)' }]}>
                      {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Text style={styles.emptyChatText}>Say hello to {otherPet.name}! 🐾</Text>
              </View>
            }
          />
        )
      }

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.chatInput}
            value={text}
            onChangeText={setText}
            placeholder="Bark something..."
            placeholderTextColor={COLORS.muted}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
          >
            <Ionicons name="send" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12,
    paddingVertical: 12, backgroundColor: COLORS.white, borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerPetInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 8 },
  headerAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  headerName: { fontFamily: 'Nunito_700Bold', fontSize: 17, color: COLORS.text },
  playdateBtn: {
    backgroundColor: COLORS.secondary, paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20,
  },
  playdateBtnText: { fontFamily: 'Nunito_700Bold', fontSize: 13, color: COLORS.white },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  messageList: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
  messageRowMine: { justifyContent: 'flex-end' },
  senderAvatar: { marginRight: 8 },
  smallAvatar: { width: 32, height: 32, borderRadius: 16 },
  bubble: {
    maxWidth: '72%', padding: 12, borderRadius: 20,
    borderBottomLeftRadius: 4,
  },
  bubbleMine: {
    backgroundColor: COLORS.primary, borderRadius: 20, borderBottomRightRadius: 4,
  },
  bubbleOther: { backgroundColor: COLORS.white },
  bubbleText: { fontFamily: 'Nunito_400Regular', fontSize: 15, color: COLORS.text, lineHeight: 22 },
  bubbleTextMine: { color: COLORS.white },
  bubbleTime: { fontFamily: 'Nunito_400Regular', fontSize: 11, color: COLORS.muted, marginTop: 4 },
  emptyChat: { flex: 1, alignItems: 'center', marginTop: 60 },
  emptyChatText: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, color: COLORS.muted },
  inputRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
  },
  chatInput: {
    flex: 1, minHeight: 44, maxHeight: 120, borderRadius: 22,
    borderWidth: 1.5, borderColor: COLORS.border, paddingHorizontal: 16,
    paddingVertical: 10, fontSize: 15, fontFamily: 'Nunito_400Regular',
    color: COLORS.text, backgroundColor: COLORS.background,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
});
