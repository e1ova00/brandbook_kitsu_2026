// Работа с localStorage. Один ключ на весь сайт.
// Ошибки не роняют сайт: вызывающий код получает статус и продолжает без сохранения.

export const STORAGE_KEY = 'brandbook-draft';

/**
 * Читает черновик.
 * @returns {{status: 'ok'|'empty'|'corrupted'|'unavailable', data: object|null}}
 */
export function readDraft() {
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { status: 'unavailable', data: null };
  }
  if (raw === null) return { status: 'empty', data: null };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { status: 'corrupted', data: null };
    }
    return { status: 'ok', data: parsed };
  } catch {
    return { status: 'corrupted', data: null };
  }
}

/** Сохраняет черновик. Возвращает true, если получилось. */
export function writeDraft(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, ...data }));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* хранилище недоступно — удалять нечего */
  }
}
