import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { today, nowISO } from '../utils/dates';

export interface MemoryEntry {
  id: string;
  date: string;
  section: string;
  event_type: string;
  summary: string;
  raw_data: string;
  created_at: string;
}

export interface WeeklySnapshot {
  id: string;
  week_start: string;
  week_end: string;
  summary: string;
  created_at: string;
}

interface MemoryState {
  entries: MemoryEntry[];
  snapshots: WeeklySnapshot[];
  loading: boolean;
  loadEntries: (section?: string, dateFrom?: string, dateTo?: string) => Promise<void>;
  addEntry: (section: string, eventType: string, summary: string, rawData?: Record<string, any>) => Promise<void>;
  loadSnapshots: () => Promise<void>;
  addSnapshot: (weekStart: string, weekEnd: string, summary: string) => Promise<void>;
  getEntriesForQuery: (days?: number) => Promise<MemoryEntry[]>;
}

export const useMemoryStore = create<MemoryState>((set, get) => ({
  entries: [],
  snapshots: [],
  loading: false,
  loadEntries: async (section, dateFrom, dateTo) => {
    set({ loading: true });
    let sql = 'SELECT * FROM memory_entries WHERE 1=1';
    const params: string[] = [];
    if (section) {
      sql += ' AND section = ?';
      params.push(section);
    }
    if (dateFrom) {
      sql += ' AND date >= ?';
      params.push(dateFrom);
    }
    if (dateTo) {
      sql += ' AND date <= ?';
      params.push(dateTo);
    }
    sql += ' ORDER BY created_at DESC';
    const entries = await executeQuery<MemoryEntry>(sql, params);
    set({ entries, loading: false });
  },
  addEntry: async (section, eventType, summary, rawData) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    await executeRun(
      'INSERT INTO memory_entries (id, date, section, event_type, summary, raw_data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, today(), section, eventType, summary, JSON.stringify(rawData ?? {}), nowISO()]
    );
    await get().loadEntries();
  },
  loadSnapshots: async () => {
    const snapshots = await executeQuery<WeeklySnapshot>(
      'SELECT * FROM weekly_snapshots ORDER BY week_start DESC'
    );
    set({ snapshots });
  },
  addSnapshot: async (weekStart, weekEnd, summary) => {
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO weekly_snapshots (id, week_start, week_end, summary, created_at) VALUES (?, ?, ?, ?, ?)',
      [id, weekStart, weekEnd, summary, nowISO()]
    );
    await get().loadSnapshots();
  },
  getEntriesForQuery: async (days = 30) => {
    const start = new Date();
    start.setDate(start.getDate() - days);
    const startStr = start.toISOString().split('T')[0];
    return executeQuery<MemoryEntry>(
      'SELECT * FROM memory_entries WHERE date >= ? ORDER BY created_at DESC',
      [startStr]
    );
  },
}));
