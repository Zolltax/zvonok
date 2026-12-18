import { DEFAULT_STATE, THEMES } from '../data/defaults';
import type { HomeworkItem, SchoolState, ThemeId } from '../types/school';

const STORAGE_KEY = 'zvonok';

interface LegacyStateV2 {
  v?: number;
  bells?: string;
  days?: Record<number, string>;
  hw?: string[];
  hwItems?: HomeworkItem[];
  theme?: ThemeId;
  big?: boolean;
  bigFont?: boolean;
  notifications?: Partial<SchoolState['notifications']>;
}

export function loadSchoolState(): SchoolState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as LegacyStateV2;

    let hwItems: HomeworkItem[] = [];
    if (Array.isArray(parsed.hwItems)) {
      hwItems = parsed.hwItems;
    } else if (Array.isArray(parsed.hw)) {
      hwItems = parsed.hw.map((text, idx) => ({
        id: `legacy-${idx}-${Date.now()}`,
        text: String(text),
        done: false,
        createdAt: Date.now() - idx,
      }));
    }

    const theme: ThemeId = parsed.theme && parsed.theme in THEMES ? parsed.theme : 'Доска';

    return {
      v: 3,
      bells: typeof parsed.bells === 'string' && parsed.bells.trim() ? parsed.bells : DEFAULT_STATE.bells,
      days: parsed.days && typeof parsed.days === 'object' ? { ...DEFAULT_STATE.days, ...parsed.days } : DEFAULT_STATE.days,
      hwItems,
      theme,
      bigFont: Boolean(parsed.bigFont ?? parsed.big),
      notifications: {
        ...DEFAULT_STATE.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveSchoolState(state: SchoolState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted webviews
  }
}
