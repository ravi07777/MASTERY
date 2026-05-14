import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../components/ScreenWrapper';
import { useHabitStore, Habit } from '../../stores/habitStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today, formatDate } from '../../utils/dates';

const SCREEN_WIDTH = Dimensions.get('window').width;
const EMOJIS = ['📌', '📚', '💪', '🧠', '🏃', '🎯', '✍️', '📖', '🎨', '🧘', '💧', '🥗', '🫀', '🌅', '🌙', '🎵'];
const COLORS = ['#7C3AED', '#3B82F6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#F97316'];

function getStreakBar(current: number, longest: number) {
  const pct = longest > 0 ? current / longest : 0;
  return pct;
}

export default function HabitTrackerScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    subtitle: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 2 },
    card: {
      backgroundColor: c.surfaceVariant,
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    iconWrap: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center' as const, alignItems: 'center' as const },
    habitName: { fontSize: 17, fontWeight: '700' as const, color: c.onSurface },
    habitStreak: { fontSize: 12, color: c.warning, marginTop: 2 },
    checkOuter: {
      width: 44, height: 44, borderRadius: 22,
      borderWidth: 2.5, justifyContent: 'center' as const, alignItems: 'center' as const,
    },
    checkInner: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center' as const, alignItems: 'center' as const },
    detailIcon: { fontSize: 48 },
    detailName: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    statCard: {
      flex: 1, backgroundColor: c.surface, borderRadius: 14, padding: 14, alignItems: 'center' as const, borderWidth: 1, borderColor: c.outlineVariant,
    },
    statNum: { fontSize: 26, fontWeight: '800' as const, color: c.onSurface },
    statLabel: { fontSize: 11, color: c.onSurfaceVariant, marginTop: 4, textAlign: 'center' as const },
    weekDay: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center' as const, alignItems: 'center' as const },
    weekDayText: { fontSize: 13, fontWeight: '700' as const },
    sectionTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginBottom: 12, marginTop: 16 },
    chipRow: { flexDirection: 'row' as const, gap: 8, marginBottom: 16, flexWrap: 'wrap' as const },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: c.surfaceVariant },
    chipActive: { backgroundColor: c.primary },
    chipText: { color: c.onSurfaceVariant, fontSize: 13, fontWeight: '600' as const },
    chipTextActive: { color: c.onPrimary },
    actionBtn: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' as const },
    btnText: { color: '#FFFFFF', fontWeight: '700' as const },
    input: { backgroundColor: c.background, borderRadius: 12, padding: 14, fontSize: 15, color: c.onSurface, marginBottom: 10, borderWidth: 1, borderColor: c.outlineVariant },
    label: { color: c.onSurfaceVariant, fontSize: 13, fontWeight: '600' as const, marginBottom: 6, marginTop: 8 },
    emojiBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: c.surfaceVariant, justifyContent: 'center' as const, alignItems: 'center' as const },
    emojiActive: { backgroundColor: c.primaryContainer },
    emoji: { fontSize: 20 },
    colorDot: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
    colorDotActive: { borderColor: '#FFFFFF' },
    fab: { position: 'absolute' as const, right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: c.primary, justifyContent: 'center' as const, alignItems: 'center' as const, elevation: 8 },
    empty: { alignItems: 'center' as const, marginTop: 80 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
    heatmapContainer: { padding: 12 },
    heatmapRow: { flexDirection: 'row' as const, gap: 3, alignItems: 'center' as const, marginBottom: 3 },
    heatmapCell: { width: 12, height: 12, borderRadius: 3 },
    heatmapLabel: { width: 32, fontSize: 10, color: c.onSurfaceVariant },
    monthLabel: { fontSize: 10, color: c.onSurfaceVariant, marginBottom: 4 },
  }));
  const {
    habits, loadHabits, addHabit, updateHabit, deleteHabit,
    toggleHabit, isHabitDone, getStreak, getCompletionRate,
  } = useHabitStore();
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('📌');
  const [newColor, setNewColor] = useState(COLORS[0]);

  useEffect(() => {
    loadHabits();
  }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addHabit(newName.trim(), newIcon, newColor);
    setNewName(''); setNewIcon('📌'); setNewColor(COLORS[0]);
    setShowModal(false);
  };

  // Generate heatmap grid (last 12 weeks)
  const gridDays: { date: string; dow: number }[] = [];
  for (let i = 83; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    gridDays.push({ date: d.toISOString().split('T')[0], dow: d.getDay() });
  }
  // Group by week
  const weeks: { date: string; dow: number }[][] = [];
  let currentWeek: { date: string; dow: number }[] = [];
  gridDays.forEach((day) => {
    currentWeek.push(day);
    if (day.dow === 6) { weeks.push(currentWeek); currentWeek = []; }
  });
  if (currentWeek.length > 0) weeks.push(currentWeek);

  // Detail view
  if (selectedHabit) {
    const streak = getStreak(selectedHabit.id);
    const rate30 = getCompletionRate(selectedHabit.id, 30);
    const rate7 = getCompletionRate(selectedHabit.id, 7);
    return (
      <ScreenWrapper>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <TouchableOpacity onPress={() => setSelectedHabit(null)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 }}>
            <Ionicons name="arrow-back" size={24} color={c.onSurface} />
            <Text style={{ color: c.onSurface, fontSize: 16 }}>Back</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginVertical: 12 }}>
            <Text style={styles.detailIcon}>{selectedHabit.icon}</Text>
            <Text style={styles.detailName}>{selectedHabit.name}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            <View style={styles.statCard}><Text style={styles.statNum}>{streak.current}</Text><Text style={styles.statLabel}>Current streak</Text></View>
            <View style={styles.statCard}><Text style={styles.statNum}>{streak.longest}</Text><Text style={styles.statLabel}>Longest</Text></View>
            <View style={styles.statCard}><Text style={styles.statNum}>{Math.round(rate30 * 100)}%</Text><Text style={styles.statLabel}>30-day</Text></View>
          </View>
          {/* Streak bar */}
          <View style={{ height: 8, backgroundColor: c.surface, borderRadius: 4, marginBottom: 16, overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${getStreakBar(streak.current, streak.longest || 1) * 100}%`, backgroundColor: selectedHabit.color, borderRadius: 4 }} />
          </View>
          <Text style={styles.sectionTitle}>Last 7 days</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {[6,5,4,3,2,1,0].map((i) => {
              const d = new Date(); d.setDate(d.getDate() - i);
              const ds = d.toISOString().split('T')[0];
              const done = isHabitDone(selectedHabit.id, ds);
              return (
                <TouchableOpacity key={i} style={[styles.weekDay, { backgroundColor: done ? selectedHabit.color : c.surface }]} onPress={() => toggleHabit(selectedHabit.id, ds)}>
                  <Text style={[styles.weekDayText, { color: done ? '#FFFFFF' : c.onSurfaceVariant }]}>{d.toLocaleDateString('en', { weekday: 'short' }).charAt(0)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: c.error }]} onPress={() => {
              Alert.alert('Delete Habit', 'Delete this habit?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: async () => { await deleteHabit(selectedHabit.id); setSelectedHabit(null); }},
              ]);
            }}><Text style={styles.btnText}>Delete</Text></TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: c.onSurfaceVariant }]} onPress={async () => { await updateHabit(selectedHabit.id, { is_archived: 1 }); setSelectedHabit(null); }}><Text style={styles.btnText}>Archive</Text></TouchableOpacity>
          </View>
        </ScrollView>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Habit Tracker</Text>
      </View>

      {/* View toggle chips */}
      <View style={{ flexDirection: 'row', marginHorizontal: 16, marginVertical: 8, backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 4, alignSelf: 'flex-start' }}>
        {['list', 'grid'].map((mode) => (
          <TouchableOpacity key={mode} style={{ padding: 8, borderRadius: 8, backgroundColor: viewMode === mode ? c.primary : 'transparent' }} onPress={() => setViewMode(mode as any)}>
            <Ionicons name={mode === 'list' ? 'list' : 'grid'} size={18} color={viewMode === mode ? c.onPrimary : c.onSurfaceVariant} />
          </TouchableOpacity>
        ))}
      </View>

      {viewMode === 'grid' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12 }}>
          <View>
            {/* Month labels */}
            <View style={{ flexDirection: 'row', marginLeft: 36 }}>
              {weeks.filter((_, i) => i % 4 === 0).map((w, idx) => {
                const d = new Date(w[0]?.date || '');
                return <Text key={idx} style={[styles.monthLabel, { width: 12 * Math.min(7, w.length) + 3 * (Math.min(7, w.length) - 1) }]}>{d.toLocaleDateString('en', { month: 'short' })}</Text>;
              })}
            </View>
            {habits.map((habit) => (
              <View key={habit.id} style={styles.heatmapRow}>
                <TouchableOpacity onPress={() => setSelectedHabit(habit)}><Text style={styles.heatmapLabel}>{habit.icon}</Text></TouchableOpacity>
                {weeks.map((week, wi) => 
                  week.map((day, di) => {
                    const done = isHabitDone(habit.id, day.date);
                    return (
                      <TouchableOpacity
                        key={`${wi}-${di}`}
                        style={[styles.heatmapCell, { backgroundColor: done ? habit.color : c.surface }]}
                        onPress={() => toggleHabit(habit.id, day.date)}
                      />
                    );
                  })
                )}
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={habits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          renderItem={({ item: habit }) => {
            const done = isHabitDone(habit.id, today());
            const streak = getStreak(habit.id);
            return (
              <TouchableOpacity style={styles.card} onPress={() => setSelectedHabit(habit)} activeOpacity={0.7}>
                <View style={[styles.iconWrap, { backgroundColor: habit.color + '20' }]}>
                  <Text style={{ fontSize: 22 }}>{habit.icon}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <Text style={styles.habitStreak}>🔥 {streak.current} day streak</Text>
                  {/* Mini progress */}
                  {streak.longest > 0 && (
                    <View style={{ height: 4, backgroundColor: c.surface, borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                      <View style={{ height: '100%', width: `${getStreakBar(streak.current, streak.longest) * 100}%`, backgroundColor: habit.color, borderRadius: 2 }} />
                    </View>
                  )}
                </View>
                <TouchableOpacity
                  style={[styles.checkOuter, { borderColor: done ? habit.color : c.outlineVariant }]}
                  onPress={() => toggleHabit(habit.id, today())}
                >
                  {done ? (
                    <View style={[styles.checkInner, { backgroundColor: habit.color }]}>
                      <Ionicons name="checkmark" size={22} color="#FFFFFF" />
                    </View>
                  ) : null}
                </TouchableOpacity>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="checkbox-outline" size={48} color={c.onSurfaceVariant} />
              <Text style={styles.emptyText}>No habits yet. Tap + to add one!</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: c.surfaceVariant, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }}>
            <Text style={{ fontSize: 22, fontWeight: '700', color: c.onSurface, marginBottom: 16 }}>New Habit</Text>
            <TextInput style={styles.input} value={newName} onChangeText={setNewName} placeholder="Habit name" placeholderTextColor={c.onSurfaceVariant} />
            <Text style={styles.label}>Icon</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {EMOJIS.map((e) => (
                <TouchableOpacity key={e} style={[styles.emojiBtn, newIcon === e && styles.emojiActive]} onPress={() => setNewIcon(e)}>
                  <Text style={styles.emoji}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>Color</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
              {COLORS.map((clr) => (
                <TouchableOpacity key={clr} style={[styles.colorDot, { backgroundColor: clr }, newColor === clr && styles.colorDotActive]} onPress={() => setNewColor(clr)} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={{ flex: 1, backgroundColor: c.primary, borderRadius: 12, padding: 16, alignItems: 'center' }} onPress={handleAdd}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>Add Habit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, backgroundColor: c.onSurfaceVariant, borderRadius: 12, padding: 16, alignItems: 'center' }} onPress={() => setShowModal(false)}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 16 }}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}
