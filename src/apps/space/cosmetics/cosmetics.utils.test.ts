import { describe, expect, it } from 'vitest';

import { AchievementId, JournalMetric } from '../journal';
import { BAY_LIGHTS, BEACON_COLOR, PAINT_RULES } from './cosmetics.constants.ts';
import { ShipPaint } from './cosmetics.enums.ts';
import {
  buildPaintOptions,
  buildShipLook,
  buildStationLights,
  resolveShipPaint,
} from './cosmetics.utils.ts';
import type { JournalAchievement, JournalStats } from '../journal';

function getAchievements(...done: AchievementId[]): JournalAchievement[] {
  return Object.values(AchievementId).map((id) => ({ id, done: done.includes(id), hidden: false }));
}

const emptyStats: JournalStats = {
  [JournalMetric.SECTORS]: { done: 0, total: 7 },
  [JournalMetric.SYSTEMS]: { done: 0, total: 6 },
  [JournalMetric.CASES]: { done: 0, total: 6 },
  [JournalMetric.CHALLENGES]: { done: 0, total: 4 },
  [JournalMetric.EXPERIMENTS]: { done: 0, total: 4 },
  [JournalMetric.ENGINEERING_EXPERIMENTS]: { done: 0, total: 2 },
  [JournalMetric.CREATIVE_EXPERIMENTS]: { done: 0, total: 2 },
  [JournalMetric.SCANS]: { done: 0, total: 0 },
  [JournalMetric.DEEP_SPACE_SCANS]: { done: 0, total: 1 },
  [JournalMetric.FLIGHTS]: { done: 0, total: 0 },
  [JournalMetric.ECHO]: { done: 0, total: 5 },
};

function getStats(engineering: number, creative: number): JournalStats {
  return {
    ...emptyStats,
    [JournalMetric.ENGINEERING_EXPERIMENTS]: { done: engineering, total: 2 },
    [JournalMetric.CREATIVE_EXPERIMENTS]: { done: creative, total: 2 },
  };
}

function getColor(paint: ShipPaint): string | undefined {
  return PAINT_RULES.find((rule) => rule.paint === paint)?.color;
}

describe('resolveShipPaint', () => {
  it('keeps a stored paint only while it exists and is unlocked', () => {
    const cartographer = getAchievements(AchievementId.CARTOGRAPHER);

    expect(resolveShipPaint(ShipPaint.BRASS, cartographer).paint).toBe(ShipPaint.BRASS);
    expect(resolveShipPaint(ShipPaint.BRASS, getAchievements()).paint).toBe(ShipPaint.BASE);
    expect(resolveShipPaint('chrome', cartographer).paint).toBe(ShipPaint.BASE);
    expect(resolveShipPaint(undefined, cartographer).paint).toBe(ShipPaint.BASE);
  });
});

describe('buildPaintOptions', () => {
  it('opens paints by their achievements and marks the selected one', () => {
    const options = buildPaintOptions(
      ShipPaint.GOLD,
      getAchievements(AchievementId.ARCHIVIST, AchievementId.ECHO_COMPLETE),
    );

    expect(options.map((option) => [option.paint, option.unlocked, option.selected])).toEqual([
      [ShipPaint.BASE, true, false],
      [ShipPaint.BRASS, false, false],
      [ShipPaint.IVORY, true, false],
      [ShipPaint.GOLD, true, true],
    ]);
  });
});

describe('buildShipLook', () => {
  it('paints the hull and adds the trail after the first flight', () => {
    expect(buildShipLook(undefined, getAchievements())).toEqual({
      hull: getColor(ShipPaint.BASE),
      trail: false,
    });
    expect(
      buildShipLook(ShipPaint.IVORY, getAchievements(AchievementId.ARCHIVIST, AchievementId.PILOT)),
    ).toEqual({ hull: getColor(ShipPaint.IVORY), trail: true });
  });
});

describe('buildStationLights', () => {
  it('lights bays with experiments and the beacon after the decoded signal', () => {
    const [engineering, creative] = BAY_LIGHTS.map((bay) => bay.color);

    expect(buildStationLights(getStats(0, 0), getAchievements())).toEqual({ bays: [] });
    expect(buildStationLights(getStats(0, 1), getAchievements())).toEqual({ bays: [creative] });
    expect(
      buildStationLights(getStats(2, 1), getAchievements(AchievementId.ECHO_COMPLETE)),
    ).toEqual({ bays: [engineering, creative], beacon: BEACON_COLOR });
  });
});
