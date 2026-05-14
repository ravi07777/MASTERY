import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { nowISO } from '../utils/dates';

export interface ReadingLog {
  id: string;
  book_name: string;
  chapter_topic: string;
  time_spent_minutes: number;
  description: string;
  date: string;
  created_at: string;
}

export interface Skill {
  id: string;
  name: string;
  target_hours: number;
  description: string;
  is_mastered: number;
  created_at: string;
  updated_at: string;
}

export interface SkillSession {
  id: string;
  skill_id: string;
  date: string;
  duration_minutes: number;
  note: string;
  created_at: string;
}

interface ReadSkillState {
  readingLogs: ReadingLog[];
  skills: Skill[];
  skillSessions: SkillSession[];
  loading: boolean;
  loadReadingLogs: () => Promise<void>;
  addReadingLog: (book: string, chapter: string, minutes: number, description: string, date: string) => Promise<void>;
  deleteReadingLog: (id: string) => Promise<void>;
  loadSkills: () => Promise<void>;
  addSkill: (name: string, targetHours: number, description: string) => Promise<void>;
  updateSkill: (id: string, updates: Partial<Skill>) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  loadSkillSessions: (skillId: string) => Promise<void>;
  addSkillSession: (skillId: string, date: string, minutes: number, note: string) => Promise<void>;
  getTotalHours: (skillId: string) => number;
}

export const useReadSkillStore = create<ReadSkillState>((set, get) => ({
  readingLogs: [],
  skills: [],
  skillSessions: [],
  loading: false,
  loadReadingLogs: async () => {
    const logs = await executeQuery<ReadingLog>(
      'SELECT * FROM reading_logs ORDER BY created_at DESC'
    );
    set({ readingLogs: logs });
  },
  addReadingLog: async (book, chapter, minutes, description, date) => {
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO reading_logs (id, book_name, chapter_topic, time_spent_minutes, description, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, book, chapter, minutes, description, date, nowISO()]
    );
    await get().loadReadingLogs();
  },
  deleteReadingLog: async (id) => {
    await executeRun('DELETE FROM reading_logs WHERE id = ?', [id]);
    await get().loadReadingLogs();
  },
  loadSkills: async () => {
    const skills = await executeQuery<Skill>(
      'SELECT * FROM skills ORDER BY created_at DESC'
    );
    set({ skills });
  },
  addSkill: async (name, targetHours, description) => {
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO skills (id, name, target_hours, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, targetHours, description, nowISO(), nowISO()]
    );
    await get().loadSkills();
  },
  updateSkill: async (id, updates) => {
    const fields = Object.keys(updates)
      .map((k) => `${k} = ?`)
      .join(', ');
    const values = Object.values(updates);
    await executeRun(`UPDATE skills SET ${fields}, updated_at = ? WHERE id = ?`, [
      ...values,
      nowISO(),
      id,
    ]);
    await get().loadSkills();
  },
  deleteSkill: async (id) => {
    await executeRun('DELETE FROM skills WHERE id = ?', [id]);
    await get().loadSkills();
  },
  loadSkillSessions: async (skillId) => {
    const sessions = await executeQuery<SkillSession>(
      'SELECT * FROM skill_sessions WHERE skill_id = ? ORDER BY created_at DESC',
      [skillId]
    );
    set({ skillSessions: sessions });
  },
  addSkillSession: async (skillId, date, minutes, note) => {
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO skill_sessions (id, skill_id, date, duration_minutes, note, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, skillId, date, minutes, note, nowISO()]
    );
    await get().loadSkillSessions(skillId);
  },
  getTotalHours: (skillId) => {
    const sessions = get().skillSessions.filter((s) => s.skill_id === skillId);
    return sessions.reduce((sum, s) => sum + s.duration_minutes, 0) / 60;
  },
}));
