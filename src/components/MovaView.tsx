import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { MOVA_RULES } from '../data/defaults';

export const MovaView: React.FC = () => {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLowerCase();

  const filtered = MOVA_RULES.filter((rule) => {
    if (!normalized) return true;
    return (
      rule.title.toLowerCase().includes(normalized) ||
      rule.body.toLowerCase().includes(normalized)
    );
  });

  return (
    <section aria-labelledby="mova-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 id="mova-heading" className="text-2xl font-extrabold" style={{ color: 'var(--ink)' }}>
            Українська мова: коротко
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
            Основные правила правописания и падежи в одной шпаргалке
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--mute)' }}
          />
          <label htmlFor="mova-search" className="sr-only">
            Поиск по памятке
          </label>
          <input
            id="mova-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск правила..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl text-sm border focus-visible:outline-2 focus-visible:outline-[var(--hi)]"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div
          className="rounded-2xl p-8 text-center border"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <p className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
            Правило не найдено
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rule, index) => (
            <article
              key={rule.id}
              className="rounded-2xl p-5 border space-y-2.5"
              style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <h2 className="text-lg font-bold" style={{ color: 'var(--hi)' }}>
                {String(index + 1).padStart(2, '0')}. {rule.title}
              </h2>
              <p
                className="text-sm leading-relaxed whitespace-pre-line"
                style={{ color: 'var(--ink)' }}
              >
                {rule.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
