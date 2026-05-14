import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { today, nowISO } from '../utils/dates';

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  sort_order: number;
  is_archived: number;
  created_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  date: string;
  created_at: string;
}

interface HabitState {
  habits: Habit[];
  logs: HabitLog[];
  loading: boolean;
  loadHabits: () => Promise<void>;
  addHabit: (name: string, icon: string, color: string) => Promise<void>;
  updateHabit: (id: string, updates: Partial<Habit>) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  reorderHabits: (items: Habit[]) => Promise<void>;
  toggleHabit: (habitId: string, date: string) => Promise<void>;
  isHabitDone: (habitId: string, date: string) => boolean;
  getStreak: (habitId: string) => { current: number; longest: number };
  getCompletionRate: (habitId: string, days: number) => number;
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  logs: [],
  loading: false,
  loadHabits: async () => {
    set({ loading: true });
    const habits = await executeQuery<Habit>(
      'SELECT * FROM habits WHERE is_archived = 0 ORDER BY sort_order ASC'
    );
    const logs = await executeQuery<HabitLog>(
      'SELECT * FROM habit_logs ORDER BY created_at DESC'
    );
    set({ habits, logs, loading: false });
  },
  addHabit: async (name, icon, color) => {
    const id = Date.now().toString();
    const count = await executeQuery<{ c: number }>(
      'SELECT COUNT(*) as c FROM habits'
    );
    await executeRun(
      'INSERT INTO habits (id, name, icon, color, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, icon, color, count[0]?.c ?? 0, nowISO()]
    );
    await get().loadHabits();
  },
  updateHabit: async (id, updates) => {
    const fields = Object.keys(updates)
      .map((k) => `${k} = ?`)
      .join(', ');
    const values = Object.values(updates);
    await executeRun(`UPDATE habits SET ${fields} WHERE id = ?`, [...values, id]);
    await get().loadHabits();
  },
  deleteHabit: async (id) => {
    await executeRun('DELETE FROM habits WHERE id = ?', [id]);
    await executeRun('DELETE FROM habit_logs WHERE habit_id = ?', [id]);
    await get().loadHabits();
  },
  reorderHabits: async (items) => {
    for (let i = 0; i < items.length; i++) {
      await executeRun('UPDATE habits SET sort_order = ? WHERE id = ?', [
        i,
        items[i].id,
      ]);
    }
    set({ habits: items });
  },
  toggleHabit: async (habitId, date) => {
    const existing = get().logs.find(
      (l) => l.habit_id === habitId && l.date === date
    );
    if (existing) {
      await executeRun('DELETE FROM habit_logs WHERE id = ?', [existing.id]);
    } else {
      const id = Date.now().toString();
      await executeRun(
        'INSERT INTO habit_logs (id, habit_id, date, created_at) VALUES (?, ?, ?, ?)',
        [id, habitId, date, nowISO()]
      );
    }
    await get().loadHabits();
  },
  isHabitDone: (habitId, date) => {
    return get().logs.some((l) => l.habit_id === habitId && l.date === date);
  },
  getStreak: (habitId) => {
    const logs = get()
      .logs.filter((l) => l.habit_id === habitId)
      .map((l) => l.date)
      .sort();
    let current = 0;
    let longest = 0;
    let streak = 0;
    const d = today();
    for (let i = 0; ; i++) {
      const check = new Date();
      check.setDate(check.getDate() - i);
      const dateStr = check.toISOString().split('T')[0];
      if (logs.includes(dateStr)) {
        streak++;
        if (streak > longest) longest = streak;
        if (i === 0) current = streak;
      } else {
        if (i > 0) {
          longest = Math.max(longest, streak);
        }
        streak = 0;
        if (dateStr < d) {
          if (!logs.includes(dateStr) && dateStr < d) break;
        }
      }
    }
    return { current, longest };
  },
  getCompletionRate: (habitId, days) => {
    let done = 0;
    let total = 0;
    const d = new Date();
    for (let i = 0; i < days; i++) {
      const check = new Date(d);
      check.setDate(check.getDate() - i);
      const dateStr = check.toISOString().split('T')[0];
      total++;
      if (get().logs.some((l) => l.habit_id === habitId && l.date === dateStr)) {
        done++;
      }
    }
    return total > 0 ? done / total : 0;
  },
}));
