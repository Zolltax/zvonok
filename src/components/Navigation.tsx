import React from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  Settings,
} from 'lucide-react';
import type { TabId } from '../types/school';

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Сегодня', icon: Clock },
  { id: 'schedule', label: 'Уроки', icon: CalendarDays },
  { id: 'homework', label: 'Домашка', icon: CheckSquare },
  { id: 'formulas', label: 'Формулы', icon: BookOpen },
  { id: 'mova', label: 'Мова', icon: Bell },
];

interface NavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  pendingHomeworkCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  pendingHomeworkCount,
}) => {
  return (
    <>
      {/* Top Bar: Mobile compact header + Desktop 3-zone header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 88%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 lg:px-8 h-13 lg:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (1 line, no subtitle/badges) */}
          <button
            type="button"
            onClick={() => onSelectTab('today')}
            className="text-lg lg:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hi)] rounded-md"
            style={{ color: 'var(--ink)' }}
          >
            Звонок
          </button>

          {/* Zone 2: Desktop 5 single-line nav links */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Основная навигация">
            {MAIN_NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hi)] rounded-md"
                  style={{
                    color: isActive ? 'var(--hi)' : 'var(--mute)',
                  }}
                >
                  <span>
                    {item.label}
                    {item.id === 'homework' && pendingHomeworkCount > 0 ? ` (${pendingHomeworkCount})` : ''}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--hi)' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (Settings / Themes & Alerts) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              aria-current={activeTab === 'settings' ? 'page' : undefined}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs lg:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hi)]"
              style={{
                backgroundColor: activeTab === 'settings' ? 'var(--hi)' : 'var(--card)',
                color: activeTab === 'settings' ? 'var(--hi-ink)' : 'var(--ink)',
                border: `1px solid ${activeTab === 'settings' ? 'transparent' : 'var(--border)'}`,
              }}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Настройки</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, 64px height + safe-area) */}
      <nav
        aria-label="Нижняя навигация"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md pb-safe"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--card) 94%, transparent)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="grid grid-cols-6 h-16 max-w-lg mx-auto">
          {[...MAIN_NAV_ITEMS, { id: 'settings' as TabId, label: 'Тема', icon: Settings }].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
                className="flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--hi)]"
                style={{
                  color: isActive ? 'var(--hi)' : 'var(--mute)',
                }}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="mt-1 text-[11px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
