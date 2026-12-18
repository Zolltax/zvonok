import React, { useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { FORMULAS } from '../data/defaults';

export const FormulasView: React.FC = () => {
  const [category, setCategory] = useState<'Все' | 'Математика' | 'Физика'>('Все');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = FORMULAS.filter((item) => {
    if (category !== 'Все' && item.category !== category) return false;
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.formula.toLowerCase().includes(normalizedQuery) ||
      (item.note && item.note.toLowerCase().includes(normalizedQuery))
    );
  });

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section aria-labelledby="formulas-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="formulas-heading" className="text-2xl font-extrabold" style={{ color: 'var(--ink)' }}>
            Формулы
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
            Математика и физика · Нажмите на формулу, чтобы скопировать
          </p>
        </div>

        <div
          className="inline-flex p-1 rounded-xl border"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          {(['Все', 'Математика', 'Физика'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--hi)' : 'transparent',
                  color: active ? 'var(--hi-ink)' : 'var(--mute)',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--mute)' }}
        />
        <label htmlFor="formulas-search" className="sr-only">
          Поиск формул
        </label>
        <input
          id="formulas-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Найти формулу (например, Ньютона или дискриминант)"
          className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl text-sm border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        />
      </div>

      {filtered.length === 0 ? (
        <div
          className="rounded-2xl p-8 text-center border"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <p className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
            Ничего не найдено
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
            Попробуйте изменить запрос или выбрать категорию «Все».
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleCopy(item.id, `${item.title}: ${item.formula}`)}
                className="rounded-2xl p-5 border text-left flex flex-col justify-between gap-4 cursor-pointer transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: isCopied ? 'var(--hi)' : 'var(--border)',
                }}
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--mute)' }}>
                      {item.category}
                    </div>
                    <h2 className="mt-1 text-base font-bold" style={{ color: 'var(--ink)' }}>
                      {item.title}
                    </h2>
                  </div>
                  <span className="shrink-0 mt-0.5" style={{ color: isCopied ? 'var(--hi)' : 'var(--mute)' }}>
                    {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </span>
                </div>

                <div>
                  <div
                    className="font-mono-num text-xl font-bold tracking-tight"
                    style={{ color: 'var(--hi)' }}
                  >
                    {item.formula}
                  </div>
                  {item.note && (
                    <p className="mt-1.5 text-xs" style={{ color: 'var(--mute)' }}>
                      {item.note}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
