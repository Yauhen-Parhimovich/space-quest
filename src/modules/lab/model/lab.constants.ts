import type { InjectionKey } from 'vue';

import type { LabLayout } from './lab.enums.ts';

/** Сколько последних действий хранит журнал сессии. */
export const LOG_LIMIT = 20;

/**
 * Раскладка воркспейса задаётся экраном через provide: обвязки песочниц (`@modules/lab-demos`)
 * её не пробрасывают, а воркспейс читает её сам.
 */
export const LAB_LAYOUT_KEY: InjectionKey<LabLayout> = Symbol('lab-layout');
