import { computed, shallowRef } from 'vue';
import type { ComputedRef, Ref } from 'vue';

import { moveStep } from '../challenge';
import type { ChallengeStep } from '../challenge';

/** Сдвиг указателя в пикселях, после которого нажатие становится перетаскиванием. */
const dragThreshold = 4;

type StepDrag = { id: string; startY: number; to: number; moving: boolean };

type StepDragState = {
  /** Порядок, который видит посетитель: во время перетаскивания шаг уже на новом месте. */
  preview: ComputedRef<ChallengeStep[]>;
  draggedId: ComputedRef<string | undefined>;
  /** Перетаскивание только что закончилось: следующий за ним `click` — не нажатие. */
  checkDragged: () => boolean;
  handlePointerDown: (event: PointerEvent) => void;
  handlePointerMove: (event: PointerEvent) => void;
  handlePointerUp: () => void;
  handlePointerCancel: () => void;
};

/**
 * Перетаскивание шага за ручку мышью, пальцем или пером. Указатель захватывает сам список: его
 * узел не переставляется, поэтому захват не теряется.
 */
export function useStepDrag(
  list: Readonly<Ref<HTMLElement | null>>,
  ordered: Readonly<Ref<ChallengeStep[]>>,
  placeStep: (id: string, to: number) => void,
): StepDragState {
  const drag = shallowRef<StepDrag>();
  let justDragged = false;

  const moving = computed(() => (drag.value?.moving === true ? drag.value : undefined));
  const draggedId = computed(() => moving.value?.id);

  const preview = computed(() => {
    const current = moving.value;
    if (!current) {
      return ordered.value;
    }
    const from = ordered.value.findIndex((step) => step.id === current.id);
    return moveStep(ordered.value, from, current.to);
  });

  /** Новое место — сколько других шагов имеют середину выше указателя. */
  function getTarget(id: string, pointerY: number): number {
    const handles = list.value?.querySelectorAll<HTMLElement>('[data-step-id]') ?? [];
    return [...handles].filter((handle) => {
      const { top, height } = handle.getBoundingClientRect();
      return handle.dataset['stepId'] !== id && top + height / 2 < pointerY;
    }).length;
  }

  function handlePointerDown(event: PointerEvent): void {
    const handle =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-step-id]')
        : undefined;
    const id = handle?.dataset['stepId'];
    if (id !== undefined && event.isPrimary && event.button === 0) {
      drag.value = { id, startY: event.clientY, to: 0, moving: false };
    }
  }

  function handlePointerMove(event: PointerEvent): void {
    const current = drag.value;
    if (!current) {
      return;
    }
    // Кнопку отпустили за пределами списка до начала перетаскивания.
    if (event.buttons === 0) {
      drag.value = undefined;
      return;
    }
    if (!current.moving && Math.abs(event.clientY - current.startY) < dragThreshold) {
      return;
    }
    if (!current.moving) {
      list.value?.setPointerCapture(event.pointerId);
    }
    drag.value = { ...current, moving: true, to: getTarget(current.id, event.clientY) };
  }

  function handlePointerUp(): void {
    const current = moving.value;
    drag.value = undefined;
    if (!current) {
      return;
    }
    placeStep(current.id, current.to);
    justDragged = true;
    setTimeout(() => {
      justDragged = false;
    });
  }

  function handlePointerCancel(): void {
    drag.value = undefined;
  }

  return {
    preview,
    draggedId,
    checkDragged: () => justDragged,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
  };
}
