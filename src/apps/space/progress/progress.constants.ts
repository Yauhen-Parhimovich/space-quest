import { IntroPart, ProgressEventType } from './progress.enums.ts';
import type { ProgressMigrations } from './progress.types.ts';

/** Текущая версия схемы прогресса; при смене формы данных — +1 и миграция в `PROGRESS_MIGRATIONS`. */
export const PROGRESS_SCHEMA_VERSION = 3;

/** Ключ в `localStorage`; только игровые данные Space, ничего о посетителе. */
export const PROGRESS_STORAGE_KEY = 'dev-quest:space:progress';

/**
 * v2 → v3: появилось знакомство. У кого уже есть события, тот в Space не впервые — карточка и
 * подсказка считаются показанными, момент берётся из первого события.
 */
function markIntroSeen(data: Record<string, unknown>): Record<string, unknown> {
  const events: unknown[] = Array.isArray(data['events']) ? data['events'] : [];
  const first = events[0];
  if (typeof first !== 'object' || first === null) {
    return data;
  }
  const seen = Object.values(IntroPart).map((id) =>
    Object.assign({}, first, { type: ProgressEventType.INTRO_SEEN, id }),
  );
  return { ...data, events: [...events, ...seen] };
}

/**
 * Миграции по исходной версии. v1 → v2: появилась выбранная окраска корабля (GDD §9); поле
 * необязательное, без него — базовая окраска, поэтому данные v1 переносятся как есть.
 */
export const PROGRESS_MIGRATIONS: ProgressMigrations = {
  1: (data) => data,
  2: markIntroSeen,
};
