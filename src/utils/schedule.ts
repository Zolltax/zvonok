import { DAY_NAMES } from '../data/defaults';
import type {
  BellSlot,
  LessonItem,
  NextReminderPreview,
  ReminderEvent,
  ScheduleStatus,
  SchoolState,
} from '../types/school';

export function parseTimeToSeconds(timeStr: string): number | null {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 3600 + m * 60;
}

export function formatTimeFromSeconds(sec: number): string {
  const h = Math.floor(sec / 3600) % 24;
  const m = Math.floor((sec % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function parseBells(bellsText: string): BellSlot[] {
  return bellsText
    .split('\n')
    .map((line, index): BellSlot | null => {
      const parts = line.split('-').map((p) => p.trim());
      if (parts.length < 2) return null;
      const startSec = parseTimeToSeconds(parts[0]);
      const endSec = parseTimeToSeconds(parts[1]);
      if (startSec === null || endSec === null) return null;
      return {
        index,
        start: formatTimeFromSeconds(startSec),
        end: formatTimeFromSeconds(endSec),
        startSec,
        endSec,
      };
    })
    .filter((slot): slot is BellSlot => slot !== null);
}

export function parseLessonsForDay(
  state: Pick<SchoolState, 'bells' | 'days' | 'notifications'>,
  dayIndex: number,
): LessonItem[] {
  const bellLines = state.bells.trim().split('\n');
  const dayLines = (state.days[dayIndex] || '').split('\n');
  const cutoffSec = parseTimeToSeconds(state.notifications.onlineCutoff || '11:50') ?? 11 * 3600 + 50 * 60;

  return dayLines
    .map((rawLine, index): LessonItem | null => {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed === '-') return null;

      const segments = trimmed.split(',').map((s) => s.trim());
      const name = segments[0] || '';
      if (!name || name === '-') return null;

      let room = '';
      let modeOverride: 'auto' | 'online' | 'school' = 'auto';

      for (let i = 1; i < segments.length; i++) {
        const seg = segments[i];
        const lower = seg.toLowerCase();
        if (lower === 'онлайн' || lower === 'online') {
          modeOverride = 'online';
        } else if (lower === 'школа' || lower === 'очно' || lower === 'school') {
          modeOverride = 'school';
        } else if (seg) {
          room = room ? `${room}, ${seg}` : seg;
        }
      }

      const bellParts = (bellLines[index] || '').split('-').map((p) => p.trim());
      const startSec = bellParts[0] ? parseTimeToSeconds(bellParts[0]) : null;
      const endSec = bellParts[1] ? parseTimeToSeconds(bellParts[1]) : null;
      const start = startSec !== null ? formatTimeFromSeconds(startSec) : bellParts[0] || '';
      const end = endSec !== null ? formatTimeFromSeconds(endSec) : bellParts[1] || '';

      const isOnline =
        modeOverride === 'online'
          ? true
          : modeOverride === 'school'
            ? false
            : startSec !== null
              ? startSec < cutoffSec
              : false;

      return {
        index,
        name,
        room,
        start,
        end,
        startSec,
        endSec,
        isOnline,
        modeOverride,
      };
    })
    .filter((item): item is LessonItem => item !== null);
}

export function serializeLessonLine(lesson: {
  name: string;
  room: string;
  modeOverride: 'auto' | 'online' | 'school';
}): string {
  const name = lesson.name.trim();
  if (!name) return '-';
  const parts = [name];
  if (lesson.room.trim()) {
    parts.push(lesson.room.trim());
  }
  if (lesson.modeOverride === 'online') {
    parts.push('онлайн');
  } else if (lesson.modeOverride === 'school') {
    parts.push('школа');
  }
  return parts.join(', ');
}

export function computeScheduleStatus(
  state: Pick<SchoolState, 'bells' | 'days' | 'notifications'>,
  now: Date,
): ScheduleStatus {
  const dayIndex = now.getDay();
  const dayLessons = parseLessonsForDay(state, dayIndex);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (let idx = 0; idx < dayLessons.length; idx++) {
    const lesson = dayLessons[idx];
    if (lesson.startSec === null || lesson.endSec === null) continue;

    if (nowSec < lesson.startSec) {
      const prevLesson = idx > 0 ? dayLessons[idx - 1] : null;
      const breakStart = prevLesson?.endSec ?? Math.max(0, lesson.startSec - 1800);
      const totalWindow = Math.max(1, lesson.startSec - breakStart);
      const elapsed = Math.max(0, nowSec - breakStart);
      const progressPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalWindow) * 100)));
      const left = lesson.startSec - nowSec;

      return {
        kind: 'before',
        activeLessonIndex: -1,
        nextOrCurrentLesson: lesson,
        secondsLeft: left,
        formattedTime: formatCountdown(left),
        headline: `До начала: ${lesson.name}`,
        subline: `${lesson.isOnline ? 'Онлайн-урок' : 'В школе'}${lesson.room ? ` · каб. ${lesson.room}` : ''} · ${lesson.start}–${lesson.end}`,
        progressPercent,
      };
    }

    if (nowSec < lesson.endSec) {
      const totalWindow = Math.max(1, lesson.endSec - lesson.startSec);
      const elapsed = Math.max(0, nowSec - lesson.startSec);
      const progressPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalWindow) * 100)));
      const left = lesson.endSec - nowSec;

      return {
        kind: 'during',
        activeLessonIndex: lesson.index,
        nextOrCurrentLesson: lesson,
        secondsLeft: left,
        formattedTime: formatCountdown(left),
        headline: `${lesson.name}`,
        subline: `До конца урока · ${lesson.isOnline ? 'Онлайн' : 'В школе'}${lesson.room ? ` · каб. ${lesson.room}` : ''}`,
        progressPercent,
      };
    }
  }

  return {
    kind: 'free',
    activeLessonIndex: -1,
    nextOrCurrentLesson: null,
    secondsLeft: 0,
    formattedTime: 'Свободен',
    headline: dayLessons.length === 0 ? `${DAY_NAMES[dayIndex]} — выходной` : 'Уроков сегодня больше нет',
    subline: dayLessons.length === 0 ? 'Можно отдыхать и готовиться к завтрашнему дню' : 'Все занятия на сегодня завершены',
    progressPercent: 100,
  };
}

