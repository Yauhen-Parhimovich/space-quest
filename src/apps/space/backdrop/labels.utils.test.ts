import { describe, expect, it } from 'vitest';

import { checkSamePlacements, placeLabels } from './labels.utils.ts';
import type { LabelBox, SceneLabel } from './labels.types.ts';

const area = { width: 400, height: 300 };

/** Подпись 80×40 над точкой, как у меток станции. */
function buildLabel(id: string, x: number, y: number, patch: Partial<SceneLabel> = {}): SceneLabel {
  return {
    id,
    point: { x, y },
    box: { left: x - 14, top: y - 58, right: x + 66, bottom: y - 18 },
    isGhost: false,
    isFocused: false,
    ...patch,
  };
}

function place(labels: SceneLabel[], blocks: LabelBox[] = []) {
  return placeLabels({ labels, blocks, area });
}

describe('placeLabels', () => {
  const header = { left: 0, top: 0, right: 400, bottom: 100 };

  it('keeps a free label in place, even next to another one', () => {
    const placements = place([buildLabel('a', 100, 200), buildLabel('b', 120, 200)], [header]);
    expect(placements.get('a')).toEqual({ x: 0, y: 0, hidden: false });
    expect(placements.get('b')).toEqual({ x: 0, y: 0, hidden: false });
  });

  it('keeps a free label of a point under the hud', () => {
    const label = buildLabel('a', 100, 80, {
      box: { left: 120, top: 110, right: 200, bottom: 150 },
    });
    expect(place([label], [header]).get('a')).toEqual({ x: 0, y: 0, hidden: false });
  });

  it('moves a covered label the shortest way out and keeps the dot open', () => {
    // Подпись занимает 62–102, шапка с зазором — до 108, точка — 110–130: вниз только мимо точки.
    const shift = place([buildLabel('a', 100, 120)], [header]).get('a');
    expect(shift).toEqual({ x: 24, y: 46, hidden: false });
  });

  it('moves a label cut by the edge of the area inside', () => {
    expect(place([buildLabel('a', 370, 200)]).get('a')).toEqual({ x: -44, y: 0, hidden: false });
  });

  it('keeps a moved label off the labels already in place', () => {
    const wall = { left: 150, top: 0, right: 400, bottom: 300 };
    const neighbour = buildLabel('b', 40, 200);
    const shift = place([buildLabel('a', 130, 200), neighbour], [wall]).get('a');
    const left = 116 + (shift?.x ?? 0);
    const top = 142 + (shift?.y ?? 0);
    expect(shift?.hidden).toBe(false);
    expect(left + 80).toBeLessThanOrEqual(142);
    expect(top >= 190 || top + 40 <= 134 || left >= 114).toBe(true);
  });

  it('hides a label when its point is under the hud or there is no room nearby', () => {
    expect(place([buildLabel('a', 100, 80)], [header]).get('a')?.hidden).toBe(true);
    const footer = { left: 0, top: 130, right: 400, bottom: 300 };
    expect(place([buildLabel('a', 100, 115)], [header, footer]).get('a')?.hidden).toBe(true);
  });

  it('never hides the label with the keyboard focus', () => {
    const label = buildLabel('a', 100, 80, { isFocused: true });
    expect(place([label], [header]).get('a')).toEqual({ x: 0, y: 0, hidden: false });
  });

  it('ignores labels that are not shown', () => {
    const wall = { left: 150, top: 0, right: 400, bottom: 300 };
    const ghost = buildLabel('b', 40, 200, { isGhost: true });
    const alone = place([buildLabel('a', 130, 200)], [wall]).get('a');
    const next = place([buildLabel('a', 130, 200), ghost], [wall]).get('a');
    expect(next).toEqual(alone);
  });
});

describe('checkSamePlacements', () => {
  it('compares shifts and visibility by id', () => {
    const placements = new Map([['a', { x: 1, y: 2, hidden: false }]]);
    expect(checkSamePlacements(placements, new Map(placements))).toBe(true);
    expect(checkSamePlacements(placements, new Map())).toBe(false);
    expect(checkSamePlacements(placements, new Map([['a', { x: 1, y: 2, hidden: true }]]))).toBe(
      false,
    );
  });
});
