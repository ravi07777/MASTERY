import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from './ScreenWrapper';
import { useMemoryStore } from '../stores/memoryStore';
import { generateWeeklySnapshot } from '../api/deepseek';
import { useStudyLogStore } from '../stores/studyLogStore';
import { useHabitStore } from '../stores/habitStore';
import { useRevisionStore } from '../stores/revisionStore';
import { useColors } from '../utils/colors';
import { useStyles } from '../theme/useStyles';
import { weekStart, weekEnd, formatDate } from '../utils/dates';

export default function MemoryArchiveScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    subtitle: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 2, marginBottom: 12 },
    generateBtn: { flexDirection: 'row' as const, backgroundColor: c.primary, borderRadius: 12, padding: 14, marginHorizontal: 16, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 8, marginBottom: 8 },
    generateText: { color: '#FFFFFF', fontWeight: '700' as const },
    snapshotCard: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 16, marginBottom: 10 },
    weekRange: { fontSize: 15, fontWeight: '700' as const, color: c.primary, marginBottom: 8 },
    snapshotText: { color: c.onSurface, fontSize: 14, lineHeight: 20 },
    snapshotDate: { color: c.onSurfaceVariant, fontSize: 11, marginTop: 8 },
    empty: { alignItems: 'center' as const, marginTop: 60 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
  }));
  const { snapshots, loadSnapshots, addSnapshot } = useMemoryStore();
  const { doneItems } = useStudyLogStore();
  const { habits, logs: habitLogs } = useHabitStore();
  const { topics } = useRevisionStore();
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadSnapshots();
  }, []);

  const handleGenerateWeekly = async () => {
    setGenerating(true);
    try {
      const start = weekStart();
      const end = weekEnd();
      const weekDone = doneItems.filter((d) => d.date >= start && d.date <= end);
      const totalStudy = weekDone.reduce((s, d) => s + d.actual_minutes, 0) / 60;
      const totalRevDue = topics.reduce((sum, t) => {
        const dates: string[] = JSON.parse(t.revision_dates);
        const completed: string[] = JSON.parse(t.completed_dates);
        const due = dates.filter((d) => d >= start && d <= end);
        const done = completed.filter((d) => d >= start && d <= end);
        return sum + (due.length > 0 ? done.length / due.length : 0);
      }, 0);
      const topicCount = topics.length;
      const weekData = `Week: ${formatDate(start)} - ${formatDate(end)}\nStudy hours: ${totalStudy.toFixed(1)}\nRevision topics: ${topicCount}\nHabits tracked: ${habits.length}`;
      const summary = await generateWeeklySnapshot(weekData);
      await addSnapshot(start, end, summary);
    } catch (err) {}
    setGenerating(false);
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Memory Archive</Text>
        <Text style={styles.subtitle}>Weekly snapshots of your productivity</Text>
      </View>

      <TouchableOpacity style={[styles.generateBtn, generating && { opacity: 0.6 }]} onPress={handleGenerateWeekly} disabled={generating}>
        {generating ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Ionicons name="add-circle" size={20} color="#FFFFFF" />
            <Text style={styles.generateText}>Generate This Week's Snapshot</Text>
          </>
        )}
      </TouchableOpacity>

      <FlatList
        data={snapshots}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={styles.snapshotCard}>
            <Text style={styles.weekRange}>{formatDate(item.week_start)} - {formatDate(item.week_end)}</Text>
            <Text style={styles.snapshotText}>{item.summary}</Text>
            <Text style={styles.snapshotDate}>Generated {formatDate(item.created_at)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="archive-outline" size={48} color={c.onSurfaceVariant} />
            <Text style={styles.emptyText}>No weekly snapshots yet</Text>
          </View>
        }
      />
    </ScreenWrapper>
  );
}
