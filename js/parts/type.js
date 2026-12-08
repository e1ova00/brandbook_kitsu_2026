// 03. Типографика — Крючкова Виолетта.
// Свой текст, выбор шрифта, размер и насыщенность. Всё сохраняется в общем state и уходит в макеты.

import { FONTS, LIMITS, WEIGHT_NAMES, getFont, nearestWeight, applyBrandVars, escapeHTML } from '../data.js';
import { withTransition } from '../fx.js';

const GLYPHS = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюяABCKSTUXYZ0123456789&?!«»—';

/** Иерархия из UI-кита (десктоп): кегль и кернинг. */
const SCALE = [
  ['Заголовок 1', 128, '-0.06em'],
  ['Заголовок 2', 36, '-0.06em'],
  ['Заголовок 3', 32, '0'],
  ['Основной текст', 24, '0'],
];

export function mount(root, store) {
  const s = store.get();
  const { min, max, step } = LIMITS.fontSize;

  root.innerHTML = `
    <div class="type">
      <div class="type__controls">
        <fieldset class="fonts">
          <legend class="field-legend">Шрифт</legend>
          ${FONTS.map(fontCard).join('')}
        </fieldset>

        <div class="field">
          <label class="field__label" for="type-preview">Свой текст для пробы</label>
          <textarea class="textarea" id="type-preview" name="previewText" rows="2" maxlength="${LIMITS.previewText}"
            aria-describedby="type-preview-hint">${escapeHTML(s.previewText)}</textarea>
          <p class="field__hint" id="type-preview-hint">Если оставить поле пустым, в образце будет название бренда.</p>
        </div>

        <div class="field field--range">
          <div class="field__row">
            <label class="field__label" for="type-size">Размер</label>
            <output class="field__value" for="type-size" data-type-out="size"></output>
          </div>
          <input class="range" type="range" id="type-size" name="fontSize" min="${min}" max="${max}" step="${step}" value="${s.fontSize}">
        </div>

        <div class="field field--range">
          <div class="field__row">
            <label class="field__label" for="type-weight">Насыщенность</label>
            <output class="field__value" for="type-weight" data-type-out="weight"></output>
          </div>
          <input class="range" type="range" id="type-weight" name="fontWeight" min="0" step="1" aria-describedby="type-weight-hint">
          <p class="field__hint" id="type-weight-hint">Ползунок перебирает только начертания, которые есть у шрифта.</p>
        </div>
      </div>

      <div class="type__preview" data-type-preview>
        <p class="type__spec" data-type-out="spec"></p>
        <p class="type__sample" data-type-out="sample"></p>

        <div class="type__glyphs">
          <div class="glyph-focus" aria-hidden="true"><span data-type-out="glyph">Ж</span></div>
          <p class="glyph-grid" aria-label="Набор символов: кириллица, латиница и цифры">
            ${[...GLYPHS].map((g) => `<span>${escapeHTML(g)}</span>`).join('')}
          </p>
        </div>

        <ol class="type__scale" aria-label="Иерархия текста из UI-кита">
          ${SCALE.map(([label, px, tr]) => `
            <li>
              <span class="type__scale-meta">${label} · ${px} px · кернинг ${tr === '0' ? '0' : '−6 %'}</span>
              <span class="type__scale-text" style="--px:${px};letter-spacing:${tr}" data-type-out="scale">${escapeHTML(s.name)}</span>
            </li>`).join('')}
        </ol>
      </div>
    </div>
  `;

  const preview = root.querySelector('[data-type-preview]');
  const sizeInput = root.querySelector('#type-size');
  const weightInput = root.querySelector('#type-weight');
  const textInput = root.querySelector('#type-preview');

  root.querySelectorAll('input[name="font"]').forEach((input) => {
    input.addEventListener('change', () => {
      const font = getFont(input.value);
      const weight = nearestWeight(font, store.get().fontWeight);
      withTransition(() => store.set({ fontId: font.id, fontWeight: weight }));
    });
  });
  sizeInput.addEventListener('input', () => store.set({ fontSize: Number(sizeInput.value) }));
  weightInput.addEventListener('input', () => {
    const font = getFont(store.get().fontId);
    store.set({ fontWeight: font.weights[Number(weightInput.value)] });
  });
  textInput.addEventListener('input', () => store.set({ previewText: textInput.value }));

  // Наведение на символ показывает его крупно
  const glyphOut = root.querySelector('[data-type-out="glyph"]');
  root.querySelector('.glyph-grid').addEventListener('pointerover', (e) => {
    if (e.target.tagName === 'SPAN') glyphOut.textContent = e.target.textContent;
  });

  function render(state, changed) {
    const keys = ['fontId', 'fontSize', 'fontWeight', 'previewText', 'name', 'paletteId'];
    if (changed && !changed.some((k) => keys.includes(k))) return;
    const font = getFont(state.fontId);
    applyBrandVars(preview, state);

    root.querySelectorAll('input[name="font"]').forEach((input) => {
      input.checked = input.value === font.id;
    });

    sizeInput.value = state.fontSize;
    weightInput.max = String(font.weights.length - 1);
    weightInput.value = String(font.weights.indexOf(state.fontWeight));
    weightInput.setAttribute('aria-valuetext', `${state.fontWeight} ${WEIGHT_NAMES[state.fontWeight]}`);
    if (textInput.value !== state.previewText && document.activeElement !== textInput) textInput.value = state.previewText;

    out('size').textContent = `${state.fontSize} px`;
    out('weight').textContent = `${state.fontWeight} · ${WEIGHT_NAMES[state.fontWeight]}`;
    out('spec').textContent = `${font.name} ${WEIGHT_NAMES[state.fontWeight]} · ${state.fontSize} px · кернинг ${font.tracking === '-0.06em' ? '−6 %' : '−4 %'}`;
    out('sample').textContent = state.previewText.trim() || state.name;
    root.querySelectorAll('[data-type-out="scale"]').forEach((el) => {
      el.textContent = state.name;
    });
  }

  function out(key) {
    return root.querySelector(`[data-type-out="${key}"]`);
  }

  render(store.get());
  store.subscribe(render);
}

function fontCard(f) {
  return `
    <label class="choice font-card" style="--card-font:${escapeHTML(f.family)}">
      <input type="radio" name="font" value="${f.id}">
      <span class="font-card__aa" aria-hidden="true">Аа</span>
      <span class="font-card__body">
        <span class="font-card__name">${f.name}</span>
        <span class="font-card__note">${f.note}</span>
        <span class="font-card__source">${f.source} · ${f.weights.length} начертаний</span>
      </span>
    </label>`;
}
