// Заготовка раздела «Типографика». Отвечает: Крючкова Виолетта, ветка violetta/color-type.
// Раздел должен экспортировать mount(root, store): нарисовать разметку в root,
// менять данные через store.set({...}) и перерисовываться в store.subscribe(...).

export function mount(root) {
  root.innerHTML = '<p class="part-stub">Раздел «Типографика» в разработке · Крючкова Виолетта</p>';
}
