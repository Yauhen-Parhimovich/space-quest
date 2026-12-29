import { computed, ref, shallowRef } from 'vue';
import type { ComputedRef, Ref } from 'vue';

import { moveStep } from '../challenge';
import { useSpaceContext } from '../composables';
import type { ChallengeStep } from '../challenge';

/** Взятый шаг и порядок до того, как его взяли: к нему возвращает отмена. */
type GrabbedStep = { id: string; origin: ChallengeStep[] };

type StepOrderState = {
  ordered: Ref<ChallengeStep[]>;
  grabbedId: ComputedRef<string | undefined>;
  /** Что произошло с шагом — для `role="status"`. */
  announcement: Ref<string>;
  /** Взять шаг; если шаг уже взят — поставить его на место нажатого. */
  toggleStep: (id: string) => void;
  shiftStep: (delta: number) => void;
  cancelStep: () => void;
  /** Поставить шаг на место с индексом `to` (перетаскивание). */
  placeStep: (id: string, to: number) => void;
};

/** Порядок шагов челленджа: взять, переместить, поставить или отменить, с объявлениями. */
export function useStepOrder(initial: readonly ChallengeStep[]): StepOrderState {
  const { texts } = useSpaceContext();
  const ordered = shallowRef<ChallengeStep[]>([...initial]);
  const grabbed = shallowRef<GrabbedStep>();
  const announcement = ref('');
  const grabbedId = computed(() => grabbed.value?.id);

  function getIndex(id: string): number {
    return ordered.value.findIndex((step) => step.id === id);
  }

  /** «Взято: … — позиция 2 из 5». */
  function announce(action: string, id: string): void {
    const { of, order } = texts.mission.challenge;
    const index = getIndex(id);
    const text = ordered.value[index]?.text ?? '';
    const place = `${order.position} ${index + 1} ${of} ${ordered.value.length}`;
    announcement.value = `${action}: ${text} — ${place}`;
  }

  function moveTo(id: string, to: number): void {
    ordered.value = moveStep(ordered.value, getIndex(id), to);
  }

  function placeStep(id: string, to: number): void {
    moveTo(id, to);
    grabbed.value = undefined;
    announce(texts.mission.challenge.order.dropped, id);
  }

  function toggleStep(id: string): void {
    if (grabbed.value) {
      placeStep(grabbed.value.id, getIndex(id));
      return;
    }
    grabbed.value = { id, origin: ordered.value };
    announce(texts.mission.challenge.order.grabbed, id);
  }

  function shiftStep(delta: number): void {
    if (!grabbed.value) {
      return;
    }
    const { id } = grabbed.value;
    const last = ordered.value.length - 1;
    moveTo(id, Math.min(Math.max(getIndex(id) + delta, 0), last));
    announce(texts.mission.challenge.order.grabbed, id);
  }

  function cancelStep(): void {
    if (!grabbed.value) {
      return;
    }
    const { id, origin } = grabbed.value;
    ordered.value = origin;
    grabbed.value = undefined;
    announce(texts.mission.challenge.order.canceled, id);
  }

  return { ordered, grabbedId, announcement, toggleStep, shiftStep, cancelStep, placeStep };
}
