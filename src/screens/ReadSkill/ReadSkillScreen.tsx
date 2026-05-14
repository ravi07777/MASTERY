import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenWrapper from '../../components/ScreenWrapper';
import TagBadge from '../../components/TagBadge';
import { useReadSkillStore, Skill, SkillSession } from '../../stores/readSkillStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { today, formatDate, formatDateTime } from '../../utils/dates';

function isValidUrl(str: string) {
  try { new URL(str); return true; } catch { return false; }
}

export default function ReadSkillScreen() {
  const c = useColors();
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    tabs: { flexDirection: 'row' as const, marginHorizontal: 16, marginVertical: 8, backgroundColor: c.surfaceVariant, borderRadius: 12, padding: 4 },
    tab: { flex: 1, padding: 10, alignItems: 'center' as const, borderRadius: 8 },
    activeTab: { backgroundColor: c.primary },
    tabText: { color: c.onSurfaceVariant, fontWeight: '600' as const, fontSize: 13 },
    activeTabText: { color: c.onPrimary },
    card: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 16, marginBottom: 10 },
    cardHeader: { flexDirection: 'row' as const },
    cardTitle: { fontSize: 17, fontWeight: '700' as const, color: c.onSurface },
    cardSub: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 2 },
    cardMeta: { fontSize: 12, color: c.onSurfaceVariant, marginTop: 4 },
    desc: { color: c.onSurfaceVariant, marginTop: 8, fontSize: 14 },
    url: { color: c.secondary, marginTop: 8, fontSize: 14, textDecorationLine: 'underline' as const },
    progressBar: { height: 8, backgroundColor: c.background, borderRadius: 4, marginTop: 8, overflow: 'hidden' as const },
    progressFill: { height: '100%' as const, backgroundColor: c.primary, borderRadius: 4 },
    sectionTitle: { fontSize: 18, fontWeight: '700' as const, color: c.onSurface, marginTop: 20, marginBottom: 12 },
    skillDetailTitle: { fontSize: 26, fontWeight: '800' as const, color: c.onSurface, marginTop: 12, marginBottom: 8 },
    skillDetailStats: { color: c.onSurfaceVariant, fontSize: 15, marginTop: 8 },
    sessionCard: { backgroundColor: c.surface, borderRadius: 10, padding: 12, marginBottom: 8 },
    sessionDate: { color: c.onSurface, fontWeight: '600' as const },
    sessionMin: { color: c.primary, fontSize: 13 },
    input: { backgroundColor: c.background, borderRadius: 10, padding: 12, fontSize: 15, color: c.onSurface, marginBottom: 8 },
    btn: { flex: 1, backgroundColor: c.primary, borderRadius: 10, padding: 14, alignItems: 'center' as const, marginTop: 8 },
    btnText: { color: '#FFFFFF', fontWeight: '700' as const },
    addForm: { position: 'absolute' as const, bottom: 20, left: 16, right: 16, backgroundColor: c.surfaceVariant, borderRadius: 16, padding: 16, elevation: 8 },
    floatingAdd: { position: 'absolute' as const, right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: c.primary, justifyContent: 'center' as const, alignItems: 'center' as const, elevation: 8 },
    empty: { alignItems: 'center' as const, marginTop: 60 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
  }));
  const {
    readingLogs, skills, skillSessions, loadReadingLogs, loadSkills,
    addReadingLog, deleteReadingLog, addSkill, updateSkill, deleteSkill,
    loadSkillSessions, addSkillSession, getTotalHours,
  } = useReadSkillStore();
  const [tab, setTab] = useState<'reading' | 'skills'>('reading');
  const [showAddReading, setShowAddReading] = useState(false);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [showLogSession, setShowLogSession] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [filterBook, setFilterBook] = useState('');

  // Reading form
  const [rBook, setRBook] = useState('');
  const [rChapter, setRChapter] = useState('');
  const [rMinutes, setRMinutes] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rDate, setRDate] = useState(today());

  // Skill form
  const [sName, setSName] = useState('');
  const [sTarget, setSTarget] = useState('');
  const [sDesc, setSDesc] = useState('');

  // Session form
  const [sesMinutes, setSesMinutes] = useState('');
  const [sesNote, setSesNote] = useState('');

  useEffect(() => {
    loadReadingLogs();
    loadSkills();
  }, []);

  const handleAddReading = async () => {
    if (!rBook.trim() || !rChapter.trim()) return;
    await addReadingLog(rBook.trim(), rChapter.trim(), parseInt(rMinutes) || 0, rDesc.trim(), rDate);
    setRBook(''); setRChapter(''); setRMinutes(''); setRDesc(''); setRDate(today());
    setShowAddReading(false);
  };

  const handleAddSkill = async () => {
    if (!sName.trim()) return;
    await addSkill(sName.trim(), parseFloat(sTarget) || 0, sDesc.trim());
    setSName(''); setSTarget(''); setSDesc('');
    setShowAddSkill(false);
  };

  const handleLogSession = async () => {
    if (!selectedSkill || !sesMinutes) return;
    await addSkillSession(selectedSkill.id, today(), parseInt(sesMinutes) || 0, sesNote.trim());
    setSesMinutes(''); setSesNote('');
    setShowLogSession(null);
    await loadSkillSessions(selectedSkill.id);
  };

  const filteredReading = filterBook.trim()
    ? readingLogs.filter((r) => r.book_name.toLowerCase().includes(filterBook.toLowerCase()))
    : readingLogs;

  const renderReadingItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{item.book_name}</Text>
          <Text style={styles.cardSub}>{item.chapter_topic}</Text>
          <Text style={styles.cardMeta}>
            {item.time_spent_minutes} min · {formatDate(item.date)}
          </Text>
        </View>
        <TouchableOpacity onPress={() => {
          Alert.alert('Delete', 'Delete this reading log?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteReadingLog(item.id) },
          ]);
        }}>
          <Ionicons name="trash-outline" size={18} color={c.danger} />
        </TouchableOpacity>
      </View>
      {item.description ? (
        isValidUrl(item.description) ? (
          <TouchableOpacity onPress={() => Linking.openURL(item.description)}>
            <Text style={styles.url}>{item.description}</Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.desc}>{item.description}</Text>
        )
      ) : null}
    </View>
  );

  const renderSkillItem = (skill: Skill) => {
    const totalHours = getTotalHours(skill.id);
    const progress = skill.target_hours > 0 ? Math.min(totalHours / skill.target_hours, 1) : 0;
    return (
      <TouchableOpacity
        key={skill.id}
        style={styles.card}
        onPress={() => {
          setSelectedSkill(skill);
          loadSkillSessions(skill.id);
        }}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={styles.cardTitle}>{skill.name}</Text>
            {skill.is_mastered ? (
              <Ionicons name="trophy" size={18} color={c.warning} />
            ) : null}
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: skill.is_mastered ? c.success : c.primary }]} />
          </View>
          <Text style={styles.cardMeta}>
            {totalHours.toFixed(1)}h / {skill.target_hours}h target
          </Text>
          {skill.description ? <Text style={styles.desc}>{skill.description}</Text> : null}
        </View>
      </TouchableOpacity>
    );
  };

  if (selectedSkill) {
    const totalHours = getTotalHours(selectedSkill.id);
    const progress = selectedSkill.target_hours > 0 ? Math.min(totalHours / selectedSkill.target_hours, 1) : 0;
    return (
      <ScreenWrapper>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <TouchableOpacity onPress={() => { setSelectedSkill(null); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="arrow-back" size={24} color={c.text} />
              <Text style={{ color: c.text, fontSize: 16 }}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Delete Skill', 'Delete this skill and all logged sessions?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: async () => {
                    await deleteSkill(selectedSkill.id);
                    setSelectedSkill(null);
                  }},
                ]);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8 }}
            >
              <Ionicons name="trash-outline" size={22} color={c.danger} />
              <Text style={{ color: c.danger, fontSize: 16 }}>Delete</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.skillDetailTitle}>{selectedSkill.name}</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.skillDetailStats}>
            {totalHours.toFixed(1)}h / {selectedSkill.target_hours}h ({Math.round(progress * 100)}%)
          </Text>
          {selectedSkill.description ? (
            <Text style={styles.desc}>{selectedSkill.description}</Text>
          ) : null}
          {!selectedSkill.is_mastered && totalHours >= selectedSkill.target_hours && (
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: c.success }]}
              onPress={() => updateSkill(selectedSkill.id, { is_mastered: 1 })}
            >
              <Text style={styles.btnText}>🎉 Mark as Mastered</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.sectionTitle}>Logged Sessions</Text>
          {skillSessions.map((s) => (
            <View key={s.id} style={styles.sessionCard}>
              <Text style={styles.sessionDate}>{formatDate(s.date)}</Text>
              <Text style={styles.sessionMin}>{s.duration_minutes} min</Text>
              {s.note ? <Text style={styles.desc}>{s.note}</Text> : null}
            </View>
          ))}
          {showLogSession === selectedSkill.id ? (
            <View style={styles.addForm}>
              <TextInput
                style={styles.input}
                value={sesMinutes}
                onChangeText={setSesMinutes}
                placeholder="Minutes"
                placeholderTextColor={c.textMuted}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.input}
                value={sesNote}
                onChangeText={setSesNote}
                placeholder="Note (optional)"
                placeholderTextColor={c.textMuted}
              />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity style={styles.btn} onPress={handleLogSession}>
                  <Text style={styles.btnText}>Log Session</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { backgroundColor: c.textMuted }]} onPress={() => setShowLogSession(null)}>
                  <Text style={styles.btnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.btn, { marginTop: 12 }]}
              onPress={() => setShowLogSession(selectedSkill.id)}
            >
              <Text style={styles.btnText}>+ Log Session</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Read & Skill</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'reading' && styles.activeTab]}
          onPress={() => setTab('reading')}
        >
          <Text style={[styles.tabText, tab === 'reading' && styles.activeTabText]}>
            Reading ({readingLogs.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'skills' && styles.activeTab]}
          onPress={() => setTab('skills')}
        >
          <Text style={[styles.tabText, tab === 'skills' && styles.activeTabText]}>
            Skills ({skills.length})
          </Text>
        </TouchableOpacity>
      </View>

      {tab === 'reading' ? (
        <View style={{ flex: 1 }}>
          <TextInput
            style={[styles.input, { marginHorizontal: 16, marginVertical: 8 }]}
            value={filterBook}
            onChangeText={setFilterBook}
            placeholder="Filter by book name..."
            placeholderTextColor={c.textMuted}
          />
          <FlatList
            data={filteredReading}
            renderItem={renderReadingItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="book" size={48} color={c.textMuted} />
                <Text style={styles.emptyText}>No reading logs</Text>
              </View>
            }
          />
          {showAddReading ? (
            <View style={styles.addForm}>
              <TextInput style={styles.input} value={rBook} onChangeText={setRBook} placeholder="Book name" placeholderTextColor={c.textMuted} />
              <TextInput style={styles.input} value={rChapter} onChangeText={setRChapter} placeholder="Chapter/Topic" placeholderTextColor={c.textMuted} />
              <TextInput style={styles.input} value={rMinutes} onChangeText={setRMinutes} placeholder="Minutes" placeholderTextColor={c.textMuted} keyboardType="numeric" />
              <TextInput style={styles.input} value={rDate} onChangeText={setRDate} placeholder="Date (YYYY-MM-DD)" placeholderTextColor={c.textMuted} />
              <TextInput style={[styles.input, { minHeight: 60 }]} value={rDesc} onChangeText={setRDesc} placeholder="Notes or URL..." placeholderTextColor={c.textMuted} multiline />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity style={styles.btn} onPress={handleAddReading}><Text style={styles.btnText}>Save</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { backgroundColor: c.textMuted }]} onPress={() => setShowAddReading(false)}><Text style={styles.btnText}>Cancel</Text></TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.floatingAdd} onPress={() => setShowAddReading(true)}>
              <Ionicons name="add" size={28} color={c.white} />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            data={skills}
            renderItem={({ item }) => renderSkillItem(item)}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="bulb" size={48} color={c.textMuted} />
                <Text style={styles.emptyText}>No skills added</Text>
              </View>
            }
          />
          {showAddSkill ? (
            <View style={styles.addForm}>
              <TextInput style={styles.input} value={sName} onChangeText={setSName} placeholder="Skill name" placeholderTextColor={c.textMuted} />
              <TextInput style={styles.input} value={sTarget} onChangeText={setSTarget} placeholder="Target hours" placeholderTextColor={c.textMuted} keyboardType="numeric" />
              <TextInput style={[styles.input, { minHeight: 60 }]} value={sDesc} onChangeText={setSDesc} placeholder="Description" placeholderTextColor={c.textMuted} multiline />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity style={styles.btn} onPress={handleAddSkill}><Text style={styles.btnText}>Add Skill</Text></TouchableOpacity>
                <TouchableOpacity style={[styles.btn, { backgroundColor: c.textMuted }]} onPress={() => setShowAddSkill(false)}><Text style={styles.btnText}>Cancel</Text></TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.floatingAdd} onPress={() => setShowAddSkill(true)}>
              <Ionicons name="add" size={28} color={c.white} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScreenWrapper>
  );
}

