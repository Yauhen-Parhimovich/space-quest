import type { QualityPreset } from '@modules/renderer';

import { FRAME_SAMPLE_MIN, QUALITY_ORDER, SLOW_FRAME_MS } from '../model';

/** Медиана времени кадра, мс; устойчива к единичным провалам (сборка мусора, фон вкладки). */
export function getMedianFrameMs(samples: readonly number[]): number | undefined {
  if (samples.length === 0) {
    return undefined;
  }
  const sorted = samples.toSorted((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2
    : sorted[middle];
}

/** Перелёт шёл медленно: замеров достаточно и медиана хуже бюджета. */
export function checkSlowFrames(samples: readonly number[]): boolean {
  const median = getMedianFrameMs(samples);
  return samples.length >= FRAME_SAMPLE_MIN && median !== undefined && median > SLOW_FRAME_MS;
}

/** Следующая ступень вниз; у `low` её нет. */
export function getLowerQuality(preset: QualityPreset): QualityPreset | undefined {
  return QUALITY_ORDER[QUALITY_ORDER.indexOf(preset) + 1];
}

/** Итоговый пресет: запрошенный приложением, но не выше ограничения по замерам. */
export function getEffectiveQuality(
  requested: QualityPreset,
  limit?: QualityPreset,
): QualityPreset {
  if (limit === undefined) {
    return requested;
  }
  return QUALITY_ORDER.indexOf(limit) > QUALITY_ORDER.indexOf(requested) ? limit : requested;
}
