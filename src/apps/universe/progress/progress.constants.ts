import type { ProgressMigrations } from './progress.types.ts';

/** Текущая версия схемы прогресса; при смене формы данных — +1 и миграция в `PROGRESS_MIGRATIONS`. */
export const PROGRESS_SCHEMA_VERSION = 1;

/** Ключ в `localStorage`; только игровые данные Universe, ничего о посетителе. */
export const PROGRESS_STORAGE_KEY = 'dev-quest:universe:progress';

/** Миграции по исходной версии; пока схема одна — пусто. */
export const PROGRESS_MIGRATIONS: ProgressMigrations = {};
