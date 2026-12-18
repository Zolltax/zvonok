import type { ReminderEvent } from '../types/school';

const TRIGGERED_STORAGE_KEY = 'zvonok_triggered_alerts';

function getTriggeredSet(): Set<string> {
  try {
    const raw = localStorage.getItem(TRIGGERED_STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.slice(-50)) : new Set();
  } catch {
    return new Set();
  }
}

function markTriggered(id: string): void {
  try {
    const set = getTriggeredSet();
    set.add(id);
    localStorage.setItem(TRIGGERED_STORAGE_KEY, JSON.stringify(Array.from(set).slice(-50)));
  } catch {
    // ignore storage errors
  }
}

export function hasBeenTriggered(id: string): boolean {
  return getTriggeredSet().has(id);
}

export function playSchoolBellChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [880, 1108.73, 1318.51];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.16, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.7);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore audio context restrictions before user gesture
  }
}

export type NotificationPermissionState = NotificationPermission | 'unsupported';

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const res = await Notification.requestPermission();
    return res;
  } catch {
    return Notification.permission;
  }
}

export async function dispatchSystemNotification(event: ReminderEvent): Promise<boolean> {
  markTriggered(event.id);
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(event.title, {
          body: event.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: event.id,
          requireInteraction: true,
        });
        return true;
      }
    }
    new Notification(event.title, {
      body: event.body,
      icon: '/pwa-192x192.png',
      tag: event.id,
    });
    return true;
  } catch {
    return false;
  }
}
