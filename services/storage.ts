
import { AppData, DailyEntry } from '../types';

const STORAGE_KEY = 'brightday_data_v1';

const getTodayISO = (): string => {
  return new Date().toISOString().split('T')[0];
};

const initialData: AppData = {
  entries: {},
  longestStreak: 0,
  habitName: "My Daily Habit",
};

export const loadData = (): AppData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...initialData, ...JSON.parse(stored) } : initialData;
  } catch (e) {
    console.error("Failed to load data", e);
    return initialData;
  }
};

export const saveData = (data: AppData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save data", e);
  }
};

export const calculateStreak = (entries: Record<string, DailyEntry>): number => {
  let streak = 0;
  const today = getTodayISO();
  const dates = Object.keys(entries).sort().reverse(); // Newest first

  if (dates.length === 0) return 0;

  // Check if today is logged
  let currentDateStr = today;
  
  // If today isn't logged yet OR strictly logged but has no status (just mood), 
  // we start checking from yesterday to see if the streak is alive
  const todayEntry = entries[currentDateStr];
  if (!todayEntry || !todayEntry.status) {
     const yesterday = new Date();
     yesterday.setDate(yesterday.getDate() - 1);
     currentDateStr = yesterday.toISOString().split('T')[0];
  }

  // Loop backwards
  while (true) {
    const entry = entries[currentDateStr];
    if (entry && entry.status === 'success') {
      streak++;
      // Go to previous day
      const d = new Date(currentDateStr);
      d.setDate(d.getDate() - 1);
      currentDateStr = d.toISOString().split('T')[0];
    } else {
      break;
    }
  }

  return streak;
};

export const getLastSlipDate = (entries: Record<string, DailyEntry>): string | null => {
  const dates = Object.keys(entries).sort().reverse();
  for (const date of dates) {
    if (entries[date].status === 'slip') {
      return date;
    }
  }
  return null;
};