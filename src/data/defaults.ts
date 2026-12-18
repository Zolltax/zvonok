import type {
  FormulaItem,
  MovaRule,
  SchoolState,
  ThemeId,
  ThemePalette,
} from '../types/school';

export const DAY_NAMES = [
  'Воскресенье',
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
] as const;

export const DAY_SHORT_NAMES: Record<number, string> = {
  1: 'Пн',
  2: 'Вт',
  3: 'Ср',
  4: 'Чт',
  5: 'Пт',
  6: 'Сб',
};

export const DEFAULT_BELLS = [
  '08:30-09:15',
  '09:25-10:10',
  '10:20-11:05',
  '12:25-13:10',
  '13:20-14:05',
  '14:15-15:00',
  '15:10-15:55',
].join('\n');

export const DEFAULT_DAYS: Record<number, string> = {
  1: 'геометрія\nгромадянська освіта\nфізкультура\nанглійська мова\nісторія\nукраїнська література\nбіологія',
  2: 'фізкультура\nмистецтво\nхімія / географія\nалгебра\nукраїнська мова\nукраїнська мова',
  3: 'громадянська освіта\nукраїнська література\nфізика\nанглійська мова\nгеометрія\nукраїнська література\nхімія',
  4: 'фізика\nбіологія\nінформатика / історія\nісторія\nгеографія\nукраїнська мова\nукраїнська мова',
  5: '— / мистецтво\nзарубіжна література\nфізкультура\nукраїнська література\nалгебра\nфізика\nінформатика',
  6: '',
};

export const DEFAULT_STATE: SchoolState = {
  v: 3,
  bells: DEFAULT_BELLS,
  days: DEFAULT_DAYS,
  hwItems: [],
  theme: 'Доска',
  bigFont: false,
  notifications: {
    onlineMinuteBefore: true,
    schoolDeparture1150: true,
    soundEnabled: true,
    onlineCutoff: '11:50',
  },
};

export const THEMES: Record<ThemeId, ThemePalette> = {
  Доска: {
    id: 'Доска',
    label: 'Доска',
    subtitle: 'Школьный зелёный',
    bg: '#173f35',
    card: '#205045',
    cardElevated: '#275f52',
    border: 'rgba(180, 203, 189, 0.22)',
    ink: '#f3f6ee',
    mute: '#b4cbbd',
    hi: '#ffd866',
    hiInk: '#173f35',
    isLight: false,
  },
  Ночь: {
    id: 'Ночь',
    label: 'Ночь',
    subtitle: 'Графит и лаванда',
    bg: '#14141f',
    card: '#232336',
    cardElevated: '#2b2b42',
    border: 'rgba(169, 169, 196, 0.2)',
    ink: '#f2f2fa',
    mute: '#a9a9c4',
    hi: '#b9a2ff',
    hiInk: '#14141f',
    isLight: false,
  },
  Океан: {
    id: 'Океан',
    label: 'Океан',
    subtitle: 'Глубокий синий',
    bg: '#0e2a47',
    card: '#173d63',
    cardElevated: '#1d4a78',
    border: 'rgba(167, 196, 224, 0.22)',
    ink: '#eef6ff',
    mute: '#a7c4e0',
    hi: '#6fe3e1',
    hiInk: '#0e2a47',
    isLight: false,
  },
  Светлая: {
    id: 'Светлая',
    label: 'Светлая',
    subtitle: 'Бумага и кобальт',
    bg: '#f4f6fb',
    card: '#ffffff',
    cardElevated: '#eef2f9',
    border: 'rgba(28, 35, 51, 0.12)',
    ink: '#1c2333',
    mute: '#59627a',
    hi: '#2f55d4',
    hiInk: '#ffffff',
    isLight: true,
  },
  Розовая: {
    id: 'Розовая',
    label: 'Розовая',
    subtitle: 'Сливовый и розовый',
    bg: '#3b1730',
    card: '#54233f',
    cardElevated: '#632b4b',
    border: 'rgba(224, 179, 203, 0.22)',
    ink: '#fff0f7',
    mute: '#e0b3cb',
    hi: '#ff8fc2',
    hiInk: '#3b1730',
    isLight: false,
  },
};

