// Общие списки и демо-данные брендбука Kitsu Clothes.
// Файл лида: если нужно что-то поменять — сначала договоримся в команде.

/** Готовые палитры. Каждая роль подобрана так, чтобы текст оставался читаемым (WCAG AA). */
export const PALETTES = [
  {
    id: 'sakura',
    name: 'Сакура',
    jp: '桜',
    note: 'Белая бумага, чёрная тушь и нежная сакура — основная палитра бренда.',
    bg: '#FFFFFF',
    text: '#000000',
    accent: '#E7C3EA',
    onAccent: '#000000',
    deep: '#B054B1',
  },
  {
    id: 'yoru',
    name: 'Ночь',
    jp: '夜',
    note: 'Чёрный фон и яркий сиреневый — для вечерних коллекций и кампаний.',
    bg: '#0A090B',
    text: '#FFFFFF',
    accent: '#B054B1',
    onAccent: '#000000',
    deep: '#ECCFEE',
  },
  {
    id: 'fuji',
    name: 'Глициния',
    jp: '藤',
    note: 'Мягкий сиреневый фон для капсульных коллекций и рассылок.',
    bg: '#F4EAF5',
    text: '#000000',
    accent: '#A682BE',
    onAccent: '#000000',
    deep: '#B054B1',
  },
  {
    id: 'washi',
    name: 'Васи',
    jp: '和紙',
    note: 'Тёплый оттенок рисовой бумаги — спокойный японди без цвета.',
    bg: '#EFEBE4',
    text: '#1B1A18',
    accent: '#1B1A18',
    onAccent: '#EFEBE4',
    deep: '#8C8478',
  },
];

/** Шрифты с поддержкой кириллицы. weights — реально доступные начертания. */
export const FONTS = [
  {
    id: 'milligram',
    name: 'Milligram',
    family: '"Milligram", "Inter", system-ui, sans-serif',
    tracking: '-0.06em',
    weights: [100, 300, 400, 500, 700, 800, 900],
    note: 'Гротеск со швейцарским характером. Главный шрифт бренда: крупные заголовки с плотным кернингом. В пробной версии нет цифр — их рисует Inter.',
    source: 'Zetafonts, пробная версия, CC BY-NC',
  },
  {
    id: 'inter',
    name: 'Inter',
    family: '"Inter", "Milligram", system-ui, sans-serif',
    tracking: '-0.04em',
    weights: [100, 200, 300, 400, 500, 600, 700, 800, 900],
    note: 'Нейтральный интерфейсный шрифт. Хорош для текста, подписей и мелких размеров.',
    source: 'Google Fonts, SIL Open Font License',
  },
];

/** Две композиции макетов. */
export const LAYOUTS = [
  {
    id: 'classic',
    name: 'Классика',
    short: 'А',
    note: 'Название сверху, ветка сакуры внизу справа — спокойная иерархия.',
  },
  {
    id: 'accent',
    name: 'Акцент',
    short: 'Б',
    note: 'Название по центру поверх ветки, слоган вертикально — как на главной сайта.',
  },
];

export const WEIGHT_NAMES = {
  100: 'Thin',
  200: 'ExtraLight',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
  900: 'Heavy',
};

export const LIMITS = {
  name: 40,
  slogan: 90,
  audience: 260,
  goal: 260,
  character: 80,
  previewText: 120,
  fontSize: { min: 32, max: 160, step: 4 },
};

/** Демонстрационная версия — её же возвращает кнопка «Сбросить». */
export const DEMO = Object.freeze({
  name: 'Kitsu Clothes',
  slogan: 'Japandi \\ Созданный в горах Японии',
  audience:
    'Александра, 24 года, графический дизайнер из Санкт-Петербурга. Любит минимализм, азиатскую культуру и выставки. Ей сложно найти необычную минималистичную одежду хорошего качества.',
  goal:
    'Стать цифровым продолжением бренда: познакомить с эстетикой японди, помочь собрать индивидуальный гардероб, примерить и кастомизировать одежду онлайн.',
  character: 'Тихий · Точный · Смелый',
  paletteId: 'sakura',
  fontId: 'milligram',
  fontSize: 96,
  fontWeight: 500,
  layoutId: 'classic',
  previewText: 'Одежда, в которой тихо и свободно',
});

export const getPalette = (id) => PALETTES.find((p) => p.id === id) ?? PALETTES[0];
export const getFont = (id) => FONTS.find((f) => f.id === id) ?? FONTS[0];
export const getLayout = (id) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];

/** Ближайшее доступное начертание выбранного шрифта. */
export function nearestWeight(font, weight) {
  return font.weights.reduce((best, w) =>
    Math.abs(w - weight) < Math.abs(best - weight) ? w : best
  );
}

/** Контраст двух цветов по формуле WCAG 2. */
export function contrast(hexA, hexB) {
  const lum = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  };
  const [a, b] = [lum(hexA), lum(hexB)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/**
 * Записывает фирменные переменные в элемент: цвета палитры и шрифт.
 * Используют разделы «Цвет», «Типографика», «Макеты» и «Итог».
 */
export function applyBrandVars(el, state) {
  const p = getPalette(state.paletteId);
  const f = getFont(state.fontId);
  const s = el.style;
  s.setProperty('--p-bg', p.bg);
  s.setProperty('--p-text', p.text);
  s.setProperty('--p-accent', p.accent);
  s.setProperty('--p-on-accent', p.onAccent);
  s.setProperty('--p-deep', p.deep);
  s.setProperty('--b-font', f.family);
  s.setProperty('--b-tracking', f.tracking);
  s.setProperty('--b-weight', String(state.fontWeight));
  s.setProperty('--b-size', `${state.fontSize}px`);
  s.setProperty('--b-scale', String(state.fontSize / DEMO.fontSize));
}

/** Безопасная вставка пользовательского текста в разметку. */
export function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);
}

/** Множитель размера для длинных названий, чтобы текст не вылезал из макета. */
export function fitFactor(text, comfortable = 8) {
  const longest = String(text)
    .split(/\s+/)
    .reduce((m, w) => Math.max(m, w.length), 0);
  return Math.max(0.32, Math.min(1, comfortable / Math.max(longest, 1)));
}
