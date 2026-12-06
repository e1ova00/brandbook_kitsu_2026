// Точка входа: создаёт общее состояние и подключает разделы.
// Каждый раздел — отдельный модуль из js/parts/ с функцией mount(root, store).

import { createStore } from './state.js';
import { withTransition, originFrom, observeReveals, splitLetters, initHero, initMagnetic, initNavTracking, toast } from './fx.js';

import * as brief from './parts/brief.js';
import * as color from './parts/color.js';
import * as type from './parts/type.js';
import * as mockups from './parts/mockups.js';
import * as final from './parts/final.js';

const PARTS = { brief, color, type, mockups, final };

const store = createStore();

// 1. Подключаем разделы. Ошибка в одном разделе не ломает остальные.
document.querySelectorAll('[data-part]').forEach((section) => {
  const part = PARTS[section.dataset.part];
  const root = section.querySelector('[data-mount]');
  if (!part || !root) return;
  try {
    part.mount(root, store);
  } catch (error) {
    console.error(`[brandbook] Раздел «${section.dataset.part}» не запустился:`, error);
    root.innerHTML = '<p class="part-error">Раздел временно не работает. Остальные разделы доступны.</p>';
  }
});

// 2. Общие привязки: элементы с data-bind="name" и т. п. показывают значение из state.
function renderBindings(state, changed) {
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const key = el.dataset.bind;
    if (!changed || changed.includes(key)) el.textContent = state[key];
  });
  document.querySelectorAll('[data-split]').forEach((el) => {
    const key = el.dataset.split;
    if (!changed || changed.includes(key)) {
      splitLetters(el, state[key]);
      if (changed) el.classList.add('is-static');
      el.closest('.hero')?.style.setProperty('--fit', heroFit(state[key]));
    }
  });
}
function heroFit(text) {
  const longest = String(text).split(/\s+/).reduce((m, w) => Math.max(m, [...w].length), 1);
  return Math.min(1, 7 / longest).toFixed(3);
}
renderBindings(store.get());
store.subscribe(renderBindings);

// 3. Сохранение: статус, предупреждения и сброс.
const saveStatus = document.getElementById('save-status');
const alertBox = document.getElementById('storage-alert');

function showStorageAlert(text) {
  if (!alertBox) return;
  alertBox.querySelector('[data-alert-text]').textContent = text;
  alertBox.hidden = false;
}
alertBox?.querySelector('[data-alert-close]')?.addEventListener('click', () => {
  alertBox.hidden = true;
});

if (store.storage === 'unavailable') {
  showStorageAlert('Хранилище браузера недоступно, поэтому черновик не сохраняется. Работать можно — изменения пропадут после обновления страницы.');
} else if (store.storage === 'corrupted') {
  showStorageAlert('Сохранённый черновик повреждён, поэтому мы открыли демо-версию. Новые изменения сохранятся заново.');
}

let warnedFailure = false;
function renderSaveStatus() {
  if (!saveStatus) return;
  if (store.storage === 'unavailable' || store.storage === 'failed') {
    saveStatus.textContent = 'Без сохранения — хранилище недоступно';
    saveStatus.dataset.state = 'off';
    if (store.storage === 'failed' && !warnedFailure) {
      warnedFailure = true;
      showStorageAlert('Не получилось сохранить черновик в браузере. Продолжайте работу — изменения сохранятся только до обновления страницы.');
    }
    return;
  }
  if (store.savedAt) {
    const time = store.savedAt.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    saveStatus.textContent = `Сохранено в ${time}`;
  } else {
    saveStatus.textContent = store.storage === 'ok' ? 'Черновик восстановлен' : 'Сохраняется автоматически';
  }
  saveStatus.dataset.state = 'on';
}
renderSaveStatus();
store.subscribe(renderSaveStatus);

document.getElementById('reset-btn')?.addEventListener('click', (event) => {
  withTransition(() => store.reset(), { type: 'circle', origin: originFrom(event) });
  toast('Вернули демо-версию Kitsu Clothes');
});

// 4. Меню на телефоне.
const sidebar = document.getElementById('sidebar');
const toggle = sidebar?.querySelector('.sidebar__toggle');
function setMenu(open) {
  if (!toggle) return;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Закрыть' : 'Меню';
  sidebar.classList.toggle('is-open', open);
}
toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
sidebar?.querySelectorAll('.nav__link').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sidebar?.classList.contains('is-open')) {
    setMenu(false);
    toggle.focus();
  }
});

// 5. Эффекты.
initHero(document.querySelector('.hero'));
initMagnetic();
initNavTracking([...document.querySelectorAll('.nav__link')], sidebar);
observeReveals();

// Для отладки в консоли: window.brandbook.get()
window.brandbook = store;
