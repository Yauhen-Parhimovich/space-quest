import { describe, expect, it } from 'vitest';

import { CameraTransition, QualityPreset, SceneNodeKind, SceneView } from '@modules/renderer';
import { createGalaxyScene } from '@modules/renderer/testing';

import {
  FLIGHT_ARC_RATIO,
  FLIGHT_DURATION_MS,
  PROJECTED_EDGE_PERCENT,
  STAR_FIELD,
  STAR_LAYERS,
  WORLD_WIDTH,
} from '../model';
import {
  buildOrbitPoints,
  buildStarField,
  getCameraPose,
  getFlightArc,
  getFlightDuration,
  getOrbitRadius,
  getOverviewDistance,
  getThreeQuality,
  interpolatePose,
  toProjectedPercent,
  toWorldPoint,
} from './three.utils.ts';

describe('toWorldPoint', () => {
  it('centres the scene and flips the y axis', () => {
    expect(toWorldPoint({ x: 0.5, y: 0.5, z: 0 })).toEqual({ x: 0, y: 0, z: 0 });
    expect(toWorldPoint({ x: 0, y: 0, z: 0 }).x).toBe(-WORLD_WIDTH / 2);
    expect(toWorldPoint({ x: 0.5, y: 0, z: 0 }).y).toBeGreaterThan(0);
  });

  it('clamps coordinates outside the unit range', () => {
    expect(toWorldPoint({ x: 2, y: -1, z: 0 })).toEqual(toWorldPoint({ x: 1, y: 0, z: 0 }));
  });
});

describe('getOverviewDistance', () => {
  it('moves the camera further away on a narrow screen', () => {
    expect(getOverviewDistance(3 / 4)).toBeGreaterThan(getOverviewDistance(16 / 9));
  });

  it('treats a zero aspect as square', () => {
    expect(getOverviewDistance(0)).toBe(getOverviewDistance(1));
  });
});

describe('getCameraPose', () => {
  const scene = createGalaxyScene();

  it('looks at the scene centre without a target', () => {
    const pose = getCameraPose(scene, undefined, 16 / 9);
    expect(pose.target).toEqual({ x: 0, y: 0, z: 0 });
    expect(pose.position.z).toBeGreaterThan(0);
    expect(pose.position.y).toBeLessThan(0);
  });

  it('looks straight down in the top view', () => {
    const pose = getCameraPose({ ...scene, view: SceneView.TOP }, undefined, 16 / 9);
    expect(pose.position.x).toBe(0);
    expect(pose.position.y).toBeCloseTo(0);
    expect(pose.position.z).toBeGreaterThan(0);
  });

  it('falls back to the overview for an unknown target', () => {
    expect(getCameraPose(scene, 'missing', 1)).toEqual(getCameraPose(scene, undefined, 1));
  });

  it('looks at the target node from a short distance', () => {
    const pose = getCameraPose(scene, 'beta', 16 / 9);
    expect(pose.target).toEqual(toWorldPoint({ x: 0.35, y: 0.25, z: 0 }));
    expect(pose.position.z).toBeGreaterThan(pose.target.z);
  });
});

describe('interpolatePose', () => {
  const from = { position: { x: 0, y: 0, z: 10 }, target: { x: 0, y: 0, z: 0 } };
  const to = { position: { x: 4, y: 2, z: 4 }, target: { x: 4, y: 2, z: 0 } };

  it('starts at the origin pose and ends at the target pose', () => {
    expect(interpolatePose(from, to, 0)).toEqual(from);
    expect(interpolatePose(from, to, 1)).toEqual(to);
    expect(interpolatePose(from, to, 3)).toEqual(to);
  });

  it('passes the middle halfway through', () => {
    expect(interpolatePose(from, to, 0.5).position).toEqual({ x: 2, y: 1, z: 7 });
  });

  it('pulls the camera back mid-flight along the arc, not at the ends', () => {
    expect(interpolatePose(from, to, 0.5, 3).position.z).toBe(10);
    expect(interpolatePose(from, to, 0, 3)).toEqual(from);
    expect(interpolatePose(from, to, 1, 3).position.z).toBeCloseTo(to.position.z);
    expect(interpolatePose(from, to, 0.5, 3).target).toEqual(interpolatePose(from, to, 0.5).target);
  });
});

