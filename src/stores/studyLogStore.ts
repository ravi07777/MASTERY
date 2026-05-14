import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { today, nowISO } from '../utils/dates';

export interface StudyPlanItem {
  id: string;
  subject: string;
  topic: string;
  estimated_minutes: number;
  sort_order: number;
  created_at: string;
}

export interface StudyDoneItem {
  id: string;
  subject: string;
  topic: string;
  actual_minutes: number;
  date: string;
  created_at: string;
}

interface StudyLogState {
  planItems: StudyPlanItem[];
  doneItems: StudyDoneItem[];
  loading: boolean;
  loadPlan: () => Promise<void>;
  loadDone: () => Promise<void>;
  addPlanItem: (subject: string, topic: string, estimatedMinutes: number) => Promise<void>;
  deletePlanItem: (id: string) => Promise<void>;
  reorderPlanItems: (items: StudyPlanItem[]) => Promise<void>;
  markDone: (planId: string, actualMinutes: number) => Promise<void>;
  addDoneItem: (subject: string, topic: string, actualMinutes: number, date: string) => Promise<void>;
  deleteDoneItem: (id: string) => Promise<void>;
  getDoneForDate: (date: string) => StudyDoneItem[];
  getWeeklyHours: () => { total: number; breakdown: Record<string, number> };
}

export const useStudyLogStore = create<StudyLogState>((set, get) => ({
  planItems: [],
  doneItems: [],
  loading: false,
  loadPlan: async () => {
    const items = await executeQuery<StudyPlanItem>(
      'SELECT * FROM study_plan ORDER BY sort_order ASC'
    );
    set({ planItems: items });
  },
  loadDone: async () => {
    const items = await executeQuery<StudyDoneItem>(
      'SELECT * FROM study_done ORDER BY created_at DESC'
    );
    set({ doneItems: items });
  },
  addPlanItem: async (subject, topic, estimatedMinutes) => {
    const id = Date.now().toString();
    const count = await executeQuery<{ c: number }>(
      'SELECT COUNT(*) as c FROM study_plan'
    );
    const sortOrder = count[0]?.c ?? 0;
    await executeRun(
      'INSERT INTO study_plan (id, subject, topic, estimated_minutes, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, subject, topic, estimatedMinutes, sortOrder, nowISO()]
    );
    await get().loadPlan();
  },
  deletePlanItem: async (id) => {
    await executeRun('DELETE FROM study_plan WHERE id = ?', [id]);
    await get().loadPlan();
  },
  reorderPlanItems: async (items) => {
    for (let i = 0; i < items.length; i++) {
      await executeRun('UPDATE study_plan SET sort_order = ? WHERE id = ?', [
        i,
        items[i].id,
      ]);
    }
    set({ planItems: items });
  },
  markDone: async (planId, actualMinutes) => {
    const item = get().planItems.find((p) => p.id === planId);
    if (!item) return;
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO study_done (id, subject, topic, actual_minutes, date, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, item.subject, item.topic, actualMinutes, today(), nowISO()]
    );
    await executeRun('DELETE FROM study_plan WHERE id = ?', [planId]);
    await get().loadPlan();
    await get().loadDone();
  },
  addDoneItem: async (subject, topic, actualMinutes, date) => {
    const id = Date.now().toString();
    await executeRun(
      'INSERT INTO study_done (id, subject, topic, actual_minutes, date, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [id, subject, topic, actualMinutes, date, nowISO()]
    );
    await get().loadDone();
  },
  deleteDoneItem: async (id) => {
    await executeRun('DELETE FROM study_done WHERE id = ?', [id]);
    await get().loadDone();
  },
  getDoneForDate: (date) => {
    return get().doneItems.filter((d) => d.date === date);
  },
  getWeeklyHours: () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekStart = weekAgo.toISOString().split('T')[0];
    const items = get().doneItems.filter((d) => d.date >= weekStart);
    const total = items.reduce((sum, i) => sum + i.actual_minutes, 0);
    const breakdown: Record<string, number> = {};
    items.forEach((i) => {
      breakdown[i.subject] = (breakdown[i.subject] || 0) + i.actual_minutes;
    });
    return { total: total / 60, breakdown };
  },
}));
