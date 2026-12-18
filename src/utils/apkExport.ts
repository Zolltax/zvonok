import JSZip from 'jszip';

export async function downloadAndroidCapacitorBundle(): Promise<void> {
  const zip = new JSZip();

  zip.file(
    'package.json',
    JSON.stringify(
      {
        name: 'zvonok-android',
        version: '1.0.0',
        private: true,
        scripts: {
          build: 'vite build',
          'cap:init': 'npx cap add android',
          'cap:sync': 'npx cap sync android',
          'apk:debug': 'cd android && ./gradlew assembleDebug',
        },
        dependencies: {
          '@capacitor/android': '^7.0.0',
          '@capacitor/core': '^7.0.0',
          '@capacitor/local-notifications': '^7.0.0',
        },
        devDependencies: {
          '@capacitor/cli': '^7.0.0',
        },
      },
      null,
      2,
    ),
  );

  zip.file(
    'capacitor.config.ts',
    `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ua.school.zvonok',
  appName: 'Звонок',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_bell',
      iconColor: '#173f35',
    },
  },
};

export default config;
`,
  );

  zip.file(
    'src/nativeNotifications.ts',
    `import { LocalNotifications } from '@capacitor/local-notifications';
import type { LessonItem } from './types';

/**
 * Планирует точные будильники/уведомления на Android даже при закрытом приложении:
 * 1) За 1 минуту до каждого онлайн-урока
 * 2) В 11:50 — «Пора идти в школу», если есть очные уроки во второй половине дня
 */
export async function scheduleAndroidReminders(
  lessonsByWeekday: Record<number, LessonItem[]>,
  enableOnline1m: boolean,
  enableDeparture1150: boolean,
) {
  const perm = await LocalNotifications.requestPermissions();
  if (perm.display !== 'granted') return;

  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({ notifications: pending.notifications });
  }

  const notifications: Parameters<typeof LocalNotifications.schedule>[0]['notifications'] = [];
  let idCounter = 100;

  for (const [dayStr, lessons] of Object.entries(lessonsByWeekday)) {
    const jsWeekday = Number(dayStr); // 0=Sun..6=Sat
    const capWeekday = jsWeekday + 1; // Capacitor: 1=Sun..7=Sat

    if (enableOnline1m) {
      for (const lesson of lessons) {
        if (!lesson.isOnline || lesson.startSec === null) continue;
        const triggerSec = Math.max(0, lesson.startSec - 60);
        const hour = Math.floor(triggerSec / 3600);
        const minute = Math.floor((triggerSec % 3600) / 60);
        notifications.push({
          id: idCounter++,
          title: \`Через 1 минуту онлайн-урок: \${lesson.name}\`,
          body: \`Начало в \${lesson.start}. Пора подключаться!\`,
          schedule: {
            on: { weekday: capWeekday, hour, minute },
            allowWhileIdle: true,
          },
        });
      }
    }

    if (enableDeparture1150) {
      const afternoon = lessons.find((l) => !l.isOnline && (l.startSec ?? 0) >= 11 * 3600 + 50 * 60);
      if (afternoon) {
        notifications.push({
          id: idCounter++,
          title: '11:50 — Пора идти в школу!',
          body: \`Урок «\${afternoon.name}» начинается в \${afternoon.start}\`,
          schedule: {
            on: { weekday: capWeekday, hour: 11, minute: 50 },
            allowWhileIdle: true,
          },
        });
      }
    }
  }

  if (notifications.length > 0) {
    await LocalNotifications.schedule({ notifications });
  }
}
`,
  );

  zip.file(
    '.github/workflows/build-apk.yml',
    `name: Build Android APK
on:
  workflow_dispatch:
  push:
    branches: [main]

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - run: npm install
      - run: npm run build
      - run: npx cap add android
      - run: npx cap sync android
      - run: cd android && chmod +x gradlew && ./gradlew assembleDebug
      - uses: actions/upload-artifact@v4
        with:
          name: zvonok-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
`,
  );

  zip.file(
    'README_APK.md',
    `# Сборка Android APK для «Звонок»

## Вариант 1 — Мгновенная установка без компьютера (PWA / WebAPK)
1. Откройте сайт «Звонок» в браузере **Google Chrome** на Android.
2. Нажмите кнопку **«Установить приложение»** в разделе **Настройки** (или меню Chrome -> «Добавить на гл. экран»).
3. Android установит полноценное приложение с иконкой, офлайн-работой и уведомлениями.

## Вариант 2 — Нативный файл .apk через Capacitor + GitHub Actions (без Android Studio)
1. Скопируйте файлы этого архива в корень вашего репозитория с приложением «Звонок».
2. Отправьте код на GitHub в ветку \`main\`.
3. В разделе **Actions** выберите **Build Android APK** и скачайте готовый \`app-debug.apk\`.

## Вариант 3 — Локальная сборка APK на компьютере
\`\`\`bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
\`\`\`
Готовый APK будет находиться по пути:
\`android/app/build/outputs/apk/debug/app-debug.apk\`
`,
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'zvonok-android-apk-kit.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
