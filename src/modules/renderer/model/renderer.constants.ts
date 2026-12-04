import { QualityPreset } from './renderer.enums.ts';

/**
 * Пороги «слабого устройства» для автоматического выбора lite-режима. Значения ориентировочные:
 * уточняются замерами на этапе 6.4 (`perf/three-budgets`).
 */

/** `navigator.deviceMemory` в ГБ: при значении не выше порога — lite. */
export const LOW_DEVICE_MEMORY_GB = 2;

/** `navigator.hardwareConcurrency`: при числе ядер не выше порога — lite. */
export const LOW_CPU_CORES = 2;

/** Имена программных WebGL-рендереров: 3D на них идёт на процессоре, автовыбор даёт 2D. */
export const SOFTWARE_RENDERER_PATTERN = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** При памяти не выше порога полный 3D идёт со средним качеством вместо высокого. */
export const MEDIUM_QUALITY_MEMORY_GB = 4;

/** 2D: отступ карты от краёв в процентах, чтобы подписи крайних объектов не обрезались. */
export const FLAT_MAP_PADDING_PERCENT = 8;

/** 2D: число декоративных звёзд фона по пресету качества. */
export const FLAT_STAR_COUNT: Readonly<Record<QualityPreset, number>> = {
  [QualityPreset.HIGH]: 120,
  [QualityPreset.MEDIUM]: 80,
  [QualityPreset.LOW]: 40,
};

/** 2D: зерно генератора звёзд — фон одинаков между отрисовками и в визуальных снимках. */
export const FLAT_STAR_SEED = 20261129;
