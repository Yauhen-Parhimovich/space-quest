import { SPACE_TEXTS } from '@apps/space/model/spaceTexts.constants.ts';

/**
 * Строки Space для селекторов e2e — из словаря приложения, а не копией: правка текста не ломает
 * тесты. Файл берётся напрямую, мимо `index.ts`: публичный API `model` тянет Vue-компоненты.
 */
export const TEXTS = SPACE_TEXTS.ru;
