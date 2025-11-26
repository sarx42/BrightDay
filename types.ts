
export type LogStatus = 'success' | 'slip';

export interface DailyEntry {
  date: string; // ISO string YYYY-MM-DD
  status?: LogStatus;
  mood?: string; // e.g. 'happy', 'tired', 'neutral'
  gratitude?: string;
}

export interface AppData {
  entries: Record<string, DailyEntry>; // Keyed by date string
  longestStreak: number;
  habitName: string;
}

export enum Tab {
  HOME = 'HOME',
  INSIGHTS = 'INSIGHTS',
  SETTINGS = 'SETTINGS',
  GARDEN = 'GARDEN',
}

export interface Quote {
  text: string;
  author?: string;
}