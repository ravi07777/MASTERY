import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Svg, { Rect, Line, Text as SvgText, Circle } from 'react-native-svg';
import ScreenWrapper from '../../components/ScreenWrapper';
import { useStudyLogStore } from '../../stores/studyLogStore';
import { useRevisionStore } from '../../stores/revisionStore';
import { useHabitStore } from '../../stores/habitStore';
import { useTimeLoggerStore } from '../../stores/timeLoggerStore';
import { useReadSkillStore } from '../../stores/readSkillStore';
import { useNotesStore } from '../../stores/notesStore';
import { generateInsights } from '../../api/deepseek';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today, formatDateTime } from '../../utils/dates';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function InsightsScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    subtitle: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 4, marginBottom: 16 },
    settingsBtn: { padding: 8 },
    chartCard: { backgroundColor: c.surfaceVariant, borderRadius: 16, padding: 16, marginBottom: 12 },
    chartTitle: { fontSize: 16, fontWeight: '700' as const, color: c.onSurface, marginBottom: 12 },
    chartTotal: { color: c.onSurfaceVariant, fontSize: 13, marginTop: 8, textAlign: 'center' as const },
    aiSection: { marginTop: 8 },
    sectionTitle: { fontSize: 20, fontWeight: '800' as const, color: c.onSurface, marginBottom: 12 },
    generatedAt: { color: c.onSurfaceVariant, fontSize: 12, marginBottom: 8 },
    generateBtn: { flexDirection: 'row' as const, backgroundColor: c.primary, borderRadius: 12, padding: 16, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 8, marginBottom: 16 },
    generateBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' as const },
    insightCard: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 16, marginBottom: 10, borderLeftWidth: 3, borderLeftColor: c.primary },
    insightTitle: { fontSize: 16, fontWeight: '700' as const, color: c.primary, marginBottom: 8 },
    insightContent: { fontSize: 14, color: c.onSurfaceVariant, lineHeight: 20 },
    emptyInsights: { alignItems: 'center' as const, marginTop: 40 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 14, textAlign: 'center' as const, paddingHorizontal: 20 },
  }));
  const nav = useNavigation<any>();
  const { doneItems } = useStudyLogStore();
  const { topics } = useRevisionStore();
  const { habits, logs: habitLogs } = useHabitStore();
  const { blocks } = useTimeLoggerStore();
  const { readingLogs } = useReadSkillStore();
  const { notes } = useNotesStore();

  const [insights, setInsights] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);

  // Calculate stats
  const twentyDaysAgo = new Date();
  twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);
  const startDate = twentyDaysAgo.toISOString().split('T')[0];

  const recentDone = doneItems.filter((d) => d.date >= startDate);
  const studyHoursPerDay: Record<string, number> = {};
  recentDone.forEach((d) => {
    studyHoursPerDay[d.date] = (studyHoursPerDay[d.date] || 0) + d.actual_minutes / 60;
  });

  const totalRevisionDue = topics.reduce((sum, t) => {
    const dates: string[] = JSON.parse(t.revision_dates);
    const completed: string[] = JSON.parse(t.completed_dates);
    const dueInRange = dates.filter((d) => d >= startDate && d <= today());
    return sum + dueInRange.length;
  }, 0);
  const totalRevisionDone = topics.reduce((sum, t) => {
    const completed: string[] = JSON.parse(t.completed_dates);
    const doneInRange = completed.filter((d) => d >= startDate && d <= today());
    return sum + doneInRange.length;
  }, 0);
  const revisionRate = totalRevisionDue > 0 ? totalRevisionDone / totalRevisionDue : 0;

  const habitRates = habits.map((h) => {
    let done = 0;
    let total = 0;
    for (let i = 0; i < 20; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (dateStr >= startDate) {
        total++;
        if (habitLogs.some((l) => l.habit_id === h.id && l.date === dateStr)) done++;
      }
    }
    return { name: h.name, rate: total > 0 ? done / total : 0 };
  });

  const recentBlocks = blocks.filter((b) => b.date >= startDate);
  const wastedMinutes = recentBlocks
    .filter((b) => b.tag === 'Wasted')
    .reduce((s, b) => s + (parseInt(b.end_time.split(':')[0]) * 60 + parseInt(b.end_time.split(':')[1]) - parseInt(b.start_time.split(':')[0]) * 60 - parseInt(b.start_time.split(':')[1])), 0);
  const productiveMinutes = recentBlocks
    .filter((b) => b.tag === 'Study' || b.tag === 'Exercise')
    .reduce((s, b) => s + (parseInt(b.end_time.split(':')[0]) * 60 + parseInt(b.end_time.split(':')[1]) - parseInt(b.start_time.split(':')[0]) * 60 - parseInt(b.start_time.split(':')[1])), 0);

  const totalReadingMinutes = readingLogs
    .filter((r) => r.date >= startDate)
    .reduce((s, r) => s + r.time_spent_minutes, 0);

  const recentNotes = notes.filter((n) => n.created_at.split('T')[0] >= startDate).length;

  const buildDataString = () => {
    return `STUDY HOURS PER DAY: ${JSON.stringify(studyHoursPerDay)}
REVISION COMPLETION RATE: ${totalRevisionDone}/${totalRevisionDue} (${(revisionRate * 100).toFixed(1)}%)
HABIT COMPLETION RATES: ${JSON.stringify(habitRates)}
WASTED TIME: ${(wastedMinutes / 60).toFixed(1)}h
PRODUCTIVE TIME: ${(productiveMinutes / 60).toFixed(1)}h
READING TIME: ${(totalReadingMinutes / 60).toFixed(1)}h
NOTES ADDED: ${recentNotes}`;
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const result = await generateInsights(buildDataString());
      setInsights(result);
      setLastGenerated(formatDateTime(new Date().toISOString()));
    } catch (err) {
      setInsights('Failed to generate insights. Please check your API key in Settings.');
    }
    setLoading(false);
  };

  // Parse insights into sections
  const parseInsights = (text: string) => {
    const sections: { title: string; content: string }[] = [];
    const lines = text.split('\n');
    let currentTitle = '';
    let currentContent: string[] = [];
    lines.forEach((line) => {
      if (/^\d\)/.test(line.trim()) || line.trim().startsWith('**') || /^(Key patterns|What|Areas|3 specific)/i.test(line.trim())) {
        if (currentTitle) {
          sections.push({ title: currentTitle, content: currentContent.join('\n') });
        }
        currentTitle = line.replace(/^\d\)\s*/, '').replace(/\*\*/g, '').trim();
        currentContent = [];
      } else if (line.trim()) {
        currentContent.push(line.trim());
      }
    });
    if (currentTitle) {
      sections.push({ title: currentTitle, content: currentContent.join('\n') });
    }
    return sections.length > 0 ? sections : [{ title: 'Insights', content: text }];
  };

  // Simple SVG chart for study time trend
  const renderStudyChart = () => {
    const dates = Object.keys(studyHoursPerDay).sort();
    if (dates.length === 0) return null;
    const values = dates.map((d) => studyHoursPerDay[d]);
    const maxVal = Math.max(...values, 1);
    const chartW = SCREEN_WIDTH - 64;
    const chartH = 120;
    const barW = Math.max(4, (chartW / dates.length) - 2);

    return (
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Study Hours (Last 20 Days)</Text>
        <Svg width={chartW} height={chartH}>
          {values.map((v, i) => (
            <Rect
              key={i}
              x={i * (barW + 2)}
              y={chartH - (v / maxVal) * chartH}
              width={barW}
              height={(v / maxVal) * chartH}
              fill={c.primary}
              rx={2}
            />
          ))}
        </Svg>
        <Text style={styles.chartTotal}>
          Total: {values.reduce((s, v) => s + v, 0).toFixed(1)}h
        </Text>
      </View>
    );
  };

  const renderHabitChart = () => {
    if (habitRates.length === 0) return null;
    const chartW = SCREEN_WIDTH - 64;
    const barH = 20;
    const gap = 8;

    return (
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Habit Completion Rates</Text>
        <Svg width={chartW} height={habitRates.length * (barH + gap)}>
          {habitRates.map((h, i) => (
            <React.Fragment key={i}>
              <Rect x={0} y={i * (barH + gap)} width={chartW} height={barH} fill={c.bg} rx={4} />
              <Rect
                x={0}
                y={i * (barH + gap)}
                width={chartW * h.rate}
                height={barH}
                fill={c.success}
                rx={4}
              />
              <SvgText
                x={8}
                y={i * (barH + gap) + 14}
                fill={c.white}
                fontSize={11}
                fontWeight="600"
              >
                {h.name}
              </SvgText>
              <SvgText
                x={chartW - 8}
                y={i * (barH + gap) + 14}
                fill={c.white}
                fontSize={11}
                fontWeight="600"
                textAnchor="end"
              >
                {Math.round(h.rate * 100)}%
              </SvgText>
            </React.Fragment>
          ))}
        </Svg>
      </View>
    );
  };

  const insightSections = insights ? parseInsights(insights) : [];

  return (
    <ScreenWrapper>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={styles.title}>Insights</Text>
          <TouchableOpacity onPress={() => nav.navigate('Settings')} style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={24} color={c.primaryLight} />
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>AI-powered productivity analysis</Text>

        {/* Local Stats Charts */}
        {renderStudyChart()}
        {renderHabitChart()}

        {/* Revision rate */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Revision Success Rate</Text>
          <Svg width={200} height={200} style={{ alignSelf: 'center' }}>
            <Circle cx={100} cy={100} r={80} fill="none" stroke={c.bg} strokeWidth={16} />
            <Circle
              cx={100}
              cy={100}
              r={80}
              fill="none"
              stroke={c.primary}
              strokeWidth={16}
              strokeDasharray={2 * Math.PI * 80 * revisionRate}
              strokeDashoffset={2 * Math.PI * 80 * (1 - revisionRate)}
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
            />
            <SvgText x={100} y={95} textAnchor="middle" fill={c.text} fontSize={28} fontWeight="800">
              {Math.round(revisionRate * 100)}%
            </SvgText>
            <SvgText x={100} y={115} textAnchor="middle" fill={c.textMuted} fontSize={12}>
              done
            </SvgText>
          </Svg>
          <Text style={styles.chartTotal}>
            {totalRevisionDone}/{totalRevisionDue} revisions done
          </Text>
        </View>

        {/* AI Insights */}
        <View style={styles.aiSection}>
          <Text style={styles.sectionTitle}>AI Insights</Text>

          {lastGenerated && (
            <Text style={styles.generatedAt}>
              Last generated: {lastGenerated}
            </Text>
          )}

          <TouchableOpacity
            style={[styles.generateBtn, loading && { opacity: 0.6 }]}
            onPress={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={c.white} />
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color={c.white} />
                <Text style={styles.generateBtnText}>
                  {insights ? 'Regenerate Insights' : 'Generate Insights'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {insightSections.map((section, idx) => (
            <View key={idx} style={styles.insightCard}>
              <Text style={styles.insightTitle}>{section.title}</Text>
              <Text style={styles.insightContent}>{section.content}</Text>
            </View>
          ))}

          {!insights && !loading && (
            <View style={styles.emptyInsights}>
              <Ionicons name="analytics-outline" size={48} color={c.textMuted} />
              <Text style={styles.emptyText}>
                Tap "Generate Insights" to get personalized AI analysis of your {startDate} to {today()} data
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

