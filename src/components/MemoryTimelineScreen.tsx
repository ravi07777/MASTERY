import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from './ScreenWrapper';
import { useMemoryStore } from '../stores/memoryStore';
import { useColors } from '../utils/colors';
import { useStyles } from '../theme/useStyles';
import { formatDateTime } from '../utils/dates';

const SECTIONS = ['All', 'QuickNotes', 'SpacedRepetition', 'StudyLog', 'ReadSkill', 'TimeLogger', 'HabitTracker', 'Insights'];

export default function MemoryTimelineScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface, marginBottom: 12 },
    filterList: { maxHeight: 44, marginBottom: 8 },
    filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: c.surfaceVariant, marginRight: 8 },
    filterChipActive: { backgroundColor: c.primary },
    filterText: { color: c.onSurfaceVariant, fontSize: 13, fontWeight: '600' as const },
    filterTextActive: { color: c.onPrimary },
    card: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 14, marginBottom: 8 },
    cardHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, marginBottom: 6 },
    sectionLabel: { color: c.primary, fontWeight: '700' as const, fontSize: 12 },
    eventType: { color: c.onSurfaceVariant, fontSize: 12, backgroundColor: c.background, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    time: { marginLeft: 'auto' as const, color: c.onSurfaceVariant, fontSize: 11 },
    summary: { color: c.onSurface, fontSize: 14, lineHeight: 20 },
    empty: { alignItems: 'center' as const, marginTop: 60 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
  }));
  const { entries, loadEntries } = useMemoryStore();
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    loadEntries();
  }, []);

  const filtered = filter === 'All'
    ? entries
    : entries.filter((e) => e.section === filter);

  const getIcon = (section: string) => {
    const icons: Record<string, string> = {
      QuickNotes: 'document-text',
      SpacedRepetition: 'sync',
      StudyLog: 'book',
      ReadSkill: 'bulb',
      TimeLogger: 'time',
      HabitTracker: 'checkbox',
      Insights: 'analytics',
    };
    return icons[section] || 'ellipse';
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Memory Timeline</Text>
      </View>

      <FlatList
        horizontal
        data={SECTIONS}
        showsHorizontalScrollIndicator={false}
        style={styles.filterList}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterChip, filter === item && styles.filterChipActive]}
            onPress={() => setFilter(item)}
          >
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
              {item === 'All' ? 'All' : item.replace(/([A-Z])/g, ' $1').trim()}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item}
      />

      <FlatList
        data={filtered}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name={getIcon(item.section) as any} size={18} color={c.primary} />
              <Text style={styles.sectionLabel}>{item.section}</Text>
              <Text style={styles.eventType}>{item.event_type}</Text>
              <Text style={styles.time}>{formatDateTime(item.created_at)}</Text>
            </View>
            <Text style={styles.summary}>{item.summary}</Text>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={48} color={c.onSurfaceVariant} />
            <Text style={styles.emptyText}>No memory entries yet</Text>
          </View>
        }
      />
    </ScreenWrapper>
  );
}
