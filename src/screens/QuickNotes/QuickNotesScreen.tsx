import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../components/ScreenWrapper';
import SearchBar from '../../components/SearchBar';
import TagBadge from '../../components/TagBadge';
import FAB from '../../components/FAB';
import { useNotesStore, Note } from '../../stores/notesStore';
import { useColors } from '../../utils/colors';
import { useStyles } from '../../theme/useStyles';
import { formatDateTime } from '../../utils/dates';

const TAG_OPTIONS = ['idea', 'task', 'reminder'];

export default function QuickNotesScreen() {
  const c = useColors();
  const { notes, searchQuery, loadNotes, addNote, updateNote, deleteNote, togglePin, setSearchQuery, getFilteredNotes } = useNotesStore();
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const styles = useStyles((c) => ({
    header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
    title: { fontSize: 28, fontWeight: '800' as const, color: c.onSurface },
    subtitle: { fontSize: 14, color: c.onSurfaceVariant, marginTop: 2 },
    list: { paddingHorizontal: 16, paddingTop: 8 },
    noteCard: { backgroundColor: c.surfaceVariant, borderRadius: 14, padding: 16, marginBottom: 10 },
    noteHeader: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, marginBottom: 8 },
    noteTime: { flex: 1, fontSize: 12, color: c.onSurfaceVariant },
    noteContent: { fontSize: 16, color: c.onSurface, lineHeight: 22 },
    tagsRow: { flexDirection: 'row' as const, gap: 6, marginTop: 10 },
    empty: { alignItems: 'center' as const, marginTop: 80 },
    emptyText: { color: c.onSurfaceVariant, marginTop: 12, fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' as const },
    modalContent: { backgroundColor: c.surfaceVariant, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, minHeight: 300 },
    sheetTitle: { fontSize: 20, fontWeight: '700' as const, color: c.onSurface, marginBottom: 16 },
    textInput: { backgroundColor: c.background, borderRadius: 12, padding: 14, fontSize: 16, color: c.onSurface, minHeight: 100, textAlignVertical: 'top' as const },
    tagSelector: { flexDirection: 'row' as const, gap: 8, marginTop: 16 },
    tagOption: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: c.background },
    tagOptionText: { color: c.onSurfaceVariant, fontSize: 14, fontWeight: '600' as const },
    saveButton: { backgroundColor: c.primary, borderRadius: 12, padding: 16, alignItems: 'center' as const, marginTop: 20 },
    saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' as const },
  }));

  useEffect(() => {
    loadNotes();
  }, []);

  const filtered = getFilteredNotes();

  const openAddSheet = () => {
    setEditingNote(null);
    setNewContent('');
    setNewTags([]);
    setShowModal(true);
  };

  const openEditSheet = (note: Note) => {
    setEditingNote(note);
    setNewContent(note.content);
    setNewTags(note.tags ? note.tags.split(',') : []);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!newContent.trim()) return;
    const tags = newTags.join(',');
    if (editingNote) {
      await updateNote(editingNote.id, newContent.trim(), tags);
    } else {
      await addNote(newContent.trim(), tags);
    }
    setShowModal(false);
    setNewContent('');
    setNewTags([]);
    setEditingNote(null);
  };

  const toggleTag = (tag: string) => {
    setNewTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete Note', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteNote(id) },
    ]);
  };

  const renderNote = ({ item }: { item: Note }) => (
    <TouchableOpacity
      style={styles.noteCard}
      onPress={() => openEditSheet(item)}
      onLongPress={() => togglePin(item.id)}
      activeOpacity={0.7}
    >
      <View style={styles.noteHeader}>
        {item.is_pinned ? (
          <Ionicons name="pin" size={14} color={c.warning} />
        ) : null}
        <Text style={styles.noteTime}>{formatDateTime(item.created_at)}</Text>
        <TouchableOpacity onPress={() => confirmDelete(item.id)}>
          <Ionicons name="trash-outline" size={18} color={c.danger} />
        </TouchableOpacity>
      </View>
      <Text style={styles.noteContent} numberOfLines={3}>
        {item.content}
      </Text>
      {item.tags ? (
        <View style={styles.tagsRow}>
          {item.tags.split(',').filter(Boolean).map((tag) => (
            <TagBadge key={tag} label={tag.trim()} />
          ))}
        </View>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <ScreenWrapper>
      <View style={styles.header}>
        <Text style={styles.title}>Quick Notes</Text>
        <Text style={styles.subtitle}>{notes.length} notes</Text>
      </View>

      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search notes or tags..."
      />

      <FlatList
        data={filtered}
        renderItem={renderNote}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: 100 }]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={48} color={c.textMuted} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No notes found' : 'Tap + to add a note'}
            </Text>
          </View>
        }
      />

      <FAB onPress={openAddSheet} />

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.sheetTitle}>
              {editingNote ? 'Edit Note' : 'New Note'}
            </Text>
            <TextInput
              style={styles.textInput}
              value={newContent}
              onChangeText={setNewContent}
              placeholder="What's on your mind?"
              placeholderTextColor={c.textMuted}
              multiline
              autoFocus
            />
            <View style={styles.tagSelector}>
              {TAG_OPTIONS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tagOption,
                    newTags.includes(tag) && { backgroundColor: c.primary + '40' },
                  ]}
                  onPress={() => toggleTag(tag)}
                >
                  <Text
                    style={[
                      styles.tagOptionText,
                      newTags.includes(tag) && { color: c.primaryLight },
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>
                {editingNote ? 'Update' : 'Save Note'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: c.textMuted, marginTop: 8 }]}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.saveButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScreenWrapper>
  );
}


