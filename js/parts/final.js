// Заготовка раздела «Итог и печать». Отвечает: Гилязова Амина, ветка amina/mockups-final.
// Раздел должен экспортировать mount(root, store): нарисовать разметку в root,
// менять данные через store.set({...}) и перерисовываться в store.subscribe(...).

export function mount(root) {
  root.innerHTML = '<p class="part-stub">Раздел «Итог и печать» в разработке · Гилязова Амина</p>';
}
