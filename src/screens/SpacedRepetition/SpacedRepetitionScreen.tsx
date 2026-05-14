import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenWrapper from '../../components/ScreenWrapper';
import SearchBar from '../../components/SearchBar';
import CalendarView from '../../components/CalendarView';
import TagBadge from '../../components/TagBadge';
import FAB from '../../components/FAB';
import { useRevisionStore, RevisionTopic } from '../../stores/revisionStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today, formatDate } from '../../utils/dates';

export default function SpacedRepetitionScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    subtitle: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 2 },
    tabs: { flexDirection: 'row' as const, marginHorizontal: 16, marginVertical: 8, backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 4 },
    tab: { flex: 1, padding: 10, alignItems: 'center' as const, borderRadius: 8 },
    activeTab: { backgroundColor: c.primary },
    tabText: { color: c.onSurfaceVariant, fontWeight: '600' as const, fontSize: 13 },
    activeTabText: { color: c.onPrimary },
    topicCard: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 16, marginBottom: 10 },
    topicHeader: { flexDirection: 'row' as const, marginBottom: 8 },
    topicSubject: { fontSize: 13, color: c.primary, fontWeight: '700' as const },
    topicName: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginTop: 2 },
    topicChapter: { fontSize: 13, color: c.onSurfaceVariant, marginTop: 2 },
    statusRow: { flexDirection: 'row' as const, gap: 6, alignItems: 'center' as const, marginBottom: 10 },
    statusDot: { width: 12, height: 12, borderRadius: 6 },
    moreDots: { color: c.onSurfaceVariant, fontSize: 12 },
    actions: { flexDirection: 'row' as const, gap: 10 },
    doneBtn: { flex: 1, backgroundColor: c.success, borderRadius: 10, padding: 12, alignItems: 'center' as const },
    pushBtn: { flex: 1, backgroundColor: c.warning, borderRadius: 10, padding: 12, alignItems: 'center' as const },
    btnText: { color: '#FFFFFF', fontWeight: '700' as const, fontSize: 13 },
    overdueBanner: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, backgroundColor: c.error + '20', borderRadius: 10, padding: 12, marginBottom: 12 },
    overdueText: { color: c.error, fontWeight: '600' as const },
    empty: { alignItems: 'center' as const, marginTop: 60 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
    sectionTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginBottom: 12 },
  }));
  const nav = useNavigation<any>();
  const {
    topics, loadTopics, getTopicsDueToday, getOverdueTopics,
    markRevisionDone, pushToTomorrow, deleteTopic, searchTopics,
  } = useRevisionStore();
  const [view, setView] = useState<'today' | 'calendar' | 'search'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(today());

  useEffect(() => {
    loadTopics();
  }, []);

  const dueToday = getTopicsDueToday();
  const overdue = getOverdueTopics();

  const markedDates: Record<string, any> = {};
  topics.forEach((topic) => {
    const dates: string[] = JSON.parse(topic.revision_dates);
    const completed: string[] = JSON.parse(topic.completed_dates);
    dates.forEach((d) => {
      if (!markedDates[d]) markedDates[d] = { dots: [] };
      markedDates[d].dots.push({
        key: topic.id,
        color: completed.includes(d) ? c.success : c.primary,
      });
    });
  });

  const searchResults = searchQuery.trim()
    ? searchTopics(searchQuery)
    : [];

  const renderTopicCard = (topic: RevisionTopic, showActions = true) => {
    const dates: string[] = JSON.parse(topic.revision_dates);
    const completed: string[] = JSON.parse(topic.completed_dates);
    const pushed: string[] = JSON.parse(topic.pushed_dates);

    return (
      <TouchableOpacity
        key={topic.id}
        style={styles.topicCard}
        onPress={() => nav.navigate('TopicDetail', { topicId: topic.id })}
        activeOpacity={0.7}
      >
        <View style={styles.topicHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.topicSubject}>{topic.subject}</Text>
            <Text style={styles.topicName}>{topic.topic}</Text>
            <Text style={styles.topicChapter}>{topic.chapter}</Text>
          </View>
          <TouchableOpacity onPress={() => {
            Alert.alert('Delete Topic', 'Delete this revision topic?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: () => deleteTopic(topic.id) },
            ]);
          }}>
            <Ionicons name="trash-outline" size={18} color={c.danger} />
          </TouchableOpacity>
        </View>

        <View style={styles.statusRow}>
          {dates.slice(0, 5).map((d, i) => {
            const status = completed.includes(d) ? 'done'
              : pushed.includes(d) ? 'pushed'
              : d < today() ? 'overdue'
              : 'pending';
            return (
              <View
                key={i}
                style={[
                  styles.statusDot,
                  { backgroundColor: status === 'done' ? c.done
                    : status === 'overdue' ? c.overdue
                    : status === 'pushed' ? c.pushed
                    : c.pending },
                ]}
              />
            );
          })}
          {dates.length > 5 && (
            <Text style={styles.moreDots}>+{dates.length - 5}</Text>
          )}
        </View>

        {showActions && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => markRevisionDone(topic.id, today())}
            >
              <Text style={styles.btnText}>Mark Done</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.pushBtn}
              onPress={() => pushToTomorrow(topic.id, today())}
            >
              <Text style={styles.btnText}>Push → Tomorrow</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Spaced Repetition</Text>
        <Text style={styles.subtitle}>{topics.length} topics</Text>
      </View>

      <View style={styles.tabs}>
        {['today', 'calendar', 'search'].map((v) => (
          <TouchableOpacity
            key={v}
            style={[styles.tab, view === v && styles.activeTab]}
            onPress={() => setView(v as any)}
          >
            <Text style={[styles.tabText, view === v && styles.activeTabText]}>
              {v === 'today' ? `Today (${dueToday.length})` : v === 'calendar' ? 'Calendar' : 'Search'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === 'today' && (
        <FlatList
          data={dueToday}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => renderTopicCard(item)}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListHeaderComponent={
            overdue.length > 0 ? (
              <View style={styles.overdueBanner}>
                <Ionicons name="alert-circle" size={20} color={c.overdue} />
                <Text style={styles.overdueText}>
                  {overdue.length} overdue revision{overdue.length > 1 ? 's' : ''}
                </Text>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="checkmark-circle" size={48} color={c.success} />
              <Text style={styles.emptyText}>All caught up! No revisions due today.</Text>
            </View>
          }
        />
      )}

      {view === 'calendar' && (
        <ScrollView style={{ flex: 1 }}>
          <CalendarView
            markedDates={markedDates}
            onDayPress={(day) => setSelectedDate(day.dateString)}
          />
          <View style={{ padding: 16 }}>
            <Text style={styles.sectionTitle}>
              Due on {formatDate(selectedDate)}
            </Text>
            {topics.filter((t) => {
              const dates: string[] = JSON.parse(t.revision_dates);
              return dates.includes(selectedDate);
            }).map((t) => renderTopicCard(t, false))}
          </View>
        </ScrollView>
      )}

      {view === 'search' && (
        <View style={{ flex: 1 }}>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search subject/chapter/topic..." />
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => renderTopicCard(item, false)}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            ListEmptyComponent={
              searchQuery.trim() ? (
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>No topics found</Text>
                </View>
              ) : null
            }
          />
        </View>
      )}

      <FAB onPress={() => nav.navigate('AddTopic')} />
    </ScreenWrapper>
  );
}

