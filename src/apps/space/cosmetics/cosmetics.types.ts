import type { AchievementId, JournalMetric } from '../journal';
import type { ShipPaint } from './cosmetics.enums.ts';

/** Строка таблицы окрасок: цвет корпуса и достижение, которое её открывает (без него — сразу). */
export type PaintRule = { paint: ShipPaint; color: string; unlockedBy?: AchievementId };

/** Окраска в выборе журнала. */
export type PaintOption = {
  paint: ShipPaint;
  color: string;
  unlocked: boolean;
  selected: boolean;
  unlockedBy: AchievementId | undefined;
};

/** Вид корабля в свободном полёте: цвет корпуса и след двигателя. */
export type ShipLook = { hull: string; trail: boolean };

/** Отсек станции: загорается, когда метрика его экспериментов больше нуля. */
export type BayLightRule = { metric: JournalMetric; color: string };
