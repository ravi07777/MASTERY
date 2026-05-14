import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenWrapper from '../../components/ScreenWrapper';
import { useRevisionStore, PRESET_CYCLES } from '../../stores/revisionStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today } from '../../utils/dates';

export default function AddTopicScreen({ navigation, route }: any) {
  const c = useColors();
  const styles = useStyles((c) => ({
    container: { padding: 20 },
    title: { fontSize: 26, fontWeight: '800' as const, color: c.onSurface, marginBottom: 24 },
    label: { fontSize: 14, fontWeight: '600' as const, color: c.onSurfaceVariant, marginBottom: 6, marginTop: 14 },
    input: { backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 14, fontSize: 16, color: c.onSurface },
    cycleRow: { flexDirection: 'row' as const, gap: 8, flexWrap: 'wrap' as const },
    cycleOption: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: c.surfaceVariant },
    cycleOptionActive: { backgroundColor: c.primary },
    cycleText: { color: c.onSurfaceVariant, fontWeight: '600' as const },
    cycleTextActive: { color: c.onPrimary },
    cyclePreview: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 14 },
    submitBtn: { backgroundColor: c.primary, borderRadius: 12, padding: 16, alignItems: 'center' as const, marginTop: 30 },
    submitText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' as const },
  }));
  const insets = useSafeAreaInsets();
  const { addTopic } = useRevisionStore();
  const prefill = route.params?.prefill;

  const [subject, setSubject] = useState(prefill?.subject ?? '');
  const [chapter, setChapter] = useState(prefill?.chapter ?? '');
  const [topic, setTopic] = useState(prefill?.topic ?? '');
  const [startDate, setStartDate] = useState(today());
  const [cycleType, setCycleType] = useState<keyof typeof PRESET_CYCLES>('Ebbinghaus');
  const [customCycle, setCustomCycle] = useState('');

  const getCycle = (): number[] => {
    if (cycleType === 'Custom') {
      return customCycle.split(',').map(Number).filter((n) => n > 0);
    }
    return PRESET_CYCLES[cycleType];
  };

  const handleSubmit = async () => {
    if (!subject.trim() || !chapter.trim() || !topic.trim()) return;
    const cycle = getCycle();
    if (cycle.length === 0) return;
    await addTopic(subject.trim(), chapter.trim(), topic.trim(), startDate, cycle);
    navigation.goBack();
  };

  const PRESET_NAMES = Object.keys(PRESET_CYCLES) as (keyof typeof PRESET_CYCLES)[];

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 40 }]}>
        <Text style={styles.title}>Add Revision Topic</Text>

        <Text style={styles.label}>Subject</Text>
        <TextInput
          style={styles.input}
          value={subject}
          onChangeText={setSubject}
          placeholder="e.g. Physics"
          placeholderTextColor={c.textMuted}
        />

        <Text style={styles.label}>Chapter</Text>
        <TextInput
          style={styles.input}
          value={chapter}
          onChangeText={setChapter}
          placeholder="e.g. Thermodynamics"
          placeholderTextColor={c.textMuted}
        />

        <Text style={styles.label}>Topic</Text>
        <TextInput
          style={styles.input}
          value={topic}
          onChangeText={setTopic}
          placeholder="e.g. Laws of Motion"
          placeholderTextColor={c.textMuted}
        />

        <Text style={styles.label}>Start Date</Text>
        <TextInput
          style={styles.input}
          value={startDate}
          onChangeText={setStartDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={c.textMuted}
        />

        <Text style={styles.label}>Repetition Cycle</Text>
        <View style={styles.cycleRow}>
          {PRESET_NAMES.map((name) => (
            <TouchableOpacity
              key={name}
              style={[styles.cycleOption, cycleType === name && styles.cycleOptionActive]}
              onPress={() => setCycleType(name)}
            >
              <Text style={[styles.cycleText, cycleType === name && styles.cycleTextActive]}>
                {name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {cycleType === 'Custom' && (
          <TextInput
            style={styles.input}
            value={customCycle}
            onChangeText={setCustomCycle}
            placeholder="Enter days separated by commas, e.g. 1,3,7,14,30"
            placeholderTextColor={c.textMuted}
          />
        )}

        <Text style={styles.cyclePreview}>
          Cycle: {getCycle().join(', ')} days
        </Text>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitText}>Add Topic</Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenWrapper>
  );
}

