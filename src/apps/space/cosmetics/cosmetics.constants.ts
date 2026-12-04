import { AchievementId, JournalMetric } from '../journal';
import { ShipPaint } from './cosmetics.enums.ts';
import type { BayLightRule, PaintRule } from './cosmetics.types.ts';

/**
 * Окраски корпуса (GDD §5) в порядке выбора: базовая сталь открыта сразу, остальные — из
 * палитры Obsidian (латунь и золото — акцентные токены, слоновая кость — тёплый светлый).
 */
export const BASE_PAINT: PaintRule = { paint: ShipPaint.BASE, color: '#9aa3ad' };

export const PAINT_RULES: readonly PaintRule[] = [
  BASE_PAINT,
  { paint: ShipPaint.BRASS, color: '#a67d48', unlockedBy: AchievementId.CARTOGRAPHER },
  { paint: ShipPaint.IVORY, color: '#eee6d3', unlockedBy: AchievementId.ARCHIVIST },
  { paint: ShipPaint.GOLD, color: '#d8b476', unlockedBy: AchievementId.ECHO_COMPLETE },
];

/** След двигателя — награда «Первого вылета». */
export const TRAIL_UNLOCKED_BY = AchievementId.PILOT;

/**
 * Свет отсеков станции: отсек загорается после первого эксперимента в нём (так «Экспериментатор»
 * даёт свет одного отсека, «Оба отсека» — обоих). Метрика — эксперименты отсека, порядок —
 * порядок огней на кольце.
 */
export const BAY_LIGHTS: readonly BayLightRule[] = [
  { metric: JournalMetric.ENGINEERING_EXPERIMENTS, color: '#9fb4d6' },
  { metric: JournalMetric.CREATIVE_EXPERIMENTS, color: '#f8e2ba' },
];

/** Маяк ECHO на станции — награда за расшифрованный сигнал; цвет — тон сектора ECHO. */
export const BEACON_UNLOCKED_BY = AchievementId.ECHO_COMPLETE;
export const BEACON_COLOR = '#c9c4d6';
