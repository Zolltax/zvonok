import React, { useEffect, useState } from 'react';
import { Check, Laptop, RotateCcw, School } from 'lucide-react';
import { DAY_NAMES, DAY_SHORT_NAMES, DEFAULT_BELLS } from '../data/defaults';
import type { SchoolState } from '../types/school';
import { parseBells, parseLessonsForDay, serializeLessonLine } from '../utils/schedule';

interface ScheduleViewProps {
  state: SchoolState;
  initialDay: number;
  onSaveSchedule: (days: Record<number, string>, bells: string) => void;
}

interface EditableSlot {
  index: number;
  name: string;
  room: string;
  modeOverride: 'auto' | 'online' | 'school';
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  state,
  initialDay,
  onSaveSchedule,
}) => {
  const [selectedDay, setSelectedDay] = useState<number>(initialDay >= 1 && initialDay <= 6 ? initialDay : 1);
  const [draftDays, setDraftDays] = useState<Record<number, string>>(state.days);
  const [draftBells, setDraftBells] = useState<string>(state.bells);
  const [editMode, setEditMode] = useState<'cards' | 'text'>('cards');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftDays(state.days);
    setDraftBells(state.bells);
  }, [state.days, state.bells]);

  const parsedBells = parseBells(draftBells);
  const slotCount = Math.max(parsedBells.length, 7);

  const getEditableSlots = (day: number): EditableSlot[] => {
    const parsed = parseLessonsForDay(
      {
        bells: draftBells,
        days: draftDays,
        notifications: state.notifications,
      },
      day,
    );
    const byIndex = new Map(parsed.map((l) => [l.index, l]));
    return Array.from({ length: slotCount }, (_, idx) => {
      const existing = byIndex.get(idx);
      return {
        index: idx,
        name: existing?.name ?? '',
        room: existing?.room ?? '',
        modeOverride: existing?.modeOverride ?? 'auto',
      };
    });
  };

  const updateSlot = (slotIdx: number, patch: Partial<EditableSlot>) => {
    const slots = getEditableSlots(selectedDay).map((slot) =>
      slot.index === slotIdx ? { ...slot, ...patch } : slot,
    );
    // Trim trailing empty slots
    let lastNonEmpty = -1;
    for (let i = slots.length - 1; i >= 0; i--) {
      if (slots[i].name.trim()) {
        lastNonEmpty = i;
        break;
      }
    }
    const serialized = slots
      .slice(0, lastNonEmpty + 1)
      .map((s) => serializeLessonLine(s))
      .join('\n');

    setDraftDays((prev) => ({ ...prev, [selectedDay]: serialized }));
    setSavedNotice(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSchedule(draftDays, draftBells);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const slots = getEditableSlots(selectedDay);
  const previewParsed = parseLessonsForDay(
    { bells: draftBells, days: draftDays, notifications: state.notifications },
    selectedDay,
  );
  const previewMap = new Map(previewParsed.map((l) => [l.index, l]));

  return (
    <section aria-labelledby="schedule-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="schedule-heading" className="text-2xl font-extrabold" style={{ color: 'var(--ink)' }}>
            Расписание и звонки
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
            Уроки до {state.notifications.onlineCutoff} по умолчанию отмечены как онлайн. Можно переключить любой урок вручную.
          </p>
        </div>

        <div
          className="inline-flex p-1 rounded-xl border"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            onClick={() => setEditMode('cards')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            style={{
              backgroundColor: editMode === 'cards' ? 'var(--hi)' : 'transparent',
              color: editMode === 'cards' ? 'var(--hi-ink)' : 'var(--mute)',
            }}
          >
            Карточками
          </button>
          <button
            type="button"
            onClick={() => setEditMode('text')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            style={{
              backgroundColor: editMode === 'text' ? 'var(--hi)' : 'transparent',
              color: editMode === 'text' ? 'var(--hi-ink)' : 'var(--mute)',
            }}
          >
            Текстом
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Day lessons editor */}
        <div
          className="lg:col-span-7 rounded-2xl p-5 sm:p-6 border space-y-5"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {/* Day selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="grid grid-cols-6 gap-1.5 w-full sm:w-auto" role="group" aria-label="День недели">
              {[1, 2, 3, 4, 5, 6].map((d) => {
                const active = d === selectedDay;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedDay(d)}
                    className="min-h-[44px] px-3 rounded-xl text-sm font-bold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--hi)' : 'var(--card-elevated)',
                      color: active ? 'var(--hi-ink)' : 'var(--ink)',
                      border: `1px solid ${active ? 'transparent' : 'var(--border)'}`,
                    }}
                  >
                    {DAY_SHORT_NAMES[d]}
                  </button>
                );
              })}
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--mute)' }}>
              {DAY_NAMES[selectedDay]}
            </span>
          </div>

          {editMode === 'cards' ? (
            <div className="space-y-2.5">
              {slots.map((slot) => {
                const bell = parsedBells[slot.index];
                const resolved = previewMap.get(slot.index);
                const isOnlineResolved =
                  slot.modeOverride === 'online'
                    ? true
                    : slot.modeOverride === 'school'
                      ? false
                      : resolved?.isOnline ?? (slot.index < 3);

                return (
                  <div
                    key={slot.index}
                    className="rounded-xl p-3 border grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                    style={{
                      backgroundColor: 'var(--card-elevated)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="sm:col-span-3 flex items-center gap-2">
                      <span
                        className="font-mono-num text-xs font-bold w-6 h-6 rounded-md flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--bg)', color: 'var(--hi)' }}
                      >
                        {slot.index + 1}
                      </span>
                      <span className="font-mono-num text-xs" style={{ color: 'var(--mute)' }}>
                        {bell ? `${bell.start}–${bell.end}` : '—'}
                      </span>
                    </div>

                    <div className="sm:col-span-5">
                      <label className="sr-only" htmlFor={`lesson-name-${slot.index}`}>
                        Предмет {slot.index + 1}
                      </label>
                      <input
                        id={`lesson-name-${slot.index}`}
                        type="text"
                        value={slot.name}
                        placeholder="Окно (пусто)"
                        onChange={(e) => updateSlot(slot.index, { name: e.target.value })}
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg text-sm border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink)',
                        }}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="sr-only" htmlFor={`lesson-room-${slot.index}`}>
                        Кабинет {slot.index + 1}
                      </label>
                      <input
                        id={`lesson-room-${slot.index}`}
                        type="text"
                        value={slot.room}
                        placeholder="Каб."
                        onChange={(e) => updateSlot(slot.index, { room: e.target.value })}
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-sm border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
                        style={{
                          backgroundColor: 'var(--bg)',
                          borderColor: 'var(--border)',
                          color: 'var(--ink)',
                        }}
                      />
                    </div>

                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const nextMode = isOnlineResolved ? 'school' : 'online';
                          updateSlot(slot.index, { modeOverride: nextMode });
                        }}
                        title={isOnlineResolved ? 'Онлайн (нажмите, чтобы сменить на «В школе»)' : 'В школе (нажмите, чтобы сменить на «Онлайн»)'}
                        className="w-full sm:w-auto min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer border whitespace-nowrap"
                        style={{
                          backgroundColor: isOnlineResolved ? 'color-mix(in srgb, var(--hi) 16%, var(--bg))' : 'var(--bg)',
                          borderColor: isOnlineResolved ? 'var(--hi)' : 'var(--border)',
                          color: isOnlineResolved ? 'var(--hi)' : 'var(--mute)',
                        }}
                      >
                        {isOnlineResolved ? <Laptop className="w-3.5 h-3.5" /> : <School className="w-3.5 h-3.5" />}
                        <span>{isOnlineResolved ? 'Онлайн' : 'Школа'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <label htmlFor="schedule-text-area" className="block text-xs mb-2" style={{ color: 'var(--mute)' }}>
                Каждый урок с новой строки: предмет, кабинет. Окно обозначьте знаком «-». Можно дописать «, онлайн» или «, школа».
              </label>
              <textarea
                id="schedule-text-area"
                rows={9}
                value={draftDays[selectedDay] || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraftDays((prev) => ({ ...prev, [selectedDay]: val }));
                  setSavedNotice(false);
                }}
                className="w-full rounded-xl p-3.5 text-sm font-mono-num border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              />
            </div>
          )}
        </div>

        {/* Right: Bells editor & Save */}
        <div
          className="lg:col-span-5 rounded-2xl p-5 sm:p-6 border space-y-4"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
              Звонки
            </h2>
            <button
              type="button"
              onClick={() => {
                setDraftBells(DEFAULT_BELLS);
                setSavedNotice(false);
              }}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 text-xs font-semibold rounded-lg cursor-pointer"
              style={{ color: 'var(--mute)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить</span>
            </button>
          </div>

          <label htmlFor="bells-textarea" className="block text-xs" style={{ color: 'var(--mute)' }}>
            Формат ЧЧ:ММ-ЧЧ:ММ с новой строки для каждого урока по порядку.
          </label>
          <textarea
            id="bells-textarea"
            rows={8}
            value={draftBells}
            onChange={(e) => {
              setDraftBells(e.target.value);
              setSavedNotice(false);
            }}
            className="w-full rounded-xl p-3.5 text-sm font-mono-num border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          />

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--hi)',
              color: 'var(--hi-ink)',
            }}
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4" />
                <span>Сохранено</span>
              </>
            ) : (
              <span>Сохранить расписание</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
};