export function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeUpcomingReminders(
  state: Pick<SchoolState, 'bells' | 'days' | 'notifications'>,
  now: Date,
): ReminderEvent[] {
  const events: ReminderEvent[] = [];
  const dayIndex = now.getDay();
  const lessons = parseLessonsForDay(state, dayIndex);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const dateKey = getDateKey(now);

  if (state.notifications.onlineMinuteBefore) {
    for (const lesson of lessons) {
      if (!lesson.isOnline || lesson.startSec === null) continue;
      const diff = lesson.startSec - nowSec;
      if (diff > 0 && diff <= 60) {
        events.push({
          id: `online-1m-${dateKey}-${lesson.index}`,
          type: 'online-1m',
          title: `Через 1 минуту онлайн-урок: ${lesson.name}`,
          body: `Урок ${lesson.index + 1} начинается в ${lesson.start}. Пора подключаться!`,
        });
      }
    }
  }

  if (state.notifications.schoolDeparture1150) {
    const departureSec = 11 * 3600 + 50 * 60; // 11:50:00
    const afternoonSchoolLesson = lessons.find(
      (l) => !l.isOnline && l.startSec !== null && l.startSec >= departureSec,
    );
    if (afternoonSchoolLesson && nowSec >= departureSec && nowSec < departureSec + 60) {
      events.push({
        id: `departure-1150-${dateKey}`,
        type: 'departure-1150',
        title: '11:50 — Пора идти в школу!',
        body: `В ${afternoonSchoolLesson.start} начинается «${afternoonSchoolLesson.name}»${afternoonSchoolLesson.room ? ` (каб. ${afternoonSchoolLesson.room})` : ''}.`,
      });
    }
  }

  return events;
}

export function getNextReminderPreview(
  state: Pick<SchoolState, 'bells' | 'days' | 'notifications'>,
  now: Date,
): NextReminderPreview | null {
  const dayIndex = now.getDay();
  const lessons = parseLessonsForDay(state, dayIndex);
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const candidates: Array<{ triggerSec: number; preview: NextReminderPreview }> = [];

  if (state.notifications.onlineMinuteBefore) {
    for (const lesson of lessons) {
      if (!lesson.isOnline || lesson.startSec === null) continue;
      const triggerSec = lesson.startSec - 60;
      if (triggerSec >= nowSec) {
        candidates.push({
          triggerSec,
          preview: {
            timeLabel: formatTimeFromSeconds(triggerSec),
            description: `За 1 мин до онлайн-урока «${lesson.name}»`,
            type: 'online-1m',
          },
        });
      }
    }
  }

  if (state.notifications.schoolDeparture1150) {
    const departureSec = 11 * 3600 + 50 * 60;
    const afternoonLesson = lessons.find(
      (l) => !l.isOnline && l.startSec !== null && l.startSec >= departureSec,
    );
    if (afternoonLesson && departureSec >= nowSec) {
      candidates.push({
        triggerSec: departureSec,
        preview: {
          timeLabel: '11:50',
          description: `Пора идти в школу (урок «${afternoonLesson.name}» в ${afternoonLesson.start})`,
          type: 'departure-1150',
        },
      });
    }
  }

  candidates.sort((a, b) => a.triggerSec - b.triggerSec);
  return candidates[0]?.preview ?? null;
}
