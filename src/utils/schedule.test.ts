import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_STATE } from '../data/defaults';
import {
  computeScheduleStatus,
  computeUpcomingReminders,
  getNextReminderPreview,
  parseLessonsForDay,
} from './schedule';

function makeTime(dayOfWeek: number, hour: number, minute: number, second = 0): Date {
  // 2026-12-14 is Monday (day 1)
  const baseDay = 13 + dayOfWeek; // Sunday = 13, Monday = 14, ..., Saturday = 19
  return new Date(2026, 11, baseDay, hour, minute, second);
}

test('parses Monday lessons and assigns online vs school based on 11:50 cutoff', () => {
  const lessons = parseLessonsForDay(DEFAULT_STATE, 1);
  assert.equal(lessons.length, 7);
  assert.equal(lessons[0].name, 'геометрія');
  assert.equal(lessons[0].isOnline, true);
  assert.equal(lessons[2].start, '10:20');
  assert.equal(lessons[2].isOnline, true);
  assert.equal(lessons[3].name, 'англійська мова');
  assert.equal(lessons[3].start, '12:25');
  assert.equal(lessons[3].isOnline, false);
});

test('supports explicit room and online/school overrides in lesson lines', () => {
  const customState = {
    ...DEFAULT_STATE,
    days: {
      ...DEFAULT_STATE.days,
      1: 'алгебра, 204, школа\n-\nфизика, Zoom, онлайн',
    },
  };
  const lessons = parseLessonsForDay(customState, 1);
  assert.equal(lessons.length, 2);
  assert.equal(lessons[0].room, '204');
  assert.equal(lessons[0].isOnline, false);
  assert.equal(lessons[1].index, 2);
  assert.equal(lessons[1].room, 'Zoom');
  assert.equal(lessons[1].isOnline, true);
});

test('computes countdown before first lesson, during lesson, and free after last lesson', () => {
  const before = computeScheduleStatus(DEFAULT_STATE, makeTime(1, 8, 25, 0));
  assert.equal(before.kind, 'before');
  assert.equal(before.formattedTime, '05:00');
  assert.equal(before.activeLessonIndex, -1);

  const during = computeScheduleStatus(DEFAULT_STATE, makeTime(1, 8, 45, 0));
  assert.equal(during.kind, 'during');
  assert.equal(during.activeLessonIndex, 0);
  assert.equal(during.formattedTime, '30:00');

  const after = computeScheduleStatus(DEFAULT_STATE, makeTime(1, 16, 0, 0));
  assert.equal(after.kind, 'free');
  assert.equal(after.formattedTime, 'Свободен');
});

test('triggers 1-minute before online lesson reminder only for online lessons', () => {
  // 08:29:15 -> 45s before first online lesson (08:30)
  const onlineAlert = computeUpcomingReminders(DEFAULT_STATE, makeTime(1, 8, 29, 15));
  assert.equal(onlineAlert.length, 1);
  assert.equal(onlineAlert[0].type, 'online-1m');
  assert.match(onlineAlert[0].title, /геометрія/);

  // 12:24:15 -> 45s before 4th lesson (12:25), which is in-person, so NOT an online alert
  const inPersonNoAlert = computeUpcomingReminders(DEFAULT_STATE, makeTime(1, 12, 24, 15));
  assert.equal(inPersonNoAlert.length, 0);
});

test('triggers 11:50 school departure reminder when afternoon in-person lessons exist', () => {
  const departureAlert = computeUpcomingReminders(DEFAULT_STATE, makeTime(1, 11, 50, 10));
  assert.equal(departureAlert.length, 1);
  assert.equal(departureAlert[0].type, 'departure-1150');
  assert.match(departureAlert[0].title, /Пора идти в школу/);

  // Sunday has no lessons -> no 11:50 reminder
  const sundayAlert = computeUpcomingReminders(DEFAULT_STATE, makeTime(0, 11, 50, 10));
  assert.equal(sundayAlert.length, 0);
});

test('preview shows next upcoming reminder accurately', () => {
  const morningPreview = getNextReminderPreview(DEFAULT_STATE, makeTime(1, 10, 25, 0));
  assert.ok(morningPreview);
  assert.equal(morningPreview.timeLabel, '11:50');
  assert.equal(morningPreview.type, 'departure-1150');
});
