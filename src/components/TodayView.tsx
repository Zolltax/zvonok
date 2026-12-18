import React from 'react';
import { Bell, CheckCircle2, Clock, Volume2 } from 'lucide-react';
import { DAY_NAMES } from '../data/defaults';
import type { HomeworkItem, LessonItem, NextReminderPreview, ScheduleStatus, TabId } from '../types/school';

interface TodayViewProps {
  now: Date;
  status: ScheduleStatus;
  lessons: LessonItem[];
  nextReminder: NextReminderPreview | null;
  pendingHomework: HomeworkItem[];
  onNavigate: (tab: TabId) => void;
  onToggleHomework: (id: string) => void;
  onTestBell: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  now,
  status,
  lessons,
  nextReminder,
  pendingHomework,
  onNavigate,
  onToggleHomework,
  onTestBell,
}) => {
  const dayName = DAY_NAMES[now.getDay()];
  const dateLabel = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  const clockLabel = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  return (
    <section aria-labelledby="today-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left column: Countdown Hero + Next Reminder + Quick Homework */}
      <div className="lg:col-span-5 space-y-5">
        <div
          className="rounded-2xl p-6 border"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center justify-between gap-4 text-sm" style={{ color: 'var(--mute)' }}>
            <span id="today-heading" className="font-semibold">
              {dayName} · {dateLabel}
            </span>
            <span className="font-mono-num font-semibold">{clockLabel}</span>
          </div>

          <div className="mt-4">
            <div
              className="font-mono-num font-extrabold tracking-tight leading-none"
              style={{
                fontSize: 'clamp(2.75rem, 6vw, 4.25rem)',
                color: 'var(--hi)',
              }}
              data-testid="countdown-timer"
            >
              {status.formattedTime}
            </div>
            <h1 className="mt-3 text-xl font-bold leading-snug" style={{ color: 'var(--ink)' }}>
              {status.headline}
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
              {status.subline}
            </p>
          </div>

          {status.kind !== 'free' && (
            <div className="mt-5">
              <div
                className="h-2 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'color-mix(in srgb, var(--bg) 75%, transparent)' }}
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${status.progressPercent}%`,
                    backgroundColor: 'var(--hi)',
                  }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-xs font-mono-num" style={{ color: 'var(--mute)' }}>
                <span>{status.kind === 'during' ? 'Идёт урок' : 'Перемена'}</span>
                <span>{status.progressPercent}%</span>
              </div>
            </div>
          )}
        </div>

        {/* Upcoming Notification & Bell Sound Strip */}
        <div
          className="rounded-2xl p-5 border flex flex-col gap-4"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--card-elevated)', color: 'var(--hi)' }}
              >
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                  {nextReminder ? `Напоминание в ${nextReminder.timeLabel}` : 'Напоминания на сегодня'}
                </h2>
                <p className="mt-0.5 text-sm" style={{ color: 'var(--mute)' }}>
                  {nextReminder
                    ? nextReminder.description
                    : 'Все утренние онлайн-предупреждения и звонок 11:50 выполнены или отключены.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onTestBell}
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--card-elevated)',
                color: 'var(--ink)',
                border: '1px solid var(--border)',
              }}
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>Звук звонка</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{ color: 'var(--hi)' }}
            >
              <span>Уведомления</span>
            </button>
          </div>
        </div>

        {/* Quick Homework Preview */}
        <div
          className="rounded-2xl p-5 border"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold" style={{ color: 'var(--ink)' }}>
              Домашние задания
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('homework')}
              className="min-h-[40px] px-3 text-sm font-semibold cursor-pointer rounded-lg"
              style={{ color: 'var(--hi)' }}
            >
              Открыть все ({pendingHomework.length})
            </button>
          </div>

          {pendingHomework.length === 0 ? (
            <p className="mt-3 text-sm" style={{ color: 'var(--mute)' }}>
              Активных заданий нет — всё выполнено!
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pendingHomework.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onToggleHomework(item.id)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: 'var(--card-elevated)',
                      color: 'var(--ink)',
                    }}
                  >
                    <span className="text-sm font-medium">{item.text}</span>
                    <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--mute)' }} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Right column: Today's Lesson List */}
      <div
        className="lg:col-span-7 rounded-2xl p-6 border"
        style={{
          backgroundColor: 'var(--card)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
              Уроки сегодня
            </h2>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--mute)' }}>
              {lessons.length > 0
                ? `${lessons.length} ${lessons.length === 1 ? 'урок' : lessons.length < 5 ? 'урока' : 'уроков'} · Перерыв на дорогу в школу в 11:50`
                : 'Свободный день'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('schedule')}
            className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: 'var(--card-elevated)',
              color: 'var(--ink)',
              border: '1px solid var(--border)',
            }}
          >
            Изменить
          </button>
        </div>

        {lessons.length === 0 ? (
          <div className="mt-6 py-10 text-center rounded-xl" style={{ backgroundColor: 'var(--card-elevated)' }}>
            <Clock className="w-8 h-8 mx-auto mb-2" style={{ color: 'var(--mute)' }} />
            <p className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
              Уроков нет, отдыхайте
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
              Вы можете заполнить расписание в разделе «Уроки».
            </p>
          </div>
        ) : (
          <ol className="mt-4 space-y-2.5">
            {lessons.map((lesson) => {
              const isCurrent = lesson.index === status.activeLessonIndex;
              return (
                <li
                  key={`${lesson.index}-${lesson.name}`}
                  className={`rounded-xl px-4 py-3.5 flex items-center justify-between gap-4 transition-all ${
                    isCurrent ? 'outline-2' : ''
                  }`}
                  style={{
                    backgroundColor: isCurrent ? 'var(--card-elevated)' : 'color-mix(in srgb, var(--bg) 55%, var(--card))',
                    outlineColor: isCurrent ? 'var(--hi)' : 'transparent',
                    border: `1px solid ${isCurrent ? 'var(--hi)' : 'var(--border)'}`,
                  }}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className="font-mono-num text-sm font-bold w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor: isCurrent ? 'var(--hi)' : 'var(--card-elevated)',
                        color: isCurrent ? 'var(--hi-ink)' : 'var(--mute)',
                      }}
                    >
                      {lesson.index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-base font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                        {lesson.name}
                      </div>
                      <div className="mt-0.5 text-xs flex flex-wrap items-center gap-x-2 gap-y-0.5" style={{ color: 'var(--mute)' }}>
                        <span className="font-mono-num">
                          {lesson.start && lesson.end ? `${lesson.start}–${lesson.end}` : 'Время не задано'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.isOnline ? 'Онлайн (уведомление за 1 мин)' : 'В школе'}</span>
                        {lesson.room && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>каб. {lesson.room}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {isCurrent && (
                    <span
                      className="text-xs font-bold whitespace-nowrap shrink-0"
                      style={{ color: 'var(--hi)' }}
                    >
                      Сейчас
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
};
