import { SPACE_TEXTS_RU } from '@apps/space/model/spaceTextsRu.constants.ts';

/**
 * Строки Space для селекторов e2e — из словаря приложения, а не копией: правка текста не ломает
 * тесты. Файл берётся напрямую, мимо `index.ts`: публичный API `model` тянет Vue-компоненты.
 */
export const TEXTS = SPACE_TEXTS_RU;

/** Пустое хранилище — первый визит. */
export const FIRST_VISIT_STATE = { cookies: [], origins: [] };
