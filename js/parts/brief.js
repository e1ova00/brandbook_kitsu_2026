// Заготовка раздела «Бриф». Отвечает: Иванова Надежда, ветка nadezhda/brief.
// Раздел должен экспортировать mount(root, store): нарисовать разметку в root,
// менять данные через store.set({...}) и перерисовываться в store.subscribe(...).

export function mount(root) {
  root.innerHTML = '<p class="part-stub">Раздел «Бриф» в разработке · Иванова Надежда</p>';
}
