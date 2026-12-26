import { inject, provide } from 'vue';

import { LAB_LAYOUT_KEY, LabLayout } from '../model';

/** Задаёт раскладку всем воркспейсам внутри компонента (вызывать в `setup` экрана). */
export function provideLabLayout(layout: LabLayout): void {
  provide(LAB_LAYOUT_KEY, layout);
}

/** Раскладка, заданная выше по дереву; по умолчанию — одной колонкой. */
export function useLabLayout(): LabLayout {
  return inject(LAB_LAYOUT_KEY, LabLayout.STACK);
}
