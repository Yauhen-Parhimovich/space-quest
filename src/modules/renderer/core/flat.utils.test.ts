import { describe, expect, it } from 'vitest';

import { FLAT_STAR_COUNT, QualityPreset, SceneNodeKind } from '../model';
import {
  buildRouteSegments,
  buildStarfield,
  getNextNodeIndex,
  toFlatPoint,
  toMapPercent,
} from './flat.utils.ts';
import type { SceneNode } from '../model';

function createNode(id: string, x: number, y: number): SceneNode {
  return { id, kind: SceneNodeKind.SECTOR, label: id, position: { x, y, z: 0 } };
}

describe('toMapPercent', () => {
  it('maps the normalized range inside the padding', () => {
    expect(toMapPercent(0)).toBe(8);
    expect(toMapPercent(0.5)).toBe(50);
    expect(toMapPercent(1)).toBe(92);
  });

  it('clamps values outside the range', () => {
    expect(toMapPercent(-1)).toBe(8);
    expect(toMapPercent(2)).toBe(92);
  });

  it('ignores depth', () => {
    expect(toFlatPoint({ x: 0.5, y: 0, z: 10 })).toEqual({ x: 50, y: 8 });
  });
});

describe('buildStarfield', () => {
  it('scales the star count with quality', () => {
    expect(buildStarfield(QualityPreset.HIGH)).toHaveLength(FLAT_STAR_COUNT[QualityPreset.HIGH]);
    expect(buildStarfield(QualityPreset.LOW)).toHaveLength(FLAT_STAR_COUNT[QualityPreset.LOW]);
  });

  it('is deterministic for a seed and stays inside the map', () => {
    const stars = buildStarfield(QualityPreset.MEDIUM, 7);
    expect(buildStarfield(QualityPreset.MEDIUM, 7)).toEqual(stars);
    expect(
      stars.every((star) => star.x >= 0 && star.x <= 100 && star.y >= 0 && star.y <= 100),
    ).toBe(true);
  });
});

describe('buildRouteSegments', () => {
  it('connects neighbours in order', () => {
    const segments = buildRouteSegments([
      createNode('a', 0, 0),
      createNode('b', 0.5, 0.5),
      createNode('c', 1, 1),
    ]);
    expect(segments.map((segment) => segment.id)).toEqual(['a-b', 'b-c']);
    expect(segments[0]?.to).toEqual({ x: 50, y: 50 });
  });

  it('has no segments for a single node', () => {
    expect(buildRouteSegments([createNode('a', 0, 0)])).toEqual([]);
  });
});

describe('getNextNodeIndex', () => {
  it('moves forward and back with wrap-around', () => {
    expect(getNextNodeIndex('ArrowRight', 0, 3)).toBe(1);
    expect(getNextNodeIndex('ArrowDown', 2, 3)).toBe(0);
    expect(getNextNodeIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(getNextNodeIndex('ArrowUp', 2, 3)).toBe(1);
  });

  it('jumps to the edges', () => {
    expect(getNextNodeIndex('Home', 2, 3)).toBe(0);
    expect(getNextNodeIndex('End', 0, 3)).toBe(2);
  });

  it('ignores other keys and empty scenes', () => {
    expect(getNextNodeIndex('Enter', 0, 3)).toBeUndefined();
    expect(getNextNodeIndex('ArrowRight', 0, 0)).toBeUndefined();
  });
});
