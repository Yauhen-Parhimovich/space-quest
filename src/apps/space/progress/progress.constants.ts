import type { ProgressMigrations } from './progress.types.ts';

/** Текущая версия схемы прогресса; при смене формы данных — +1 и миграция в `PROGRESS_MIGRATIONS`. */
export const PROGRESS_SCHEMA_VERSION = 2;

/** Ключ в `localStorage`; только игровые данные Space, ничего о посетителе. */
export const PROGRESS_STORAGE_KEY = 'dev-quest:space:progress';

/**
 * Миграции по исходной версии. v1 → v2: появилась выбранная окраска корабля (GDD §9); поле
 * необязательное, без него — базовая окраска, поэтому данные v1 переносятся как есть.
 */
export const PROGRESS_MIGRATIONS: ProgressMigrations = {
  1: (data) => data,
};
