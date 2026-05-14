import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { nowISO } from '../utils/dates';

export interface Note {
  id: string;
  content: string;
  tags: string;
  is_pinned: number;
  created_at: string;
  updated_at: string;
}

interface NotesState {
  notes: Note[];
  loading: boolean;
  searchQuery: string;
  loadNotes: () => Promise<void>;
  addNote: (content: string, tags: string) => Promise<void>;
  updateNote: (id: string, content: string, tags: string) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  setSearchQuery: (q: string) => void;
  getFilteredNotes: () => Note[];
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  loading: false,
  searchQuery: '',
  loadNotes: async () => {
    set({ loading: true });
    const notes = await executeQuery<Note>(
      'SELECT * FROM notes ORDER BY is_pinned DESC, created_at DESC'
    );
    set({ notes, loading: false });
  },
  addNote: async (content, tags) => {
    const id = Date.now().toString();
    const now = nowISO();
    await executeRun(
      'INSERT INTO notes (id, content, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [id, content, tags, now, now]
    );
    await get().loadNotes();
  },
  updateNote: async (id, content, tags) => {
    await executeRun(
      'UPDATE notes SET content = ?, tags = ?, updated_at = ? WHERE id = ?',
      [content, tags, nowISO(), id]
    );
    await get().loadNotes();
  },
  deleteNote: async (id) => {
    await executeRun('DELETE FROM notes WHERE id = ?', [id]);
    await get().loadNotes();
  },
  togglePin: async (id) => {
    const note = get().notes.find((n) => n.id === id);
    if (!note) return;
    await executeRun('UPDATE notes SET is_pinned = ?, updated_at = ? WHERE id = ?', [
      note.is_pinned ? 0 : 1,
      nowISO(),
      id,
    ]);
    await get().loadNotes();
  },
  setSearchQuery: (q) => set({ searchQuery: q }),
  getFilteredNotes: () => {
    const { notes, searchQuery } = get();
    if (!searchQuery.trim()) return notes;
    const q = searchQuery.toLowerCase();
    return notes.filter(
      (n) =>
        n.content.toLowerCase().includes(q) || n.tags.toLowerCase().includes(q)
    );
  },
}));
