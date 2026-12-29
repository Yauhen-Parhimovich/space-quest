import { onBeforeUnmount, onMounted, onUpdated, shallowRef } from 'vue';
import type { Ref } from 'vue';

import { HUD_BLOCK_SELECTOR, HUD_MIN_SIZE } from './labels.constants.ts';
import type { LabelBox, LabelPlacements, SceneLabel } from './labels.types.ts';
import type * as LabelsUtils from './labels.utils.ts';

/** Место элемента относительно области фона. */
function toBox(element: Element, origin: DOMRect): LabelBox {
  const rect = element.getBoundingClientRect();
  return {
    left: rect.left - origin.left,
    top: rect.top - origin.top,
    right: rect.right - origin.left,
    bottom: rect.bottom - origin.top,
  };
}

function checkVisibleBox(box: LabelBox): boolean {
  return box.right - box.left > HUD_MIN_SIZE && box.bottom - box.top > HUD_MIN_SIZE;
}

/**
 * Подписи меток вне блоков HUD: после каждой отрисовки, смены размеров и появления блоков экрана
 * меряет подписи и блоки `[data-scene-hud]` и считает поправки (`placeLabels`). Метка — элемент
 * `anchorSelector` с `data-anchor-id`, подпись — её кнопка или ссылка. Сам расчёт — отдельный
 * чанк: в стартовом коде он не нужен, а не загрузился — подписи остаются на обычных местах.
 */
export function useLabelPlacement(
  container: Readonly<Ref<HTMLElement | null>>,
  anchorSelector: string,
): Readonly<Ref<LabelPlacements>> {
  const placements = shallowRef<LabelPlacements>(new Map());
  let utils: typeof LabelsUtils | undefined;
  let resizeObserver: ResizeObserver | undefined;
  let blocksObserver: MutationObserver | undefined;
  let observed = new Set<Element>();

  function readLabel(anchor: HTMLElement, origin: DOMRect): SceneLabel[] {
    const id = anchor.dataset['anchorId'];
    const label = anchor.querySelector('button, a[href]');
    if (id === undefined || !label) {
      return [];
    }
    const shift = placements.value.get(id) ?? { x: 0, y: 0 };
    const box = toBox(label, origin);
    // Метка нулевого размера стоит центром в точке кадра.
    const spot = toBox(anchor, origin);
    return [
      {
        id,
        point: { x: (spot.left + spot.right) / 2, y: (spot.top + spot.bottom) / 2 },
        box: {
          left: box.left - shift.x,
          top: box.top - shift.y,
          right: box.right - shift.x,
          bottom: box.bottom - shift.y,
        },
        isGhost: getComputedStyle(label).opacity === '0',
        isFocused: label.matches(':focus-visible'),
      },
    ];
  }

  function place(): void {
    const element = container.value;
    if (!element || !utils) {
      return;
    }
    const origin = element.getBoundingClientRect();
    const anchors = [...element.querySelectorAll<HTMLElement>(anchorSelector)];
    const next = utils.placeLabels({
      labels: anchors.flatMap((anchor) => readLabel(anchor, origin)),
      blocks: [...document.querySelectorAll(HUD_BLOCK_SELECTOR)]
        .map((block) => toBox(block, origin))
        .filter(checkVisibleBox),
      area: { width: origin.width, height: origin.height },
    });
    if (!utils.checkSamePlacements(placements.value, next)) {
      placements.value = next;
    }
  }

  /** Наблюдение за размерами только меняет состав: повторный `observe` вызвал бы лишний пересчёт. */
  function observeSizes(): void {
    const labels =
      container.value?.querySelectorAll(`${anchorSelector} :is(button, a[href])`) ?? [];
    const next = new Set([...document.querySelectorAll(HUD_BLOCK_SELECTOR), ...labels]);
    for (const element of observed) {
      if (!next.has(element)) {
        resizeObserver?.unobserve(element);
      }
    }
    for (const element of next) {
      if (!observed.has(element)) {
        resizeObserver?.observe(element);
      }
    }
    observed = next;
  }

  function update(): void {
    observeSizes();
    place();
  }

  async function loadUtils(): Promise<void> {
    try {
      utils = await import('./labels.utils.ts');
      place();
    } catch (error) {
      console.warn('Space scene labels layout failed to load', error);
    }
  }

  onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(place);
    }
    // Блоки экрана (подсказка, трекер маршрута) появляются и уходят без перерисовки фона.
    const screen = container.value?.closest('.scene-backdrop')?.parentElement;
    if (screen) {
      blocksObserver = new MutationObserver(update);
      blocksObserver.observe(screen, { childList: true });
    }
    observeSizes();
    void loadUtils();
  });
  onUpdated(update);
  onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    blocksObserver?.disconnect();
  });

  return placements;
}
