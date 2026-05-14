import { create } from 'zustand';
import { executeQuery, executeRun } from '../db/database';
import { today, addDays, nowISO } from '../utils/dates';

export interface RevisionTopic {
  id: string;
  subject: string;
  chapter: string;
  topic: string;
  added_date: string;
  repetition_cycle: string;
  revision_dates: string;
  completed_dates: string;
  pushed_dates: string;
  created_at: string;
  updated_at: string;
}

export const PRESET_CYCLES = {
  Ebbinghaus: [1, 3, 7, 14, 30],
  Weekly: [7, 14, 30],
  Monthly: [30],
  Custom: [],
};

function calcRevisionDates(startDate: string, cycle: number[]): string[] {
  return cycle.map((days) => addDays(startDate, days));
}

interface RevisionState {
  topics: RevisionTopic[];
  loading: boolean;
  loadTopics: () => Promise<void>;
  addTopic: (
    subject: string,
    chapter: string,
    topic: string,
    startDate: string,
    cycle: number[]
  ) => Promise<void>;
  markRevisionDone: (topicId: string, revisionDate: string) => Promise<void>;
  pushToTomorrow: (topicId: string, revisionDate: string) => Promise<void>;
  deleteTopic: (id: string) => Promise<void>;
  getTopicsDueToday: () => RevisionTopic[];
  getTopicsDueOnDate: (date: string) => RevisionTopic[];
  getOverdueTopics: () => RevisionTopic[];
  searchTopics: (query: string) => RevisionTopic[];
}

export const useRevisionStore = create<RevisionState>((set, get) => ({
  topics: [],
  loading: false,
  loadTopics: async () => {
    set({ loading: true });
    const topics = await executeQuery<RevisionTopic>(
      'SELECT * FROM revision_topics ORDER BY created_at DESC'
    );
    set({ topics, loading: false });
  },
  addTopic: async (subject, chapter, topic, startDate, cycle) => {
    const id = Date.now().toString();
    const revisionDates = calcRevisionDates(startDate, cycle);
    await executeRun(
      `INSERT INTO revision_topics (id, subject, chapter, topic, added_date, repetition_cycle, revision_dates, completed_dates, pushed_dates, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        subject,
        chapter,
        topic,
        startDate,
        JSON.stringify(cycle),
        JSON.stringify(revisionDates),
        '[]',
        '[]',
        nowISO(),
        nowISO(),
      ]
    );
    await get().loadTopics();
  },
  markRevisionDone: async (topicId, revisionDate) => {
    const topic = get().topics.find((t) => t.id === topicId);
    if (!topic) return;
    const completed = JSON.parse(topic.completed_dates);
    if (!completed.includes(revisionDate)) {
      completed.push(revisionDate);
    }
    await executeRun(
      'UPDATE revision_topics SET completed_dates = ?, updated_at = ? WHERE id = ?',
      [JSON.stringify(completed), nowISO(), topicId]
    );
    await get().loadTopics();
  },
  pushToTomorrow: async (topicId, revisionDate) => {
    const topic = get().topics.find((t) => t.id === topicId);
    if (!topic) return;
    const pushed = JSON.parse(topic.pushed_dates);
    const newDate = addDays(revisionDate, 1);
    if (!pushed.includes(revisionDate)) {
      pushed.push(revisionDate);
    }
    const revisionDates: string[] = JSON.parse(topic.revision_dates);
    const idx = revisionDates.indexOf(revisionDate);
    if (idx >= 0) {
      revisionDates[idx] = newDate;
    }
    await executeRun(
      'UPDATE revision_topics SET pushed_dates = ?, revision_dates = ?, updated_at = ? WHERE id = ?',
      [JSON.stringify(pushed), JSON.stringify(revisionDates), nowISO(), topicId]
    );
    await get().loadTopics();
  },
  deleteTopic: async (id) => {
    await executeRun('DELETE FROM revision_topics WHERE id = ?', [id]);
    await get().loadTopics();
  },
  getTopicsDueToday: () => {
    const t = today();
    return get().topics.filter((topic) => {
      const dates: string[] = JSON.parse(topic.revision_dates);
      const completed: string[] = JSON.parse(topic.completed_dates);
      return dates.includes(t) && !completed.includes(t);
    });
  },
  getTopicsDueOnDate: (date) => {
    return get().topics.filter((topic) => {
      const dates: string[] = JSON.parse(topic.revision_dates);
      const completed: string[] = JSON.parse(topic.completed_dates);
      return dates.includes(date) && !completed.includes(date);
    });
  },
  getOverdueTopics: () => {
    const t = today();
    return get().topics.filter((topic) => {
      const dates: string[] = JSON.parse(topic.revision_dates);
      const completed: string[] = JSON.parse(topic.completed_dates);
      const pushed: string[] = JSON.parse(topic.pushed_dates);
      return dates.some(
        (d) => d < t && !completed.includes(d) && !pushed.includes(d)
      );
    });
  },
  searchTopics: (query) => {
    const q = query.toLowerCase();
    return get().topics.filter(
      (t) =>
        t.subject.toLowerCase().includes(q) ||
        t.chapter.toLowerCase().includes(q) ||
        t.topic.toLowerCase().includes(q)
    );
  },
}));
