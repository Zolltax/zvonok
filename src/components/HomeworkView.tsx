import React, { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { HomeworkItem } from '../types/school';

interface HomeworkViewProps {
  items: HomeworkItem[];
  onAdd: (text: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClearDone: () => void;
}

export const HomeworkView: React.FC<HomeworkViewProps> = ({
  items,
  onAdd,
  onToggle,
  onDelete,
  onClearDone,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [filter, setFilter] = useState<'active' | 'done' | 'all'>('active');

  const activeCount = items.filter((i) => !i.done).length;
  const doneCount = items.filter((i) => i.done).length;

  const filteredItems = items.filter((item) => {
    if (filter === 'active') return !item.done;
    if (filter === 'done') return item.done;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setErrorMsg('Введите предмет и задание');
      return;
    }
    setErrorMsg('');
    onAdd(trimmed);
    setInputValue('');
  };

  return (
    <section aria-labelledby="homework-heading" className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="homework-heading" className="text-2xl font-extrabold" style={{ color: 'var(--ink)' }}>
            Домашнее задание
          </h1>
          <p className="mt-1 text-sm font-mono-num" style={{ color: 'var(--mute)' }}>
            Осталось: {activeCount} · Выполнено: {doneCount}
          </p>
        </div>

        <div
          className="inline-flex p-1 rounded-xl border"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {(['active', 'done', 'all'] as const).map((tab) => {
            const labels = { active: 'Активные', done: 'Готовые', all: 'Все' };
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hi)' : 'transparent',
                  color: active ? 'var(--hi-ink)' : 'var(--mute)',
                }}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl p-4 sm:p-5 border space-y-3"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="homework-input" className="sr-only">
              Новое домашнее задание
            </label>
            <input
              id="homework-input"
              type="text"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Алгебра: № 412, повторить формулы"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl text-base border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: errorMsg ? '#f87171' : 'var(--border)',
                color: 'var(--ink)',
              }}
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] px-6 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--hi)',
              color: 'var(--hi-ink)',
            }}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Добавить</span>
          </button>
        </div>
        {errorMsg && (
          <p role="alert" className="text-xs font-semibold text-red-400">
            {errorMsg}
          </p>
        )}
      </form>

      {/* Homework list */}
      <div
        className="rounded-2xl p-5 border space-y-3"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        {filteredItems.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
              {filter === 'done' ? 'Выполненных заданий пока нет' : 'Заданий пока нет'}
            </p>
            <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
              {filter === 'done'
                ? 'Отмечайте готовые задания галочкой, чтобы отслеживать прогресс.'
                : 'Добавьте домашнее задание выше — оно сохранится на устройстве.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filteredItems.map((item) => (
              <li
                key={item.id}
                className="rounded-xl p-3.5 border flex items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--border)',
                  opacity: item.done ? 0.72 : 1,
                }}
              >
                <button
                  type="button"
                  onClick={() => onToggle(item.id)}
                  aria-label={item.done ? `Вернуть в активные: ${item.text}` : `Отметить выполненным: ${item.text}`}
                  className="flex items-center gap-3.5 flex-1 min-h-[44px] text-left cursor-pointer"
                >
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors"
                    style={{
                      backgroundColor: item.done ? 'var(--hi)' : 'var(--bg)',
                      borderColor: item.done ? 'var(--hi)' : 'var(--border)',
                      color: item.done ? 'var(--hi-ink)' : 'transparent',
                    }}
                  >
                    <Check className="w-4 h-4" />
                  </span>
                  <span
                    className={`text-base font-medium leading-snug ${item.done ? 'line-through' : ''}`}
                    style={{ color: 'var(--ink)' }}
                  >
                    {item.text}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Удалить задание: ${item.text}`}
                  className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg)',
                    color: 'var(--mute)',
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {doneCount > 0 && (
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClearDone}
              className="min-h-[40px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--mute)' }}
            >
              Очистить выполненные ({doneCount})
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
