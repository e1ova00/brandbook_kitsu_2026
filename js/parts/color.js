// 02. Цвет — Крючкова Виолетта.
// Выбор готовой палитры и примеры её применения к тексту, фону и кнопке.

import { PALETTES, getPalette, contrast, applyBrandVars, escapeHTML } from '../data.js';
import { withTransition, originFrom, toast } from '../fx.js';

const ROLES = [
  ['bg', 'Фон'],
  ['text', 'Текст'],
  ['accent', 'Акцент'],
  ['deep', 'Деталь'],
];

export function mount(root, store) {
  root.innerHTML = `
    <div class="color">
      <fieldset class="palettes">
        <legend class="field-legend">Выберите палитру · ${PALETTES.length} варианта</legend>
        <div class="palettes__list">
          ${PALETTES.map(paletteCard).join('')}
        </div>
      </fieldset>

      <div class="color-demo" data-color-demo>
        <div class="color-demo__stage" aria-label="Пример применения палитры">
          <div class="color-demo__top">
            <span class="logo-mark" aria-hidden="true"></span>
            <span class="color-demo__tag">Новая коллекция</span>
          </div>
          <p class="color-demo__name" data-color-out="name"></p>
          <p class="color-demo__slogan" data-color-out="slogan"></p>
          <div class="color-demo__row">
            <span class="color-demo__button">Смотреть коллекцию</span>
            <span class="color-demo__line" aria-hidden="true"></span>
          </div>
        </div>

        <div class="color-demo__specs">
          <p class="color-demo__title"><span data-color-out="jp" aria-hidden="true"></span> <span data-color-out="title"></span></p>
          <p class="color-demo__note" data-color-out="note"></p>
          <ul class="swatches" data-color-out="swatches"></ul>
          <ul class="contrast" data-color-out="contrast" aria-label="Проверка читаемости"></ul>
        </div>
      </div>
    </div>
  `;

  const demo = root.querySelector('[data-color-demo]');

  root.querySelectorAll('input[name="palette"]').forEach((input) => {
    input.addEventListener('change', (event) => {
      const card = input.closest('.choice');
      const origin = originFrom(lastPointer ?? event, card.querySelector('.palette-card__swatches'));
      lastPointer = null;
      withTransition(() => store.set({ paletteId: input.value }), { type: 'circle', origin });
    });
  });

  // Запоминаем точку клика, чтобы круг рос из неё
  let lastPointer = null;
  root.querySelector('.palettes__list').addEventListener('pointerdown', (e) => {
    lastPointer = { clientX: e.clientX, clientY: e.clientY };
  });

  root.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      toast(`Скопировано: ${btn.dataset.copy}`);
    } catch {
      toast(`Код цвета: ${btn.dataset.copy}`);
    }
  });

  function render(state, changed) {
    if (changed && !changed.some((k) => ['paletteId', 'name', 'slogan'].includes(k))) return;
    const p = getPalette(state.paletteId);
    applyBrandVars(demo, state);

    root.querySelectorAll('input[name="palette"]').forEach((input) => {
      input.checked = input.value === p.id;
    });

    out('name').textContent = state.name;
    out('slogan').textContent = state.slogan;
    out('jp').textContent = p.jp;
    out('title').textContent = p.name;
    out('note').textContent = p.note;

    out('swatches').innerHTML = ROLES.map(([key, label]) => `
      <li class="swatch">
        <span class="swatch__chip" style="background:${p[key]}"></span>
        <span class="swatch__label">${label}</span>
        <button class="swatch__hex" type="button" data-copy="${p[key]}" aria-label="Скопировать код цвета «${label}» ${p[key]}">${p[key]}</button>
      </li>`).join('');

    const checks = [
      ['Текст на фоне', contrast(p.text, p.bg)],
      ['Текст на кнопке', contrast(p.onAccent, p.accent)],
    ];
    out('contrast').innerHTML = checks.map(([label, ratio]) => `
      <li class="${ratio >= 4.5 ? 'is-ok' : 'is-bad'}">
        <span>${label}</span>
        <strong>${ratio.toFixed(1)}:1</strong>
        <span class="contrast__badge">${ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'мало'}</span>
      </li>`).join('');
  }

  function out(key) {
    return root.querySelector(`[data-color-out="${key}"]`);
  }

  render(store.get());
  store.subscribe(render);
}

function paletteCard(p) {
  return `
    <label class="choice palette-card">
      <input type="radio" name="palette" value="${p.id}">
      <span class="palette-card__swatches" aria-hidden="true">
        <span style="background:${p.bg}"></span>
        <span style="background:${p.text}"></span>
        <span style="background:${p.accent}"></span>
        <span style="background:${p.deep}"></span>
      </span>
      <span class="palette-card__name"><span class="palette-card__jp" aria-hidden="true">${p.jp}</span> ${escapeHTML(p.name)}</span>
      <span class="palette-card__hex" aria-hidden="true">${p.bg} · ${p.text} · ${p.accent}</span>
      <span class="palette-card__check">Выбрано</span>
    </label>`;
}
