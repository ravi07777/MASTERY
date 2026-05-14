import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import isoWeek from 'dayjs/plugin/isoWeek';

dayjs.extend(utc);
dayjs.extend(isoWeek);

export const today = (): string => dayjs().format('YYYY-MM-DD');
export const nowISO = (): string => dayjs().toISOString();
export const formatDate = (date: string): string => dayjs(date).format('MMM D, YYYY');
export const formatTime = (date: string): string => dayjs(date).format('h:mm A');
export const formatDateTime = (date: string): string => dayjs(date).format('MMM D, YYYY h:mm A');
export const daysBetween = (a: string, b: string): number => dayjs(b).diff(dayjs(a), 'day');
export const addDays = (date: string, days: number): string => dayjs(date).add(days, 'day').format('YYYY-MM-DD');
export const isPast = (date: string): boolean => dayjs(date).isBefore(dayjs(), 'day');
export const isToday = (date: string): boolean => dayjs(date).isSame(dayjs(), 'day');
export const isSameDay = (a: string, b: string): boolean => dayjs(a).isSame(dayjs(b), 'day');
export const weekStart = (date?: string): string => dayjs(date).startOf('week').format('YYYY-MM-DD');
export const weekEnd = (date?: string): string => dayjs(date).endOf('week').format('YYYY-MM-DD');
export const daysInRange = (start: string, end: string): string[] => {
  const days: string[] = [];
  let current = dayjs(start);
  while (current.isBefore(dayjs(end)) || current.isSame(dayjs(end), 'day')) {
    days.push(current.format('YYYY-MM-DD'));
    current = current.add(1, 'day');
  }
  return days;
};
export const getWeekNumber = (date?: string): number => dayjs(date).isoWeek();
export const getMonthDays = (year: number, month: number): string[] => {
  const days: string[] = [];
  const start = dayjs().year(year).month(month).startOf('month');
  const end = dayjs().year(year).month(month).endOf('month');
  let current = start;
  while (current.isBefore(end) || current.isSame(end, 'day')) {
    days.push(current.format('YYYY-MM-DD'));
    current = current.add(1, 'day');
  }
  return days;
};