export const FORMULAS: FormulaItem[] = [
  { id: 'pythagoras', category: 'Математика', title: 'Теорема Пифагора', formula: 'a² + b² = c²', note: 'Прямоугольный треугольник' },
  { id: 'discriminant', category: 'Математика', title: 'Дискриминант', formula: 'D = b² − 4ac', note: 'Квадратное уравнение ax² + bx + c = 0' },
  { id: 'roots', category: 'Математика', title: 'Корни уравнения', formula: 'x = (−b ± √D) / 2a', note: 'При D ≥ 0' },
  { id: 'diff-squares', category: 'Математика', title: 'Разность квадратов', formula: 'a² − b² = (a − b)(a + b)' },
  { id: 'square-sum', category: 'Математика', title: 'Квадрат суммы', formula: '(a + b)² = a² + 2ab + b²' },
  { id: 'circle-area', category: 'Математика', title: 'Площадь круга', formula: 'S = πr²' },
  { id: 'triangle-area', category: 'Математика', title: 'Площадь треугольника', formula: 'S = ah / 2' },
  { id: 'sine-law', category: 'Математика', title: 'Теорема синусов', formula: 'a / sin α = 2R' },
  { id: 'cosine-law', category: 'Математика', title: 'Теорема косинусов', formula: 'c² = a² + b² − 2ab·cos γ' },
  { id: 'newton-2', category: 'Физика', title: 'Второй закон Ньютона', formula: 'F = ma', note: 'Сила, масса, ускорение' },
  { id: 'kinetic-energy', category: 'Физика', title: 'Кинетическая энергия', formula: 'E = mv² / 2' },
  { id: 'ohm-law', category: 'Физика', title: 'Закон Ома', formula: 'I = U / R', note: 'Для участка цепи' },
  { id: 'density', category: 'Физика', title: 'Плотность', formula: 'ρ = m / V' },
  { id: 'distance', category: 'Физика', title: 'Путь', formula: 's = vt', note: 'Равномерное движение' },
];

export const MOVA_RULES: MovaRule[] = [
  {
    id: 'apostrof',
    title: 'Апостроф',
    body: 'Перед я, ю, є, ї після б, п, в, м, ф: м’яч, п’ять. Після р: бур’ян. Після префікса на приголосний: об’єкт. Але: свято, цвях (перед губним є інший кореневий приголосний, крім р).',
  },
  {
    id: 'soft-sign',
    title: 'М’який знак',
    body: 'У кінці слова після д, т, з, с, ц, л, н: «Де ти з’їси ці лини». Напр.: мідь, кінець.',
  },
  {
    id: 'prefix-zs',
    title: 'Префікси з- і с-',
    body: 'с- перед к, п, т, ф, х («кафе „Птах“»): сказати, спитати. Інакше з-: зробити.',
  },
  {
    id: 'prefix-pre',
    title: 'Пре-, при-, прі-',
    body: 'пре- означає «дуже»: прегарний. при- означає наближення, приєднання, неповну дію: прийти, пришити. прі-: прізвище, прізвисько, прірва.',
  },
  {
    id: 'ne-verbs',
    title: 'Не з дієсловами',
    body: 'Окремо: не знаю. Разом, якщо без «не» не вживається (ненавидіти) або «недо-» означає «недостатньо» (недобачати).',
  },
  {
    id: 'rule-nine',
    title: 'Правило «дев’ятки»',
    body: 'У загальних словах іншомовного походження після д, т, з, с, ц, ч, ш, ж, р перед приголосним (крім й) пишемо и: диск, цирк, шифр.',
  },
  {
    id: 'cases',
    title: 'Відмінки',
    body: 'Називний: хто? що?\nРодовий: кого? чого?\nДавальний: кому? чому?\nЗнахідний: кого? що?\nОрудний: ким? чим?\nМісцевий: на кому? на чому?\nКличний: звертання (мамо, друже).',
  },
];
