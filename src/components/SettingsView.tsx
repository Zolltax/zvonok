import React, { useState } from 'react';
import { Bell, Check, Download, Smartphone, Type, Volume2 } from 'lucide-react';
import { THEMES } from '../data/defaults';
import type { NotificationSettings, ThemeId } from '../types/school';
import { downloadAndroidCapacitorBundle } from '../utils/apkExport';
import {
  getNotificationPermission,
  requestNotificationPermission,
  type NotificationPermissionState,
} from '../utils/notifications';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  theme: ThemeId;
  bigFont: boolean;
  notifications: NotificationSettings;
  onSelectTheme: (theme: ThemeId) => void;
  onToggleBigFont: () => void;
  onUpdateNotifications: (patch: Partial<NotificationSettings>) => void;
  onTestNotification: (kind: 'online-1m' | 'departure-1150') => void;
  onTestBell: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  bigFont,
  notifications,
  onSelectTheme,
  onToggleBigFont,
  onUpdateNotifications,
  onTestNotification,
  onTestBell,
}) => {
  const [permState, setPermState] = useState<NotificationPermissionState>(() =>
    getNotificationPermission(),
  );
  const [downloadingApk, setDownloadingApk] = useState(false);
  const [apkDone, setApkDone] = useState(false);

  const handleRequestPermission = async () => {
    const res = await requestNotificationPermission();
    setPermState(res);
  };

  const handleDownloadApkKit = async () => {
    setDownloadingApk(true);
    try {
      await downloadAndroidCapacitorBundle();
      setApkDone(true);
      setTimeout(() => setApkDone(false), 3000);
    } finally {
      setDownloadingApk(false);
    }
  };

  const permissionLabel: Record<NotificationPermissionState, string> = {
    granted: 'Разрешены в системе',
    denied: 'Заблокированы в настройках браузера',
    default: 'Ещё не запрошены',
    unsupported: 'Браузер не поддерживает системные push-уведомления (используется баннер и звук)',
  };

  return (
    <section aria-labelledby="settings-heading" className="space-y-6">
      <div>
        <h1 id="settings-heading" className="text-2xl font-extrabold" style={{ color: 'var(--ink)' }}>
          Настройки, уведомления и Android
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--mute)' }}>
          Оформление, крупный шрифт, напоминания об онлайн-уроках и установка на телефон
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Themes & Text */}
        <div className="lg:col-span-6 space-y-6">
          {/* Themes */}
          <div
            className="rounded-2xl p-5 sm:p-6 border space-y-4"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
              Цветовая тема
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(THEMES) as ThemeId[]).map((key) => {
                const palette = THEMES[key];
                const isSelected = theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectTheme(key)}
                    className="min-h-[60px] p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: palette.bg,
                      borderColor: isSelected ? palette.hi : palette.border,
                      color: palette.ink,
                      outline: isSelected ? `2px solid ${palette.hi}` : 'none',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold">{palette.label}</div>
                      <div className="text-xs leading-snug" style={{ color: palette.mute }}>
                        {palette.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{ backgroundColor: palette.hi }}
                        aria-hidden="true"
                      />
                      {isSelected && <Check className="w-4 h-4" style={{ color: palette.hi }} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font size */}
          <div
            className="rounded-2xl p-5 sm:p-6 border space-y-4"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <Type className="w-5 h-5" style={{ color: 'var(--hi)' }} />
              <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
                Размер текста
              </h2>
            </div>
            <p className="text-sm" style={{ color: 'var(--mute)' }}>
              Крупный шрифт увеличивает базовый кегль интерфейса с 16px до 19px для лёгкого чтения с экрана.
            </p>
            <button
              type="button"
              aria-pressed={bigFont}
              onClick={onToggleBigFont}
              className="w-full min-h-[48px] px-4 rounded-xl font-bold text-sm flex items-center justify-between cursor-pointer border"
              style={{
                backgroundColor: bigFont ? 'var(--hi)' : 'var(--card-elevated)',
                color: bigFont ? 'var(--hi-ink)' : 'var(--ink)',
                borderColor: bigFont ? 'transparent' : 'var(--border)',
              }}
            >
              <span>{bigFont ? 'Крупный шрифт включён (19px)' : 'Обычный шрифт (16px)'}</span>
              <span>{bigFont ? 'Выключить' : 'Включить крупный'}</span>
            </button>
          </div>
        </div>

        {/* Right column: Notifications & Android APK */}
        <div className="lg:col-span-6 space-y-6">
          {/* Notifications */}
          <div
            className="rounded-2xl p-5 sm:p-6 border space-y-4"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5" style={{ color: 'var(--hi)' }} />
                <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
                  Уведомления и звонок
                </h2>
              </div>
              {permState !== 'granted' && permState !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleRequestPermission}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--hi)',
                    color: 'var(--hi-ink)',
                  }}
                >
                  Разрешить
                </button>
              )}
            </div>

            <p className="text-xs" style={{ color: 'var(--mute)' }}>
              Статус: {permissionLabel[permState]}
            </p>

            <div className="space-y-2.5">
              <label
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer min-h-[52px]"
                style={{ backgroundColor: 'var(--card-elevated)', borderColor: 'var(--border)' }}
              >
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                    За 1 минуту до онлайн-уроков
                  </div>
                  <div className="text-xs" style={{ color: 'var(--mute)' }}>
                    Сигнал перед началом каждого утреннего онлайн-урока
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.onlineMinuteBefore}
                  onChange={(e) => onUpdateNotifications({ onlineMinuteBefore: e.target.checked })}
                  className="w-5 h-5 accent-[var(--hi)] shrink-0 cursor-pointer"
                />
              </label>

              <div
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border min-h-[52px]"
                style={{ backgroundColor: 'var(--card-elevated)', borderColor: 'var(--border)' }}
              >
                <label htmlFor="online-cutoff-input" className="cursor-pointer">
                  <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                    Граница онлайн-уроков
                  </div>
                  <div className="text-xs" style={{ color: 'var(--mute)' }}>
                    Уроки до этого времени считаются онлайн
                  </div>
                </label>
                <input
                  id="online-cutoff-input"
                  type="time"
                  value={notifications.onlineCutoff}
                  onChange={(e) => {
                    if (e.target.value) {
                      onUpdateNotifications({ onlineCutoff: e.target.value });
                    }
                  }}
                  className="font-mono-num min-h-[40px] px-2.5 py-1 rounded-lg text-sm border shrink-0"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor: 'var(--border)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <label
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer min-h-[52px]"
                style={{ backgroundColor: 'var(--card-elevated)', borderColor: 'var(--border)' }}
              >
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                    Напоминание в 11:50 «Пора идти в школу»
                  </div>
                  <div className="text-xs" style={{ color: 'var(--mute)' }}>
                    Срабатывает в учебные дни перед уроками во второй половине дня
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.schoolDeparture1150}
                  onChange={(e) => onUpdateNotifications({ schoolDeparture1150: e.target.checked })}
                  className="w-5 h-5 accent-[var(--hi)] shrink-0 cursor-pointer"
                />
              </label>

              <label
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer min-h-[52px]"
                style={{ backgroundColor: 'var(--card-elevated)', borderColor: 'var(--border)' }}
              >
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
                    Звуковой сигнал звонка
                  </div>
                  <div className="text-xs" style={{ color: 'var(--mute)' }}>
                    Проигрывать мелодию звонка вместе с уведомлением
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.soundEnabled}
                  onChange={(e) => onUpdateNotifications({ soundEnabled: e.target.checked })}
                  className="w-5 h-5 accent-[var(--hi)] shrink-0 cursor-pointer"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onTestNotification('online-1m')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                Тест: онлайн за 1 мин
              </button>
              <button
                type="button"
                onClick={() => onTestNotification('departure-1150')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                Тест: 11:50 в школу
              </button>
              <button
                type="button"
                onClick={onTestBell}
                className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Звук</span>
              </button>
            </div>
          </div>

          {/* Android APK & PWA */}
          <div
            className="rounded-2xl p-5 sm:p-6 border space-y-4"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5" style={{ color: 'var(--hi)' }} />
              <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
                Android-приложение (APK и PWA)
              </h2>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--mute)' }}>
              На телефоне Android приложение можно установить мгновенно как WebAPK через Chrome (работает офлайн с иконкой на экране) или собрать отдельный установочный файл <strong style={{ color: 'var(--ink)' }}>.apk</strong> через Capacitor с фоновыми будильниками.
            </p>

            <div className="flex flex-wrap gap-3">
              <PWAInstallButton />

              <button
                type="button"
                onClick={handleDownloadApkKit}
                disabled={downloadingApk}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-bold border cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--card-elevated)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                {apkDone ? <Check className="w-4 h-4" style={{ color: 'var(--hi)' }} /> : <Download className="w-4 h-4" />}
                <span>{apkDone ? 'Архив APK-проекта скачан' : 'Скачать Android APK-набор (.zip)'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