describe('getFlightArc', () => {
  it('grows with the distance between the viewed points', () => {
    const from = { position: { x: 0, y: 0, z: 10 }, target: { x: 0, y: 0, z: 0 } };
    const to = { position: { x: 3, y: 4, z: 4 }, target: { x: 3, y: 4, z: 0 } };
    expect(getFlightArc(from, to)).toBeCloseTo(5 * FLIGHT_ARC_RATIO);
    expect(getFlightArc(from, from)).toBe(0);
  });
});

describe('getFlightDuration', () => {
  it('flies only on a flight request', () => {
    expect(getFlightDuration(CameraTransition.FLIGHT)).toBe(FLIGHT_DURATION_MS);
    expect(getFlightDuration(CameraTransition.CUT)).toBe(0);
  });
});

describe('toProjectedPercent', () => {
  it('maps NDC to percent, inverting the vertical axis', () => {
    expect(toProjectedPercent(0, false)).toBe(50);
    expect(toProjectedPercent(0.5, false)).toBe(75);
    expect(toProjectedPercent(0.5, true)).toBe(25);
  });

  it('keeps off-screen nodes at the edge', () => {
    expect(toProjectedPercent(5, false)).toBe(100 - PROJECTED_EDGE_PERCENT);
    expect(toProjectedPercent(-5, false)).toBe(PROJECTED_EDGE_PERCENT);
  });
});

describe('quality and stars', () => {
  it('lowers the cost with the preset', () => {
    const high = getThreeQuality(QualityPreset.HIGH);
    const low = getThreeQuality(QualityPreset.LOW);
    expect(low.starCount).toBeLessThan(high.starCount);
    expect(low.maxPixelRatio).toBeLessThan(high.maxPixelRatio);
    expect(low.antialias).toBe(false);
  });

  it('builds a stable starfield behind the scene', () => {
    const stars = buildStarField(50);
    expect(stars.positions).toHaveLength(stars.sizes.length * 3);
    expect(stars.brightness).toHaveLength(stars.sizes.length);
    expect(buildStarField(50)).toEqual(stars);
    const depths = stars.positions.filter((_, index) => index % 3 === 2);
    expect(Math.max(...depths)).toBeLessThanOrEqual(STAR_FIELD.nearZ);
    expect(Math.min(...depths)).toBeGreaterThanOrEqual(STAR_FIELD.farZ);
  });

  it('makes near stars bigger and brighter than far ones for parallax depth', () => {
    const stars = buildStarField(2000);
    const near = STAR_LAYERS.at(-1);
    const far = STAR_LAYERS.at(0);
    expect(near?.size).toBeGreaterThan(far?.size ?? Infinity);
    expect(Math.max(...stars.brightness)).toBeLessThanOrEqual(1);
    expect(Math.min(...stars.brightness)).toBeGreaterThan(0);
    // Много тусклых и мало ярких: медиана заметно ниже максимума.
    const sorted = stars.brightness.toSorted((a, b) => a - b);
    expect(sorted[Math.floor(sorted.length / 2)]).toBeLessThan(0.5);
  });
});

describe('orbit', () => {
  it('averages the distance of the objects from the scene center', () => {
    const nodes = [0.1, 0.2, 0.3].map((offset) => ({
      id: `node-${offset}`,
      kind: SceneNodeKind.MISSION,
      label: 'Node',
      position: { x: 0.5 + offset, y: 0.5, z: 0 },
    }));

    expect(getOrbitRadius(nodes)).toBeCloseTo(0.2);
    expect(getOrbitRadius([])).toBe(0);
  });

  it('builds a closed ellipse stretched to the world proportions', () => {
    const points = buildOrbitPoints(0.25, 4);

    expect(points).toHaveLength(4);
    expect(points[0]).toEqual(toWorldPoint({ x: 0.75, y: 0.5, z: 0 }));
    expect(points[1]?.y).toBeCloseTo(toWorldPoint({ x: 0.5, y: 0.75, z: 0 }).y);
  });
});
