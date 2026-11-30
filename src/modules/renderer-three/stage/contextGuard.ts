import type { ContextGuardOptions } from '../model';

/**
 * Следит за потерей WebGL-контекста холста. Потеря — не сразу ошибка: браузер часто возвращает
 * контекст (смена GPU, сон вкладки), Three.js сам пересоздаёт ресурсы. Ошибкой становится только
 * контекст, не вернувшийся за `timeoutMs`. Возвращает функцию отписки.
 */
export function watchContextLoss(canvas: EventTarget, options: ContextGuardOptions): () => void {
  const { timeoutMs, onLost, onRestored, onGiveUp } = options;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function stopTimer(): void {
    clearTimeout(timer);
    timer = undefined;
  }

  function handleGiveUp(): void {
    timer = undefined;
    onGiveUp();
  }

  /** Без `preventDefault` браузер не станет восстанавливать контекст. */
  function handleLost(event: Event): void {
    event.preventDefault();
    if (timer !== undefined) {
      return;
    }
    onLost();
    timer = setTimeout(handleGiveUp, timeoutMs);
  }

  function handleRestored(): void {
    if (timer === undefined) {
      return;
    }
    stopTimer();
    onRestored();
  }

  canvas.addEventListener('webglcontextlost', handleLost);
  canvas.addEventListener('webglcontextrestored', handleRestored);

  return () => {
    stopTimer();
    canvas.removeEventListener('webglcontextlost', handleLost);
    canvas.removeEventListener('webglcontextrestored', handleRestored);
  };
}
