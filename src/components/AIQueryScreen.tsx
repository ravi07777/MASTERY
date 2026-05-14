import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from './ScreenWrapper';
import { useMemoryStore } from '../stores/memoryStore';
import { queryMemory } from '../api/deepseek';
import { useColors } from '../utils/colors';
import { useStyles } from '../theme/useStyles';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIQueryScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    subtitle: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 2, marginBottom: 8 },
    suggestions: { marginBottom: 20 },
    suggestTitle: { color: c.onSurfaceVariant, fontSize: 15, fontWeight: '600' as const, marginBottom: 10 },
    suggestionChip: { backgroundColor: c.surfaceVariant, borderRadius: 10, padding: 12, marginBottom: 8 },
    suggestionText: { color: c.primary, fontSize: 14 },
    userMsg: { backgroundColor: c.primary, alignSelf: 'flex-end' as const, borderBottomRightRadius: 4 },
    assistantMsg: { backgroundColor: c.surfaceVariant, alignSelf: 'flex-start' as const, borderBottomLeftRadius: 4 },
    msgBubble: { maxWidth: '80%' as const, marginBottom: 12, padding: 14, borderRadius: 16 },
    msgText: { fontSize: 15, lineHeight: 20 },
    userMsgText: { color: '#FFFFFF' },
    assistantMsgText: { color: c.onSurface },
    loadingBubble: { flexDirection: 'row' as const, gap: 8, backgroundColor: c.surfaceVariant, alignSelf: 'flex-start' as const, padding: 14, borderRadius: 16, marginBottom: 12, alignItems: 'center' as const },
    loadingText: { color: c.onSurfaceVariant, fontSize: 14 },
    inputBar: { flexDirection: 'row' as const, padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: c.outlineVariant, backgroundColor: c.background },
    textInput: { flex: 1, backgroundColor: c.surfaceVariant, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, color: c.onSurface, fontSize: 15 },
    sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.primary, justifyContent: 'center' as const, alignItems: 'center' as const },
  }));
  const { getEntriesForQuery } = useMemoryStore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const entries = await getEntriesForQuery(30);
      const memoryData = JSON.stringify(
        entries.map((e) => ({
          date: e.date,
          section: e.section,
          event: e.event_type,
          summary: e.summary,
        }))
      );
      const response = await queryMemory(input.trim(), memoryData);
      setMessages((prev) => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Sorry, I couldn\'t process that query. Please check your API key.' },
      ]);
    }
    setLoading(false);
  };

  return (
    <ScreenWrapper>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Memory Query</Text>
          <Text style={styles.subtitle}>Ask anything about your productivity</Text>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
          {messages.length === 0 && (
            <View style={styles.suggestions}>
              <Text style={styles.suggestTitle}>Try asking:</Text>
              {[
                'How many hours did I study this week?',
                'What habits did I miss most this month?',
                'How much time did I waste last week?',
                'What was my most productive day?',
              ].map((q) => (
                <TouchableOpacity key={q} style={styles.suggestionChip} onPress={() => setInput(q)}>
                  <Text style={styles.suggestionText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {messages.map((msg, idx) => (
            <View key={idx} style={[styles.msgBubble, msg.role === 'user' ? styles.userMsg : styles.assistantMsg]}>
              <Text style={[styles.msgText, msg.role === 'user' ? styles.userMsgText : styles.assistantMsgText]}>
                {msg.content}
              </Text>
            </View>
          ))}

          {loading && (
            <View style={styles.loadingBubble}>
              <ActivityIndicator color={c.primary} />
              <Text style={styles.loadingText}>Thinking...</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder="Ask about your data..."
            placeholderTextColor={c.onSurfaceVariant}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={loading}>
            <Ionicons name="send" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}
