import React, { useEffect, useMemo, useState } from 'react';
import { BellRing, WifiOff, X } from 'lucide-react';
import { THEMES } from './data/defaults';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type { NotificationSettings, ReminderEvent, SchoolState, TabId, ThemeId } from './types/school';
import {
  dispatchSystemNotification,
  hasBeenTriggered,
  playSchoolBellChime,
} from './utils/notifications';
import {
  computeScheduleStatus,
  computeUpcomingReminders,
  getNextReminderPreview,
  parseLessonsForDay,
} from './utils/schedule';
import { loadSchoolState, saveSchoolState } from './utils/storage';
import { FormulasView } from './components/FormulasView';
import { HomeworkView } from './components/HomeworkView';
import { MovaView } from './components/MovaView';
import { Navigation } from './components/Navigation';
import { ScheduleView } from './components/ScheduleView';
import { SettingsView } from './components/SettingsView';
import { TodayView } from './components/TodayView';

export default function App() {
  const [state, setState] = useState<SchoolState>(() => loadSchoolState());
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeAlert, setActiveAlert] = useState<ReminderEvent | null>(null);
  const isOnline = useOnlineStatus();

  // Persist state whenever it changes
  useEffect(() => {
    saveSchoolState(state);
  }, [state]);

  // Apply theme CSS variables and font scaling
  useEffect(() => {
    const palette = THEMES[state.theme] || THEMES['Доска'];
    const root = document.documentElement;
    root.style.setProperty('--bg', palette.bg);
    root.style.setProperty('--card', palette.card);
    root.style.setProperty('--card-elevated', palette.cardElevated);
    root.style.setProperty('--border', palette.border);
    root.style.setProperty('--ink', palette.ink);
    root.style.setProperty('--mute', palette.mute);
    root.style.setProperty('--hi', palette.hi);
    root.style.setProperty('--hi-ink', palette.hiInk);
    root.style.fontSize = state.bigFont ? '19px' : '16px';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', palette.bg);
    }
  }, [state.theme, state.bigFont]);

  // 1-second clock tick & scheduled reminder watcher
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = new Date();
      setNow(current);

      const events = computeUpcomingReminders(state, current);
      for (const evt of events) {
        if (!hasBeenTriggered(evt.id)) {
          setActiveAlert(evt);
          if (state.notifications.soundEnabled) {
            playSchoolBellChime();
          }
          void dispatchSystemNotification(evt);
        }
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [state]);

  const status = useMemo(() => computeScheduleStatus(state, now), [state, now]);
  const todayLessons = useMemo(() => parseLessonsForDay(state, now.getDay()), [state, now]);
  const nextReminder = useMemo(() => getNextReminderPreview(state, now), [state, now]);
  const pendingHomework = useMemo(
    () => state.hwItems.filter((item) => !item.done),
    [state.hwItems],
  );

  const handleSaveSchedule = (days: Record<number, string>, bells: string) => {
    setState((prev) => ({ ...prev, days, bells }));
  };

  const handleAddHomework = (text: string) => {
    const newItem = {
      id: `hw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text,
      done: false,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      hwItems: [newItem, ...prev.hwItems],
    }));
  };

  const handleToggleHomework = (id: string) => {
    setState((prev) => ({
      ...prev,
      hwItems: prev.hwItems.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    }));
  };

  const handleDeleteHomework = (id: string) => {
    setState((prev) => ({
      ...prev,
      hwItems: prev.hwItems.filter((item) => item.id !== id),
    }));
  };

  const handleClearDoneHomework = () => {
    setState((prev) => ({
      ...prev,
      hwItems: prev.hwItems.filter((item) => !item.done),
    }));
  };

  const handleSelectTheme = (theme: ThemeId) => {
    setState((prev) => ({ ...prev, theme }));
  };

  const handleToggleBigFont = () => {
    setState((prev) => ({ ...prev, bigFont: !prev.bigFont }));
  };

  const handleUpdateNotifications = (patch: Partial<NotificationSettings>) => {
    setState((prev) => ({
      ...prev,
      notifications: { ...prev.notifications, ...patch },
    }));
  };

  const handleTestNotification = (kind: 'online-1m' | 'departure-1150') => {
    const sample: ReminderEvent =
      kind === 'online-1m'
        ? {
            id: `test-online-${Date.now()}`,
            type: 'online-1m',
            title: 'Через 1 минуту онлайн-урок: Геометрія',
            body: 'Тестовое напоминание перед началом онлайн-занятия.',
          }
        : {
            id: `test-1150-${Date.now()}`,
            type: 'departure-1150',
            title: '11:50 — Пора идти в школу!',
            body: 'Тестовое напоминание: следующий урок в школе в 12:25.',
          };

    setActiveAlert(sample);
    if (state.notifications.soundEnabled) {
      playSchoolBellChime();
    }
    void dispatchSystemNotification(sample);
  };

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      <Navigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingHomeworkCount={pendingHomework.length}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12">
        {/* Live Alert Banner (appears only when reminder triggers or tested) */}
        {activeAlert && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-2xl p-4 border flex items-start justify-between gap-4 shadow-lg"
            style={{
              backgroundColor: 'var(--card-elevated)',
              borderColor: 'var(--hi)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--hi)', color: 'var(--hi-ink)' }}
              >
                <BellRing className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold" style={{ color: 'var(--hi)' }}>
                  {activeAlert.title}
                </div>
                <div className="mt-0.5 text-sm" style={{ color: 'var(--ink)' }}>
                  {activeAlert.body}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveAlert(null)}
              aria-label="Закрыть уведомление"
              className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              style={{ color: 'var(--mute)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'today' && (
          <TodayView
            now={now}
            status={status}
            lessons={todayLessons}
            nextReminder={nextReminder}
            pendingHomework={pendingHomework}
            onNavigate={setActiveTab}
            onToggleHomework={handleToggleHomework}
            onTestBell={playSchoolBellChime}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleView
            state={state}
            initialDay={now.getDay() || 1}
            onSaveSchedule={handleSaveSchedule}
          />
        )}

        {activeTab === 'homework' && (
          <HomeworkView
            items={state.hwItems}
            onAdd={handleAddHomework}
            onToggle={handleToggleHomework}
            onDelete={handleDeleteHomework}
            onClearDone={handleClearDoneHomework}
          />
        )}

        {activeTab === 'formulas' && <FormulasView />}

        {activeTab === 'mova' && <MovaView />}

        {activeTab === 'settings' && (
          <SettingsView
            theme={state.theme}
            bigFont={state.bigFont}
            notifications={state.notifications}
            onSelectTheme={handleSelectTheme}
            onToggleBigFont={handleToggleBigFont}
            onUpdateNotifications={handleUpdateNotifications}
            onTestNotification={handleTestNotification}
            onTestBell={playSchoolBellChime}
          />
        )}
      </main>

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold border shadow-lg"
          style={{
            backgroundColor: 'var(--card-elevated)',
            borderColor: 'var(--hi)',
            color: 'var(--ink)',
          }}
        >
          <WifiOff className="w-4 h-4 shrink-0" style={{ color: 'var(--hi)' }} />
          <span>Офлайн-режим — данные сохранены локально</span>
        </div>
      )}
    </div>
  );
}
