// Эффекты и переходы. Всё отключается, если в системе включено «уменьшить движение».

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

let currentTransition = null;

/**
 * Плавный переход между состояниями через View Transitions API.
 * type: 'fade' — мягкая смена; 'circle' — круг из точки origin; 'morph' — перелёт элементов макетов.
 * Если браузер не умеет переходы — просто выполняет update().
 */
export function withTransition(update, { type = 'fade', origin } = {}) {
  if (!document.startViewTransition || reducedMotion.matches) {
    update();
    return Promise.resolve();
  }
  currentTransition?.skipTransition();
  const root = document.documentElement;
  root.dataset.vt = type;

  const transition = document.startViewTransition(() => update());
  currentTransition = transition;

  if (type === 'circle' && origin) {
    transition.ready
      .then(() => {
        const { x, y } = origin;
        const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 800, easing: 'cubic-bezier(.75,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      })
      .catch(() => {});
  }

  return transition.finished
    .catch(() => {})
    .finally(() => {
      if (currentTransition === transition) {
        delete root.dataset.vt;
        currentTransition = null;
      }
    });
}

/** Центр элемента или точка клика — откуда «растёт» круговой переход. */
export function originFrom(event, fallbackEl) {
  if (event && event.clientX > 0 && event.clientY > 0) return { x: event.clientX, y: event.clientY };
  const r = (fallbackEl ?? event?.currentTarget ?? document.body).getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/**
 * Появление блоков при прокрутке: элементам с [data-reveal] добавляется .is-in.
 * Следим за родителем, потому что скрытый clip-path элемент браузер считает невидимым.
 */
let revealObserver;
export function observeReveals(scope = document) {
  const items = [...scope.querySelectorAll('[data-reveal]:not(.is-in)')];
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  revealObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.querySelectorAll(':scope > [data-reveal]').forEach((el) => el.classList.add('is-in'));
        revealObserver.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0 }
  );
  const parents = new Set();
  items.forEach((el) => {
    const parent = el.parentElement;
    const index = [...parent.children].filter((c) => c.hasAttribute('data-reveal')).indexOf(el);
    el.style.setProperty('--reveal-i', String(index));
    parents.add(parent);
  });
  parents.forEach((parent) => revealObserver.observe(parent));
}

/** Разбивает текст на слова и буквы для анимации заголовка. */
export function splitLetters(el, text) {
  let i = 0;
  el.innerHTML = String(text)
    .trim()
    .split(/\s+/)
    .map((word) => {
      const letters = [...word]
        .map((ch) => `<span class="ch" style="--i:${i++}">${ch.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</span>`)
        .join('');
      return `<span class="w">${letters}</span>`;
    })
    .join('');
}

/** Первый экран: параллакс сакуры, «приподнимающиеся» буквы и лепестки. */
export function initHero(hero) {
  if (!hero) return;
  spawnPetals(hero.querySelector('.petals'));
  if (reducedMotion.matches) return;

  let frame = 0;
  let px = 0;
  let py = 0;
  let pointerX = null;

  const update = () => {
    frame = 0;
    const rect = hero.getBoundingClientRect();
    const visible = rect.bottom > 0 && rect.top < innerHeight;
    if (!visible) return;
    hero.style.setProperty('--px', px.toFixed(3));
    hero.style.setProperty('--py', py.toFixed(3));
    hero.style.setProperty('--sy', Math.max(0, -rect.top).toFixed(0));

    if (pointerX !== null) {
      hero.querySelectorAll('.hero__letters .ch').forEach((ch) => {
        const r = ch.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - pointerX);
        const lift = Math.max(0, 1 - d / 260);
        ch.style.translate = `0 ${(-lift * lift * 0.12).toFixed(3)}em`;
      });
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  if (finePointer.matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width - 0.5;
      py = (e.clientY - r.top) / r.height - 0.5;
      pointerX = e.clientX;
      schedule();
    });
    hero.addEventListener('pointerleave', () => {
      px = 0;
      py = 0;
      pointerX = -9999;
      schedule();
    });
  }
  addEventListener('scroll', schedule, { passive: true });
}

function spawnPetals(box) {
  if (!box || reducedMotion.matches) return;
  const count = innerWidth < 700 ? 7 : 14;
  for (let n = 0; n < count; n++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    const size = 8 + Math.random() * 12;
    petal.style.cssText = [
      `--x:${(Math.random() * 100).toFixed(1)}%`,
      `--size:${size.toFixed(1)}px`,
      `--dur:${(9 + Math.random() * 9).toFixed(1)}s`,
      `--delay:${(-Math.random() * 18).toFixed(1)}s`,
      `--drift:${(Math.random() * 160 - 80).toFixed(0)}px`,
      `--spin:${(Math.random() * 540 - 270).toFixed(0)}deg`,
    ].join(';');
    box.append(petal);
  }
}

/** Кнопки, которые слегка тянутся за курсором. */
export function initMagnetic(scope = document) {
  if (reducedMotion.matches || !finePointer.matches) return;
  scope.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) / r.width;
      const dy = (e.clientY - r.top - r.height / 2) / r.height;
      el.style.translate = `${(dx * 10).toFixed(1)}px ${(dy * 8).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.translate = '';
    });
  });
}

/** Подсветка текущего раздела в меню и полоса прогресса прокрутки. */
export function initNavTracking(links, progressHost) {
  const map = new Map();
  links.forEach((link) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) map.set(target, link);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          links.forEach((l) => l.removeAttribute('aria-current'));
          map.get(entry.target)?.setAttribute('aria-current', 'true');
        }
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    map.forEach((_, section) => io.observe(section));
  }

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progressHost?.style.setProperty('--progress', (max > 0 ? scrollY / max : 0).toFixed(4));
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/** Короткое всплывающее сообщение внизу экрана. */
export function toast(message) {
  let box = document.querySelector('.toast');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toast';
    box.setAttribute('role', 'status');
    document.body.append(box);
  }
  box.textContent = message;
  box.classList.remove('is-shown');
  void box.offsetWidth;
  box.classList.add('is-shown');
  clearTimeout(box._timer);
  box._timer = setTimeout(() => box.classList.remove('is-shown'), 2400);
}
