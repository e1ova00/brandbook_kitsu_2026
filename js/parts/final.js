// 05. Итоговый брендбук и печать — Гилязова Амина.
// Собирает бриф, палитру, шрифт и оба макета на одной странице. Кнопка открывает печать браузера.

import { getPalette, getFont, getLayout, contrast, WEIGHT_NAMES, escapeHTML } from '../data.js';
import { createPoster, createCard, fillMockup } from './mockups.js';

export function mount(root, store) {
  root.innerHTML = `
    <div class="final">
      <div class="final__actions no-print">
        <button class="btn btn--dark btn--big" type="button" data-print-btn>Печать / PDF</button>
        <p class="final__help">Откроется окно печати браузера. Выберите «Сохранить как PDF». Если цвета не видны, включите «Фоновая графика» в дополнительных настройках.</p>
        <p class="final__help final__help--muted">Брендбук собирается из черновика в этом браузере. Ссылка на сайт не передаёт ваши настройки другим людям.</p>
      </div>

      <article class="book" aria-labelledby="book-title">
        <header class="book__cover" data-book="cover">
          <div class="book__cover-top">
            <span class="logo-mark" aria-hidden="true"></span>
            <span class="book__kicker">Брендбук · 2026</span>
          </div>
          <h3 class="book__title" id="book-title" data-book="name"></h3>
          <p class="book__slogan" data-book="slogan"></p>
          <div class="book__strip" data-book="strip" aria-hidden="true"></div>
        </header>

        <section class="book__section" aria-labelledby="book-brief">
          <h4 class="book__h" id="book-brief"><span>01</span> Бриф</h4>
          <dl class="book__brief" data-book="brief"></dl>
        </section>

        <section class="book__section" aria-labelledby="book-color">
          <h4 class="book__h" id="book-color"><span>02</span> Цвет</h4>
          <div data-book="palette"></div>
        </section>

        <section class="book__section" aria-labelledby="book-type">
          <h4 class="book__h" id="book-type"><span>03</span> Типографика</h4>
          <div data-book="type"></div>
        </section>

        <section class="book__section book__section--apply" aria-labelledby="book-apply">
          <h4 class="book__h" id="book-apply"><span>04</span> Применение</h4>
          <p class="book__layout" data-book="layout"></p>
          <div class="book__mockups">
            <figure class="book__mock book__mock--poster">
              <div data-book-slot="poster"></div>
              <figcaption>Постер A3</figcaption>
            </figure>
            <figure class="book__mock book__mock--card">
              <div data-book-slot="card"></div>
              <figcaption>Карточка для соцсетей 1080 × 1080</figcaption>
            </figure>
          </div>
        </section>

        <footer class="book__footer">
          <span>Kitsu Clothes · учебный брендбук · группа 3-МД-4</span>
          <span>Шрифты: Milligram (Zetafonts, CC BY-NC), Inter (SIL OFL)</span>
        </footer>
      </article>
    </div>
  `;

  const poster = createPoster();
  const card = createCard();
  poster.setAttribute('aria-hidden', 'true');
  card.setAttribute('aria-hidden', 'true');
  root.querySelector('[data-book-slot="poster"]').append(poster);
  root.querySelector('[data-book-slot="card"]').append(card);

  root.querySelector('[data-print-btn]').addEventListener('click', () => window.print());

  const $ = (key) => root.querySelector(`[data-book="${key}"]`);

  function render(state) {
    const p = getPalette(state.paletteId);
    const f = getFont(state.fontId);
    const l = getLayout(state.layoutId);

    $('name').textContent = state.name;
    $('slogan').textContent = state.slogan;
    $('strip').innerHTML = [p.bg, p.text, p.accent, p.deep].map((c) => `<span style="background:${c}"></span>`).join('');

    $('brief').innerHTML = [
      ['Аудитория', state.audience],
      ['Цель', state.goal],
      ['Характер', state.character],
    ].map(([t, d]) => `<div><dt>${t}</dt><dd>${escapeHTML(d.trim() || '—')}</dd></div>`).join('');

    const roles = [['Фон', p.bg], ['Текст', p.text], ['Акцент', p.accent], ['Деталь', p.deep]];
    $('palette').innerHTML = `
      <p class="book__lead"><strong>${escapeHTML(p.name)}</strong> <span lang="ja">${p.jp}</span> — ${escapeHTML(p.note)}</p>
      <ul class="book__swatches">
        ${roles.map(([label, hex]) => `
          <li><span class="book__chip" style="background:${hex}"></span><span>${label}</span><code>${hex}</code></li>`).join('')}
      </ul>
      <p class="book__small">Контраст текста на фоне — ${contrast(p.text, p.bg).toFixed(1)}:1, текста на кнопке — ${contrast(p.onAccent, p.accent).toFixed(1)}:1 (норма AA — от 4.5:1).</p>
    `;

    $('type').innerHTML = `
      <div class="book__type" style="font-family:${escapeHTML(f.family)};font-weight:${state.fontWeight};letter-spacing:${f.tracking}">
        <span class="book__aa">Аа</span>
        <span class="book__alphabet">АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ<br>абвгдеёжзийклмнопрстуфхцчшщъыьэюя 0123456789</span>
      </div>
      <dl class="book__specs">
        <div><dt>Шрифт</dt><dd>${f.name}</dd></div>
        <div><dt>Начертание</dt><dd>${WEIGHT_NAMES[state.fontWeight]} ${state.fontWeight}</dd></div>
        <div><dt>Размер заголовка</dt><dd>${state.fontSize} px</dd></div>
        <div><dt>Источник</dt><dd>${f.source}</dd></div>
      </dl>
      <p class="book__sample" style="font-family:${escapeHTML(f.family)};font-weight:${state.fontWeight};letter-spacing:${f.tracking}">${escapeHTML(state.previewText.trim() || state.name)}</p>
    `;

    $('layout').innerHTML = `Выбранная композиция: <strong>вариант ${l.short} — ${escapeHTML(l.name)}</strong>. ${escapeHTML(l.note)}`;

    fillMockup(poster, state);
    fillMockup(card, state);
  }

  render(store.get());
  store.subscribe(render);
}
