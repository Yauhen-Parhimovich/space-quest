import { onMounted, onUpdated } from 'vue';
import type { Ref } from 'vue';

import { getRovingIndex } from '../scene';
import type { AnchorRoving } from './backdrop.types.ts';

/** В обходе Tab остаётся только `stop`, остальные метки — по стрелкам. */
function setTabStop(targets: HTMLElement[], stop: HTMLElement | undefined): void {
  for (const target of targets) {
    target.tabIndex = target === stop ? 0 : -1;
  }
}

/**
 * Метки фона — одна остановка Tab (roving tabindex, 9.D3): в обходе выбранная метка
 * (`aria-pressed`), иначе последняя с фокусом или первая; между метками — стрелки, Home/End,
 * в порядке DOM. Метка — элемент `anchorSelector`, цель фокуса — её первая кнопка или ссылка.
 */
export function useAnchorRoving(
  container: Readonly<Ref<HTMLElement | null>>,
  anchorSelector: string,
): AnchorRoving {
  /** Первый фокусируемый элемент каждой видимой метки — в порядке DOM. */
  function getTargets(): HTMLElement[] {
    const anchors = container.value?.querySelectorAll(anchorSelector) ?? [];
    return [...anchors].flatMap((anchor) => {
      const target = anchor.querySelector<HTMLElement>('button, a[href]');
      return target && getComputedStyle(target).visibility !== 'hidden' ? [target] : [];
    });
  }

  function update(): void {
    const targets = getTargets();
    const selected = targets.findIndex((target) => target.getAttribute('aria-pressed') === 'true');
    const current = targets.findIndex((target) => target.tabIndex === 0);
    const stop = selected >= 0 ? selected : Math.max(current, 0);
    setTabStop(targets, targets[stop]);
  }

  function handleKeydown(event: KeyboardEvent): void {
    const targets = getTargets();
    const current = targets.findIndex((target) => target === document.activeElement);
    const next = current < 0 ? undefined : getRovingIndex(event.key, current, targets.length);
    const target = next === undefined ? undefined : targets[next];
    if (!target) {
      return;
    }
    event.preventDefault();
    setTabStop(targets, target);
    target.focus();
  }

  onMounted(update);
  onUpdated(update);

  return { handleKeydown };
}
