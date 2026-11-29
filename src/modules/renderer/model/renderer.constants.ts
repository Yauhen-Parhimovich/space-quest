/**
 * Пороги «слабого устройства» для автоматического выбора lite-режима. Значения ориентировочные:
 * уточняются замерами на этапе 6.4 (`perf/three-budgets`).
 */

/** `navigator.deviceMemory` в ГБ: при значении не выше порога — lite. */
export const LOW_DEVICE_MEMORY_GB = 2;

/** `navigator.hardwareConcurrency`: при числе ядер не выше порога — lite. */
export const LOW_CPU_CORES = 2;

/** При памяти не выше порога полный 3D идёт со средним качеством вместо высокого. */
export const MEDIUM_QUALITY_MEMORY_GB = 4;
