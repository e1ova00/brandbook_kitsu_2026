// 04. Применение — Гилязова Амина.
// Постер и карточка для соцсетей, выбор композиции (layoutId).
// Функции createPoster/createCard/fillMockup используются и в итоговом брендбуке (final.js).

import { LAYOUTS, getLayout, applyBrandVars, fitFactor, escapeHTML } from '../data.js';
import { withTransition, reducedMotion } from '../fx.js';

const SAKURA = 'assets/img/sakura.webp';

/** Разметка постера. Содержимое заполняет fillMockup. */
export function createPoster() {
  const el = document.createElement('div');
  el.className = 'mock poster';
  el.innerHTML = `
    <div class="mock__top">
      <span class="logo-mark" aria-hidden="true"></span>
      <span class="mock__meta">Коллекция 2027 · SPB / MSK</span>
    </div>
    <img class="mock__art" src="${SAKURA}" alt="" width="1390" height="843">
    <span class="mock__ring" aria-hidden="true"></span>
    <p class="mock__title" data-mock="name"></p>
    <p class="mock__slogan" data-mock="slogan"></p>
    <span class="mock__cta">Смотреть коллекцию</span>
    <p class="mock__langs" aria-hidden="true"><span lang="ja">日本の衣料品</span><span>Одежда из Японии</span><span>Clothes from Japan</span></p>
  `;
  return el;
}

/** Разметка карточки 1:1 для соцсетей. */
export function createCard() {
  const el = document.createElement('div');
  el.className = 'mock card';
  el.innerHTML = `
    <div class="mock__top">
      <span class="logo-mark" aria-hidden="true"></span>
      <span class="mock__meta">@kitsu.clothes</span>
    </div>
    <img class="mock__art" src="${SAKURA}" alt="" width="1390" height="843">
    <span class="mock__ring" aria-hidden="true"></span>
    <p class="mock__title" data-mock="name"></p>
    <p class="mock__slogan" data-mock="slogan"></p>
    <span class="mock__cta">Новая коллекция →</span>
  `;
  return el;
}

/** Переносит state в макет: цвета, шрифт, тексты, композицию. */
export function fillMockup(el, state) {
  applyBrandVars(el, state);
  el.dataset.layout = getLayout(state.layoutId).id;
  const words = state.name.trim().split(/\s+/).length;
  const fit = Math.min(fitFactor(state.name, 8), words > 2 ? 2.4 / words : 1);
  el.style.setProperty('--fit', fit.toFixed(3));
  el.querySelector('[data-mock="name"]').textContent = state.name;
  el.querySelector('[data-mock="slogan"]').textContent = state.slogan;
}

export function mount(root, store) {
  root.innerHTML = `
    <div class="mockups">
      <fieldset class="layout-switch">
        <legend class="field-legend">Композиция макетов</legend>
        <div class="layout-switch__options">
          ${LAYOUTS.map((l) => `
            <label class="choice layout-option">
              <input type="radio" name="layout" value="${l.id}">
              <span class="layout-option__letter" aria-hidden="true">${l.short}</span>
              <span class="layout-option__text">
                <span class="layout-option__name">Вариант ${l.short} — ${escapeHTML(l.name)}</span>
                <span class="layout-option__note">${escapeHTML(l.note)}</span>
              </span>
            </label>`).join('')}
        </div>
      </fieldset>

      <div class="mockups__grid">
        <figure class="mockup mockup--poster">
          <div class="mockup__frame" data-slot="poster"></div>
          <figcaption class="mockup__caption"><span>Постер</span><span>A3 · печать</span></figcaption>
        </figure>
        <figure class="mockup mockup--card">
          <div class="mockup__frame" data-slot="card"></div>
          <figcaption class="mockup__caption"><span>Карточка для соцсетей</span><span>1080 × 1080</span></figcaption>
        </figure>
      </div>
      <p class="mockups__hint">Наведите курсор на макет, чтобы повернуть его. Название, слоган, палитра и шрифт приходят из других разделов.</p>
    </div>
  `;

  const poster = createPoster();
  const card = createCard();
  poster.setAttribute('role', 'img');
  card.setAttribute('role', 'img');
  root.querySelector('[data-slot="poster"]').append(poster);
  root.querySelector('[data-slot="card"]').append(card);

  root.querySelectorAll('input[name="layout"]').forEach((input) => {
    input.addEventListener('change', () => {
      withTransition(() => store.set({ layoutId: input.value }), { type: 'morph' });
    });
  });

  initTilt(root.querySelectorAll('.mockup__frame'));

  function render(state) {
    fillMockup(poster, state);
    fillMockup(card, state);
    const layout = getLayout(state.layoutId);
    root.querySelectorAll('input[name="layout"]').forEach((input) => {
      input.checked = input.value === layout.id;
    });
    const label = `«${state.name}» — ${state.slogan}. Композиция: ${layout.name}.`;
    poster.setAttribute('aria-label', `Постер. ${label}`);
    card.setAttribute('aria-label', `Карточка для соцсетей. ${label}`);
  }

  render(store.get());
  store.subscribe(render);
}

/** Лёгкий 3D-наклон макета за курсором. */
function initTilt(frames) {
  if (reducedMotion.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  frames.forEach((frame) => {
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
      frame.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
      frame.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
      frame.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
      frame.classList.add('is-tilting');
    });
    frame.addEventListener('pointerleave', () => {
      frame.style.setProperty('--ry', '0deg');
      frame.style.setProperty('--rx', '0deg');
      frame.classList.remove('is-tilting');
    });
  });
}
