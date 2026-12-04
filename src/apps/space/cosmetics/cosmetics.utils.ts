import type { SceneStationLights } from '@modules/renderer';

import {
  BASE_PAINT,
  BAY_LIGHTS,
  BEACON_COLOR,
  BEACON_UNLOCKED_BY,
  PAINT_RULES,
  TRAIL_UNLOCKED_BY,
} from './cosmetics.constants.ts';
import type { AchievementId, JournalAchievement, JournalStats } from '../journal';
import type { PaintOption, PaintRule, ShipLook } from './cosmetics.types.ts';

/**
 * Косметика вычисляется из достижений и счётчиков журнала (GDD §9): хранится только выбранная
 * окраска, и та проверяется при каждом чтении — неизвестная или закрытая даёт базовую.
 */

function checkAchieved(achievements: readonly JournalAchievement[], id: AchievementId): boolean {
  return achievements.some((item) => item.id === id && item.done);
}

function checkPaintUnlocked(rule: PaintRule, achievements: readonly JournalAchievement[]): boolean {
  return rule.unlockedBy === undefined || checkAchieved(achievements, rule.unlockedBy);
}

/** Окраска корабля: сохранённый выбор, если такая окраска есть и открыта, иначе базовая. */
export function resolveShipPaint(
  stored: string | undefined,
  achievements: readonly JournalAchievement[],
): PaintRule {
  const rule = PAINT_RULES.find((item) => item.paint === stored);
  return rule !== undefined && checkPaintUnlocked(rule, achievements) ? rule : BASE_PAINT;
}

/** Все окраски для выбора в журнале: открытость и текущий выбор. */
export function buildPaintOptions(
  stored: string | undefined,
  achievements: readonly JournalAchievement[],
): PaintOption[] {
  const selected = resolveShipPaint(stored, achievements).paint;
  return PAINT_RULES.map((rule) => ({
    paint: rule.paint,
    color: rule.color,
    unlockedBy: rule.unlockedBy,
    unlocked: checkPaintUnlocked(rule, achievements),
    selected: rule.paint === selected,
  }));
}

export function buildShipLook(
  stored: string | undefined,
  achievements: readonly JournalAchievement[],
): ShipLook {
  return {
    hull: resolveShipPaint(stored, achievements).color,
    trail: checkAchieved(achievements, TRAIL_UNLOCKED_BY),
  };
}

/** Огни станции: отсеки с экспериментами и маяк после расшифровки сигнала. */
export function buildStationLights(
  stats: JournalStats,
  achievements: readonly JournalAchievement[],
): SceneStationLights {
  const bays = BAY_LIGHTS.filter((bay) => stats[bay.metric].done > 0).map((bay) => bay.color);
  return checkAchieved(achievements, BEACON_UNLOCKED_BY)
    ? { bays, beacon: BEACON_COLOR }
    : { bays };
}
