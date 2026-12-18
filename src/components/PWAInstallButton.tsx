import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hi)] cursor-pointer'
            : 'inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hi)] cursor-pointer'
        }
        style={{
          backgroundColor: 'var(--hi)',
          color: 'var(--hi-ink)',
        }}
      >
        {isIOS ? <Smartphone className="w-4 h-4 shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
        <span>{isInstallable ? 'Установить на телефон' : 'Как установить на Android / iOS'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 shadow-2xl border"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <h3 id="pwa-guide-title" className="text-lg font-bold">
              {isIOS ? 'Установка на iPhone / iPad' : 'Установка на Android (WebAPK)'}
            </h3>
            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed" style={{ color: 'var(--mute)' }}>
                <li>1. Откройте «Звонок» в браузере Safari.</li>
                <li>2. Нажмите кнопку «Поделиться» в нижней панели.</li>
                <li>3. Выберите «На экран „Домой“» и подтвердите добавление.</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm leading-relaxed" style={{ color: 'var(--mute)' }}>
                <li>1. Откройте «Звонок» в браузере Google Chrome на Android.</li>
                <li>2. Нажмите меню (три точки справа сверху) и выберите «Установить приложение» или «Добавить на главный экран».</li>
                <li>3. Приложение появится на рабочем столе как обычный Android APK и будет работать без интернета.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl font-bold text-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--hi)',
                color: 'var(--hi-ink)',
              }}
            >
              Понятно
            </button>
          </div>
        </div>
      )}
    </>
  );
};
