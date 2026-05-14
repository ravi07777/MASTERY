import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { nowISO } from '../utils/dates';

export interface TimeBlock {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
  activity: string;
  tag: string;
  created_at: string;
}

interface TimeLoggerState {
  blocks: TimeBlock[];
  loading: boolean;
  selectedDate: string;
  loadBlocks: (date: string) => Promise<void>;
  addBlock: (date: string, start: string, end: string, activity: string, tag: string) => Promise<void>;
  deleteBlock: (id: string) => Promise<void>;
  setSelectedDate: (date: string) => void;
  getDailySummary: (date: string) => { tag: string; minutes: number }[];
}

export const useTimeLoggerStore = create<TimeLoggerState>((set, get) => ({
  blocks: [],
  loading: false,
  selectedDate: new Date().toISOString().split('T')[0],
  loadBlocks: async (date) => {
    set({ loading: true });
    const blocks = await executeQuery<TimeBlock>(
      'SELECT * FROM time_blocks WHERE date = ? ORDER BY start_time ASC',
      [date]
    );
    set({ blocks, loading: false });
  },
  addBlock: async (date, start, end, activity, tag) => {
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO time_blocks (id, date, start_time, end_time, activity, tag, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, date, start, end, activity, tag, nowISO()]
    );
    await get().loadBlocks(date);
  },
  deleteBlock: async (id) => {
    const block = get().blocks.find((b) => b.id === id);
    await executeRun('DELETE FROM time_blocks WHERE id = ?', [id]);
    if (block) await get().loadBlocks(block.date);
  },
  setSelectedDate: (date) => set({ selectedDate: date }),
  getDailySummary: (date) => {
    const blocks = get().blocks.filter((b) => b.date === date);
    const summary: Record<string, number> = {};
    blocks.forEach((b) => {
      const start = b.start_time.split(':').map(Number);
      const end = b.end_time.split(':').map(Number);
      const minutes = (end[0] * 60 + end[1]) - (start[0] * 60 + start[1]);
      summary[b.tag] = (summary[b.tag] || 0) + Math.max(0, minutes);
    });
    return Object.entries(summary).map(([tag, minutes]) => ({ tag, minutes }));
  },
}));
