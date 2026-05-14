import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  
  Dimensions,
  Modal,
  Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../components/ScreenWrapper';
import CalendarView from '../../components/CalendarView';
import TagBadge from '../../components/TagBadge';
import { useTimeLoggerStore } from '../../stores/timeLoggerStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today } from '../../utils/dates';

const TAGS = ['Study', 'Break', 'Wasted', 'Exercise', 'Social', 'Other'];
function getTagColors(c: any): Record<string, string> {
  return { Study: c.tagStudy, Break: c.tagBreak, Wasted: c.tagWasted, Exercise: c.tagExercise, Social: c.tagSocial, Other: c.tagOther };
}

export default function TimeLoggerScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    headerRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    dateNav: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 12, paddingVertical: 10 },
    dateLabel: { color: c.onSurface, fontSize: 16, fontWeight: '600' as const },
    todayBtn: { color: c.primary, fontWeight: '700' as const, fontSize: 14 },
    timelineBlock: { marginHorizontal: 16, marginBottom: 8, borderRadius: 12, borderLeftWidth: 3, padding: 12 },
    blockHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, marginBottom: 4 },
    blockTime: { color: c.onSurface, fontSize: 12, fontWeight: '600' as const },
    blockActivity: { color: c.onSurface, fontSize: 15, fontWeight: '700' as const },
    summaryCard: { backgroundColor: c.surfaceVariant, borderRadius: 16, padding: 20, margin: 16 },
    summaryTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginBottom: 12 },
    summaryRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, marginBottom: 10 },
    summaryDot: { width: 10, height: 10, borderRadius: 5 },
    summaryLabel: { color: c.onSurfaceVariant, fontSize: 13, width: 60 },
    summaryBarBg: { flex: 1, height: 8, backgroundColor: c.background, borderRadius: 4 },
    summaryBar: { height: '100%' as const, borderRadius: 4 },
    summaryValue: { color: c.onSurface, fontWeight: '600' as const, width: 45, textAlign: 'right' as const },
    fab: { position: 'absolute' as const, right: 20, bottom: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: c.primary, justifyContent: 'center' as const, alignItems: 'center' as const, elevation: 8 },
    empty: { alignItems: 'center' as const, marginTop: 80 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' as const },
    modalContent: { backgroundColor: c.surfaceVariant, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
    sheetTitle: { fontSize: 20, fontWeight: '700' as const, color: c.onSurface, marginBottom: 16 },
    timePickerBtn: { flex: 1, backgroundColor: c.background, borderRadius: 12, padding: 14, alignItems: 'center' as const },
    timePickerLabel: { color: c.onSurfaceVariant, fontSize: 11, fontWeight: '600' as const, marginBottom: 4 },
    timePickerValue: { color: c.onSurface, fontSize: 22, fontWeight: '700' as const },
    timeSeparator: { color: c.onSurfaceVariant, fontSize: 20, lineHeight: 60 },
    input: { backgroundColor: c.background, borderRadius: 10, padding: 12, fontSize: 15, color: c.onSurface, marginBottom: 12 },
    tagRow: { flexDirection: 'row' as const, gap: 6, flexWrap: 'wrap' as const, marginBottom: 12 },
    tagOpt: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: c.background },
    tagText: { color: c.onSurfaceVariant, fontSize: 13, fontWeight: '600' as const },
    saveBtn: { backgroundColor: c.primary, borderRadius: 12, padding: 16, alignItems: 'center' as const, marginTop: 8 },
    saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' as const },
  }));
  const {
    blocks, selectedDate, loadBlocks, addBlock, deleteBlock, setSelectedDate, getDailySummary,
  } = useTimeLoggerStore();
  const [showModal, setShowModal] = useState(false);
  const [aActivity, setAActivity] = useState('');
  const [aTag, setATag] = useState('Study');

  // Time picker state
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 3600000));
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Calendar state
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    loadBlocks(selectedDate);
  }, [selectedDate]);

  // Mark dates that have time blocks on the calendar
  const allBlockDates = blocks.reduce<Record<string, any>>((acc, b) => {
    acc[b.date] = { marked: true, dotColor: c.primary };
    return acc;
  }, {} as Record<string, any>);
  if (allBlockDates[selectedDate]) {
    allBlockDates[selectedDate] = { ...allBlockDates[selectedDate], selected: true, selectedColor: c.primary };
  } else {
    allBlockDates[selectedDate] = { selected: true, selectedColor: c.primary };
  }

  const formatTime = (d: Date) => {
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  };

  const handleAdd = async () => {
    if (!aActivity.trim()) return;
    await addBlock(
      selectedDate,
      formatTime(startDate),
      formatTime(endDate),
      aActivity.trim(),
      aTag
    );
    setAActivity('');
    setShowModal(false);
  };

  const onStartTimeChange = (_: DateTimePickerEvent, selected?: Date) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selected) {
      setStartDate(selected);
      if (selected >= endDate) {
        const newEnd = new Date(selected.getTime() + 3600000);
        setEndDate(newEnd);
      }
    }
  };

  const onEndTimeChange = (_: DateTimePickerEvent, selected?: Date) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selected) setEndDate(selected);
  };

  const summary = getDailySummary(selectedDate);
  const totalMinutes = summary.reduce((s, i) => s + i.minutes, 0);

  return (
    <ScreenWrapper>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Time Logger</Text>
        <TouchableOpacity onPress={() => setShowCalendar(!showCalendar)}>
          <Ionicons name={showCalendar ? 'list' : 'calendar'} size={24} color={c.primaryLight} />
        </TouchableOpacity>
      </View>

      {showCalendar && (
        <CalendarView
          markedDates={allBlockDates}
          onDayPress={(day) => {
            setSelectedDate(day.dateString);
            setShowCalendar(false);
          }}
        />
      )}

      <View style={styles.dateNav}>
        <TouchableOpacity onPress={() => {
          const d = new Date(selectedDate);
          d.setDate(d.getDate() - 1);
          setSelectedDate(d.toISOString().split('T')[0]);
        }}>
          <Ionicons name="chevron-back" size={24} color={c.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowCalendar(true)}>
          <Text style={styles.dateLabel}>{selectedDate}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setSelectedDate(today())}>
          <Text style={styles.todayBtn}>Today</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => {
          const d = new Date(selectedDate);
          d.setDate(d.getDate() + 1);
          setSelectedDate(d.toISOString().split('T')[0]);
        }}>
          <Ionicons name="chevron-forward" size={24} color={c.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
        {blocks.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={48} color={c.textMuted} />
            <Text style={styles.emptyText}>No time blocks for this day</Text>
          </View>
        )}

        {blocks.map((block) => {
          const tagColor = getTagColors(c)[block.tag] || c.primary;
          return (
            <TouchableOpacity
              key={block.id}
              style={[styles.timelineBlock, { backgroundColor: tagColor + '20', borderLeftColor: tagColor }]}
              onPress={() => deleteBlock(block.id)}
            >
              <View style={styles.blockHeader}>
                <Text style={styles.blockTime}>
                  {block.start_time} - {block.end_time}
                </Text>
                <TagBadge label={block.tag} />
              </View>
              <Text style={styles.blockActivity}>{block.activity}</Text>
            </TouchableOpacity>
          );
        })}

        {summary.length > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>
              Daily Summary ({(totalMinutes / 60).toFixed(1)}h)
            </Text>
            {summary.map((s) => {
              const pct = totalMinutes > 0 ? (s.minutes / totalMinutes) * 100 : 0;
              const tagColor = getTagColors(c)[s.tag] || c.primary;
              return (
                <View key={s.tag} style={styles.summaryRow}>
                  <View style={[styles.summaryDot, { backgroundColor: tagColor }]} />
                  <Text style={styles.summaryLabel}>{s.tag}</Text>
                  <View style={styles.summaryBarBg}>
                    <View style={[styles.summaryBar, { width: `${pct}%`, backgroundColor: tagColor }]} />
                  </View>
                  <Text style={styles.summaryValue}>{(s.minutes / 60).toFixed(1)}h</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setStartDate(new Date());
          setEndDate(new Date(Date.now() + 3600000));
          setAActivity('');
          setATag('Study');
          setShowModal(true);
        }}
      >
        <Ionicons name="add" size={28} color={c.white} />
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.sheetTitle}>Add Time Block</Text>

            {/* Time Pickers */}
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
              <TouchableOpacity
                style={styles.timePickerBtn}
                onPress={() => setShowStartPicker(true)}
              >
                <Text style={styles.timePickerLabel}>Start</Text>
                <Text style={styles.timePickerValue}>{formatTime(startDate)}</Text>
              </TouchableOpacity>
              <Text style={styles.timeSeparator}>→</Text>
              <TouchableOpacity
                style={styles.timePickerBtn}
                onPress={() => setShowEndPicker(true)}
              >
                <Text style={styles.timePickerLabel}>End</Text>
                <Text style={styles.timePickerValue}>{formatTime(endDate)}</Text>
              </TouchableOpacity>
            </View>

            {showStartPicker && (
              <DateTimePicker
                value={startDate}
                mode="time"
                is24Hour
                onChange={onStartTimeChange}
              />
            )}
            {showEndPicker && (
              <DateTimePicker
                value={endDate}
                mode="time"
                is24Hour
                onChange={onEndTimeChange}
              />
            )}

            <TextInput
              style={styles.input}
              value={aActivity}
              onChangeText={setAActivity}
              placeholder="What did you do?"
              placeholderTextColor={c.textMuted}
            />

            <View style={styles.tagRow}>
              {TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.tagOpt, aTag === tag && { backgroundColor: getTagColors(c)[tag] }]}
                  onPress={() => setATag(tag)}
                >
                  <Text style={[styles.tagText, aTag === tag && { color: c.white }]}>{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={handleAdd}>
              <Text style={styles.saveBtnText}>Add Block</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: c.textMuted, marginTop: 8 }]}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.saveBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}

