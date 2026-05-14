import React, { useMemo } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../components/ScreenWrapper';
import { useRevisionStore } from '../../stores/revisionStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today, formatDate } from '../../utils/dates';

export default function TopicDetailScreen({ route }: any) {
  const c = useColors();
  const styles = useStyles((c) => ({
    center: { flex: 1, justifyContent: 'center' as const, alignItems: 'center' as const },
    notFound: { color: c.onSurfaceVariant, fontSize: 16 },
    header: { padding: 20, borderBottomWidth: 1, borderBottomColor: c.outlineVariant },
    subject: { fontSize: 14, color: c.primary, fontWeight: '700' as const },
    topicName: { fontSize: 24, fontWeight: '800' as const, color: c.onSurface, marginTop: 4 },
    chapter: { fontSize: 15, color: c.onSurfaceVariant, marginTop: 4 },
    infoRow: { flexDirection: 'row' as const, gap: 20, padding: 16 },
    infoText: { color: c.onSurfaceVariant, fontSize: 13 },
    sectionTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, paddingHorizontal: 16, paddingTop: 8 },
    timelineItem: { flexDirection: 'row' as const, marginBottom: 4 },
    timelineLeft: { width: 30, alignItems: 'center' as const },
    line: { width: 2, flex: 1, marginTop: 2 },
    timelineContent: { flex: 1, paddingLeft: 10, paddingBottom: 8 },
    revisionCard: { backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 14, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
    revisionDate: { color: c.onSurface, fontSize: 14, fontWeight: '600' as const },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusText: { fontSize: 12, fontWeight: '700' as const },
  }));
  const { topicId } = route.params;
  const { topics } = useRevisionStore();

  const topic = topics.find((t) => t.id === topicId);
  if (!topic) {
    return (
      <ScreenWrapper>
        <View style={styles.center}><Text style={styles.notFound}>Topic not found</Text></View>
      </ScreenWrapper>
    );
  }

  const revisionDates: string[] = JSON.parse(topic.revision_dates);
  const completedDates: string[] = JSON.parse(topic.completed_dates);
  const pushedDates: string[] = JSON.parse(topic.pushed_dates);
  const cycle: number[] = JSON.parse(topic.repetition_cycle);

  const statusForDate = (date: string) => {
    if (completedDates.includes(date)) return { label: 'Done', color: c.done, icon: 'checkmark-circle' as const };
    if (pushedDates.includes(date)) return { label: 'Pushed', color: c.pushed, icon: 'time-outline' as const };
    if (date < today()) return { label: 'Overdue', color: c.overdue, icon: 'alert-circle' as const };
    return { label: 'Pending', color: c.pending, icon: 'ellipse-outline' as const };
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.subject}>{topic.subject}</Text>
        <Text style={styles.topicName}>{topic.topic}</Text>
        <Text style={styles.chapter}>{topic.chapter}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoText}>Cycle: {cycle.join(', ')} days</Text>
        <Text style={styles.infoText}>Added: {formatDate(topic.added_date)}</Text>
      </View>

      <Text style={styles.sectionTitle}>Revision Timeline</Text>

      <FlatList
        data={revisionDates}
        keyExtractor={(item) => item}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item, index }) => {
          const status = statusForDate(item);
          return (
            <View style={styles.timelineItem}>
              <View style={styles.timelineLeft}>
                <Ionicons name={status.icon} size={22} color={status.color} />
                {index < revisionDates.length - 1 && (
                  <View style={[styles.line, { backgroundColor: status.color + '40' }]} />
                )}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.revisionCard}>
                  <Text style={styles.revisionDate}>
                    Revision {index + 1}: {formatDate(item)}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: status.color + '20' }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>
              </View>
            </View>
          );
        }}
      />
    </ScreenWrapper>
  );
}

