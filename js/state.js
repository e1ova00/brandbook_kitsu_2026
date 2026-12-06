// Общее состояние брендбука. Все разделы читают и меняют данные только через store.
//
// Формат state:
// { name, slogan, audience, goal, character,
//   paletteId, fontId, fontSize, fontWeight, layoutId, previewText }
//
// API:
//   store.get()                 — копия текущего состояния
//   store.set({ поле: значение }) — обновить поля, сохранить, оповестить подписчиков
//   store.reset()               — вернуть демо-версию
//   store.subscribe(fn)         — fn(state, changedKeys) вызывается после каждого изменения
//   store.storage               — 'ok' | 'empty' | 'corrupted' | 'unavailable' | 'failed'

import { DEMO, LIMITS, FONTS, PALETTES, LAYOUTS, getFont, nearestWeight } from './data.js';
import { readDraft, writeDraft } from './storage.js';

const TEXT_KEYS = ['name', 'slogan', 'audience', 'goal', 'character', 'previewText'];

/** Приводит любые данные (в том числе испорченные) к корректному state. */
export function sanitize(input) {
  const src = input && typeof input === 'object' ? input : {};
  const out = { ...DEMO };

  for (const key of TEXT_KEYS) {
    if (typeof src[key] === 'string') out[key] = src[key].slice(0, LIMITS[key]);
  }
  // Название и слоган обязательны — пустые значения не принимаем.
  if (!out.name.trim()) out.name = DEMO.name;
  if (!out.slogan.trim()) out.slogan = DEMO.slogan;

  if (PALETTES.some((p) => p.id === src.paletteId)) out.paletteId = src.paletteId;
  if (FONTS.some((f) => f.id === src.fontId)) out.fontId = src.fontId;
  if (LAYOUTS.some((l) => l.id === src.layoutId)) out.layoutId = src.layoutId;

  const size = Number(src.fontSize);
  if (Number.isFinite(size)) {
    out.fontSize = Math.min(LIMITS.fontSize.max, Math.max(LIMITS.fontSize.min, Math.round(size)));
  }
  const weight = Number(src.fontWeight);
  out.fontWeight = nearestWeight(getFont(out.fontId), Number.isFinite(weight) ? weight : DEMO.fontWeight);

  return out;
}

export function createStore() {
  const draft = readDraft();
  let state = sanitize(draft.data ?? DEMO);
  const listeners = new Set();

  const store = {
    /** Статус хранилища при загрузке; меняется на 'failed', если запись не удалась. */
    storage: draft.status,
    savedAt: null,

    get() {
      return { ...state };
    },

    set(patch) {
      const next = sanitize({ ...state, ...patch });
      const changed = Object.keys(next).filter((k) => next[k] !== state[k]);
      if (!changed.length) return;
      state = next;
      persist();
      emit(changed);
    },

    reset() {
      state = { ...DEMO };
      persist();
      emit(Object.keys(state));
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };

  function persist() {
    if (store.storage === 'unavailable') return;
    if (writeDraft(state)) {
      store.storage = 'ok';
      store.savedAt = new Date();
    } else {
      store.storage = 'failed';
    }
  }

  function emit(changed) {
    for (const fn of listeners) {
      try {
        fn({ ...state }, changed);
      } catch (error) {
        console.error('[brandbook] Ошибка в подписчике state:', error);
      }
    }
  }

  return store;
}
