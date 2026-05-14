import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenWrapper from '../../components/ScreenWrapper';
import CalendarView from '../../components/CalendarView';
import { useStudyLogStore } from '../../stores/studyLogStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today, formatDate } from '../../utils/dates';

export default function StudyLogScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    tabs: { flexDirection: 'row' as const, marginHorizontal: 16, marginVertical: 8, backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 4 },
    tab: { flex: 1, padding: 8, alignItems: 'center' as const, borderRadius: 8 },
    activeTab: { backgroundColor: c.primary },
    tabText: { color: c.onSurfaceVariant, fontWeight: '600' as const, fontSize: 11 },
    activeTabText: { color: c.onPrimary },
    card: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 16, marginBottom: 8, flexDirection: 'row' as const, alignItems: 'center' as const },
    cardSubject: { fontSize: 12, color: c.primary, fontWeight: '700' as const },
    cardTitle: { fontSize: 16, fontWeight: '600' as const, color: c.onSurface, marginTop: 2 },
    cardTime: { fontSize: 12, color: c.onSurfaceVariant, marginTop: 4 },
    cardActions: { flexDirection: 'row' as const, gap: 12, alignItems: 'center' as const },
    markDoneBtn: { backgroundColor: c.success, width: 36, height: 36, borderRadius: 18, justifyContent: 'center' as const, alignItems: 'center' as const },
    revisionBtn: { padding: 8 },
    addForm: { position: 'absolute' as const, bottom: 20, left: 16, right: 16, backgroundColor: c.surfaceVariant, borderRadius: 16, padding: 16, elevation: 8 },
    input: { backgroundColor: c.background, borderRadius: 10, padding: 12, fontSize: 15, color: c.onSurface, marginBottom: 8 },
    addBtn: { flex: 1, backgroundColor: c.primary, borderRadius: 10, padding: 12, alignItems: 'center' as const },
    btnText: { color: '#FFFFFF', fontWeight: '700' as const },
    floatingAdd: { position: 'absolute' as const, right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: c.primary, justifyContent: 'center' as const, alignItems: 'center' as const, elevation: 8 },
    empty: { alignItems: 'center' as const, marginTop: 60 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
    sectionTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginBottom: 12 },
    statsCard: { backgroundColor: c.surfaceVariant, borderRadius: 16, padding: 20 },
    statsTitle: { fontSize: 20, fontWeight: '700' as const, color: c.onSurface, marginBottom: 12 },
    statsBig: { fontSize: 32, fontWeight: '800' as const, color: c.primary, marginBottom: 16 },
    statRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.outlineVariant },
    statLabel: { color: c.onSurface, fontSize: 15 },
    statValue: { color: c.onSurfaceVariant, fontWeight: '600' as const },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center' as const, alignItems: 'center' as const },
    modalContent: { backgroundColor: c.surfaceVariant, borderRadius: 20, padding: 24, width: '80%' as const },
    modalTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginBottom: 16, textAlign: 'center' as const },
    modalInput: { backgroundColor: c.background, borderRadius: 12, padding: 14, fontSize: 18, color: c.onSurface, textAlign: 'center' as const, marginBottom: 16 },
    modalBtn: { flex: 1, backgroundColor: c.primary, borderRadius: 10, padding: 14, alignItems: 'center' as const },
  }));
  const nav = useNavigation<any>();
  const {
    planItems, doneItems, loadPlan, loadDone,
    addPlanItem, deletePlanItem, markDone, getDoneForDate, getWeeklyHours,
  } = useStudyLogStore();
  const [tab, setTab] = useState<'plan' | 'done' | 'calendar' | 'stats'>('plan');
  const [showAdd, setShowAdd] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newEst, setNewEst] = useState('');
  const [selectedDate, setSelectedDate] = useState(today());
  const [markModal, setMarkModal] = useState<{ planId: string; minutes: string } | null>(null);

  useEffect(() => {
    loadPlan();
    loadDone();
  }, []);

  const weeklyHours = getWeeklyHours();

  const handleAddPlan = async () => {
    if (!newSubject.trim() || !newTopic.trim()) return;
    await addPlanItem(newSubject.trim(), newTopic.trim(), parseInt(newEst) || 0);
    setNewSubject('');
    setNewTopic('');
    setNewEst('');
    setShowAdd(false);
  };

  const handleDoneMark = (planId: string) => {
    setMarkModal({ planId, minutes: '' });
  };

  const confirmMarkDone = async () => {
    if (!markModal) return;
    await markDone(markModal.planId, parseInt(markModal.minutes) || 0);
    setMarkModal(null);
  };

  const handleAddToRevision = (item: { subject: string; topic: string }) => {
    nav.navigate('SpacedRepetition', {
      screen: 'AddTopic',
      params: { prefill: { subject: item.subject, topic: item.topic } },
    });
  };

  const markedDates: Record<string, any> = {};
  doneItems.forEach((d) => {
    markedDates[d.date] = {
      marked: true,
      dotColor: c.success,
    };
  });

  const doneForSelected = getDoneForDate(selectedDate);

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Study Log</Text>
      </View>

      <View style={styles.tabs}>
        {[
          { key: 'plan', label: `Plan (${planItems.length})` },
          { key: 'done', label: `Done (${doneItems.length})` },
          { key: 'calendar', label: 'Calendar' },
          { key: 'stats', label: 'Stats' },
        ].map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.activeTab]}
            onPress={() => setTab(t.key as any)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.activeTabText]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'plan' && (
        <View style={{ flex: 1 }}>
          <FlatList
            data={planItems}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardSubject}>{item.subject}</Text>
                  <Text style={styles.cardTitle}>{item.topic}</Text>
                  {item.estimated_minutes > 0 && (
                    <Text style={styles.cardTime}>{item.estimated_minutes} min</Text>
                  )}
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.markDoneBtn}
                    onPress={() => handleDoneMark(item.id)}
                  >
                    <Ionicons name="checkmark" size={20} color={c.white} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deletePlanItem(item.id)}>
                    <Ionicons name="trash-outline" size={18} color={c.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="book-outline" size={48} color={c.textMuted} />
                <Text style={styles.emptyText}>No study plan items</Text>
              </View>
            }
          />
          {showAdd && (
            <View style={styles.addForm}>
              <TextInput
                style={styles.input}
                value={newSubject}
                onChangeText={setNewSubject}
                placeholder="Subject"
                placeholderTextColor={c.textMuted}
              />
              <TextInput
                style={styles.input}
                value={newTopic}
                onChangeText={setNewTopic}
                placeholder="Topic"
                placeholderTextColor={c.textMuted}
              />
              <TextInput
                style={styles.input}
                value={newEst}
                onChangeText={setNewEst}
                placeholder="Est. minutes"
                placeholderTextColor={c.textMuted}
                keyboardType="numeric"
              />
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                <TouchableOpacity style={styles.addBtn} onPress={handleAddPlan}>
                  <Text style={styles.btnText}>Add</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.addBtn, { backgroundColor: c.textMuted }]}
                  onPress={() => setShowAdd(false)}
                >
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          {!showAdd && (
            <TouchableOpacity
              style={styles.floatingAdd}
              onPress={() => setShowAdd(true)}
            >
              <Ionicons name="add" size={28} color={c.white} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {tab === 'done' && (
        <FlatList
          data={doneItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardSubject}>{item.subject}</Text>
                <Text style={styles.cardTitle}>{item.topic}</Text>
                <Text style={styles.cardTime}>
                  {item.actual_minutes} min · {formatDate(item.date)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.revisionBtn}
                onPress={() => handleAddToRevision(item)}
              >
                <Ionicons name="sync" size={18} color={c.primaryLight} />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="time-outline" size={48} color={c.textMuted} />
              <Text style={styles.emptyText}>No study sessions logged</Text>
            </View>
          }
        />
      )}

      {tab === 'calendar' && (
        <ScrollView style={{ flex: 1 }}>
          <CalendarView
            markedDates={markedDates}
            onDayPress={(day) => setSelectedDate(day.dateString)}
          />
          <View style={{ padding: 16 }}>
            <Text style={styles.sectionTitle}>Studied on {formatDate(selectedDate)}</Text>
            {doneForSelected.map((d) => (
              <View key={d.id} style={styles.card}>
                <Text style={styles.cardSubject}>{d.subject}</Text>
                <Text style={styles.cardTitle}>{d.topic}</Text>
                <Text style={styles.cardTime}>{d.actual_minutes} min</Text>
              </View>
            ))}
            {doneForSelected.length === 0 && (
              <Text style={styles.emptyText}>No study entries for this date</Text>
            )}
          </View>
        </ScrollView>
      )}

      {tab === 'stats' && (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Weekly Summary</Text>
            <Text style={styles.statsBig}>
              {weeklyHours.total.toFixed(1)} hours studied
            </Text>
            {Object.entries(weeklyHours.breakdown).map(([subject, hours]) => (
              <View key={subject} style={styles.statRow}>
                <Text style={styles.statLabel}>{subject}</Text>
                <Text style={styles.statValue}>{(hours / 60).toFixed(1)}h</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      <Modal
        visible={markModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMarkModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Time spent (minutes)</Text>
            <TextInput
              style={styles.modalInput}
              value={markModal?.minutes ?? ''}
              onChangeText={(t) => setMarkModal((prev) => prev ? { ...prev, minutes: t } : null)}
              placeholder="Enter minutes"
              placeholderTextColor={c.textMuted}
              keyboardType="numeric"
              autoFocus
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={styles.modalBtn} onPress={confirmMarkDone}>
                <Text style={styles.btnText}>Done</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: c.textMuted }]}
                onPress={() => setMarkModal(null)}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

