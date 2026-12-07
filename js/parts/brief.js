// 01. Бриф и первый экран — Иванова Надежда.
// Знакомство с брендом, поля названия и слогана, редактируемые аудитория, цель и характер.

import { LIMITS, escapeHTML } from '../data.js';

const REQUIRED = {
  name: 'Введите название бренда — пока поле пустое, в макетах остаётся прошлое название.',
  slogan: 'Введите слоган — пока поле пустое, в макетах остаётся прошлый слоган.',
};

const FACTS = [
  ['Товары', 'Одежда, капсульные коллекции, аксессуары, кастомизация изделий'],
  ['Преимущества', 'Узкая специализация на японди, кастомизация и онлайн-примерка'],
  ['Где', 'Санкт-Петербург и Москва, дальше — СНГ'],
];

export function mount(root, store) {
  const s = store.get();

  root.innerHTML = `
    <div class="brief">
      <form class="brief__form" novalidate aria-labelledby="brief-form-title">
        <h3 class="brief__subtitle" id="brief-form-title">Название и слоган</h3>
        ${textField('name', 'Название бренда', s.name, LIMITS.name, 'Например: Kitsu Clothes')}
        ${textField('slogan', 'Слоган', s.slogan, LIMITS.slogan, 'Короткая фраза о характере бренда')}
        <p class="brief__required"><span aria-hidden="true">*</span> — обязательные поля</p>
      </form>

      <aside class="brief__card" aria-label="Предпросмотр визитки бренда">
        <span class="brief__card-label">Визитка · обновляется сразу</span>
        <span class="logo-mark" aria-hidden="true"></span>
        <p class="brief__card-name" data-brief-out="name"></p>
        <p class="brief__card-slogan" data-brief-out="slogan"></p>
        <ul class="brief__chips" data-brief-out="character" aria-label="Характер бренда"></ul>
      </aside>

      <div class="brief__facts">
        ${areaField('audience', '01/', 'Аудитория', s.audience, LIMITS.audience)}
        ${areaField('goal', '02/', 'Цель', s.goal, LIMITS.goal)}
        <div class="brief__fact">
          <span class="brief__fact-num">03/</span>
          <div class="field">
            <label class="field__label" for="brief-character">Характер — три слова</label>
            <input class="input" id="brief-character" name="character" maxlength="${LIMITS.character}"
              value="${escapeHTML(s.character)}" aria-describedby="brief-character-hint">
            <p class="field__hint" id="brief-character-hint">Разделяйте слова точкой «·» или запятой.</p>
          </div>
        </div>
      </div>

      <dl class="brief__meta">
        ${FACTS.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}
      </dl>

      <a class="btn btn--dark brief__next" href="#color">Дальше — цвет <span aria-hidden="true">→</span></a>
    </div>
  `;

  const fields = {};
  root.querySelectorAll('[name]').forEach((el) => {
    fields[el.name] = el;
    el.addEventListener('input', () => onInput(el));
    el.addEventListener('blur', () => validate(el));
  });

  function validate(el) {
    if (!(el.name in REQUIRED)) return true;
    const error = root.querySelector(`#brief-${el.name}-error`);
    const empty = !el.value.trim();
    el.setAttribute('aria-invalid', String(empty));
    error.textContent = empty ? REQUIRED[el.name] : '';
    return !empty;
  }

  function onInput(el) {
    updateCounter(el);
    if (!validate(el)) return;
    store.set({ [el.name]: el.value });
  }

  function updateCounter(el) {
    const counter = root.querySelector(`#brief-${el.name}-count`);
    if (counter) counter.textContent = `${el.value.length} / ${el.maxLength}`;
  }

  function render(state, changed) {
    for (const [key, el] of Object.entries(fields)) {
      if (changed && !changed.includes(key)) continue;
      // Не трогаем поле, в котором сейчас пустое значение с ошибкой: пользователь его редактирует.
      if (el.value !== state[key] && !(document.activeElement === el && el.getAttribute('aria-invalid') === 'true')) {
        el.value = state[key];
        el.setAttribute('aria-invalid', 'false');
        const error = root.querySelector(`#brief-${key}-error`);
        if (error) error.textContent = '';
      }
      updateCounter(el);
    }
    root.querySelector('[data-brief-out="name"]').textContent = state.name;
    root.querySelector('[data-brief-out="slogan"]').textContent = state.slogan;
    const words = state.character.split(/[·,;/|]+/).map((w) => w.trim()).filter(Boolean);
    root.querySelector('[data-brief-out="character"]').innerHTML = words.length
      ? words.map((w) => `<li>${escapeHTML(w)}</li>`).join('')
      : '<li class="is-empty">Характер не задан</li>';
  }

  render(store.get());
  store.subscribe(render);
}

function textField(key, label, value, max, hint) {
  return `
    <div class="field">
      <label class="field__label" for="brief-${key}">${label} <span aria-hidden="true">*</span></label>
      <input class="input input--big" id="brief-${key}" name="${key}" type="text" required
        maxlength="${max}" value="${escapeHTML(value)}" autocomplete="off"
        aria-describedby="brief-${key}-hint brief-${key}-error">
      <p class="field__hint" id="brief-${key}-hint">${hint}</p>
      <p class="field__error" id="brief-${key}-error" aria-live="polite"></p>
      <span class="field__counter" id="brief-${key}-count" aria-hidden="true"></span>
    </div>`;
}

function areaField(key, num, label, value, max) {
  return `
    <div class="brief__fact">
      <span class="brief__fact-num">${num}</span>
      <div class="field">
        <label class="field__label" for="brief-${key}">${label}</label>
        <textarea class="textarea" id="brief-${key}" name="${key}" maxlength="${max}" rows="4">${escapeHTML(value)}</textarea>
        <span class="field__counter" id="brief-${key}-count" aria-hidden="true"></span>
      </div>
    </div>`;
}
