export type TabId = 'today' | 'schedule' | 'homework' | 'formulas' | 'mova' | 'settings';

export type ThemeId = 'Доска' | 'Ночь' | 'Океан' | 'Светлая' | 'Розовая';

export interface ThemePalette {
  id: ThemeId;
  label: string;
  subtitle: string;
  bg: string;
  card: string;
  cardElevated: string;
  border: string;
  ink: string;
  mute: string;
  hi: string;
  hiInk: string;
  isLight: boolean;
}

export interface BellSlot {
  index: number;
  start: string;
  end: string;
  startSec: number;
  endSec: number;
}

export interface LessonItem {
  index: number;
  name: string;
  room: string;
  start: string;
  end: string;
  startSec: number | null;
  endSec: number | null;
  isOnline: boolean;
  modeOverride: 'auto' | 'online' | 'school';
}

export interface HomeworkItem {
  id: string;
  text: string;
  subject?: string;
  done: boolean;
  createdAt: number;
}

export interface FormulaItem {
  id: string;
  category: 'Математика' | 'Физика';
  title: string;
  formula: string;
  note?: string;
}

export interface MovaRule {
  id: string;
  title: string;
  body: string;
}

export interface NotificationSettings {
  onlineMinuteBefore: boolean;
  schoolDeparture1150: boolean;
  soundEnabled: boolean;
  onlineCutoff: string; // HH:MM, default '11:50'
}

export interface SchoolState {
  v: number;
  bells: string;
  days: Record<number, string>;
  hwItems: HomeworkItem[];
  theme: ThemeId;
  bigFont: boolean;
  notifications: NotificationSettings;
}

export interface ScheduleStatus {
  kind: 'before' | 'during' | 'free';
  activeLessonIndex: number;
  nextOrCurrentLesson: LessonItem | null;
  secondsLeft: number;
  formattedTime: string;
  headline: string;
  subline: string;
  progressPercent: number;
}

export interface ReminderEvent {
  id: string;
  type: 'online-1m' | 'departure-1150';
  title: string;
  body: string;
}

export interface NextReminderPreview {
  timeLabel: string;
  description: string;
  type: 'online-1m' | 'departure-1150';
}
