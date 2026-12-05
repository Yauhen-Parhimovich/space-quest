import { BufferAttribute, BufferGeometry, Color, Mesh, Texture } from 'three';
import { describe, expect, it } from 'vitest';
import type { Object3D } from 'three';

import { NodeShape, QualityPreset } from '@modules/renderer';

import { SMALL_BODY_TRIANGLE_BUDGET, THREE_QUALITY } from '../model';
import { countTriangles } from './bodies.ts';
import { buildSmallBody } from './smallBodies.ts';

const presets = Object.values(QualityPreset);
const shapes = Object.values(NodeShape);
const quality = THREE_QUALITY[QualityPreset.HIGH];

/** Позиции вершин первого меша тела — чтобы сравнивать формы. */
function getPositions(object: Object3D): number[] {
  let positions: number[] = [];
  object.traverse((child) => {
    // Three.js типизирует geometry шире (any): сужаем через instanceof.
    const geometry: unknown = child instanceof Mesh ? child.geometry : undefined;
    const position: unknown =
      geometry instanceof BufferGeometry ? geometry.getAttribute('position') : undefined;
    if (positions.length === 0 && position instanceof BufferAttribute) {
      positions = Array.from(position.array);
    }
  });
  return positions;
}

function getMoonTurn(seed: number): number {
  const [sphere] = buildSmallBody(NodeShape.MOON, 0.28, quality, seed).object.children;
  return sphere?.rotation.y ?? Number.NaN;
}

describe('small bodies', () => {
  it.each(presets)('stay within the %s triangle budget', (preset) => {
    for (const shape of shapes) {
      const body = buildSmallBody(shape, 0.28, THREE_QUALITY[preset], 3);

      expect(countTriangles(body.object)).toBeLessThanOrEqual(SMALL_BODY_TRIANGLE_BUDGET[preset]);
    }
  });

  it('sculpts asteroids by the seed and keeps the same seed stable', () => {
    const first = getPositions(buildSmallBody(NodeShape.ASTEROID, 0.28, quality, 1).object);
    const again = getPositions(buildSmallBody(NodeShape.ASTEROID, 0.28, quality, 1).object);
    const other = getPositions(buildSmallBody(NodeShape.ASTEROID, 0.28, quality, 2).object);

    expect(again).toEqual(first);
    expect(other).not.toEqual(first);
  });

  it('turns moons with the seed', () => {
    expect(getMoonTurn(1)).not.toBe(getMoonTurn(2));
  });

  it('surrounds the signal core with wave rings', () => {
    const signal = buildSmallBody(NodeShape.SIGNAL, 0.45, quality);

    // Ядро, ореол и три кольца волн.
    expect(signal.object.children).toHaveLength(5);
  });

  it('highlights the surface and restores its own glow', () => {
    const body = buildSmallBody(NodeShape.ASTEROID, 0.28, quality, 1);
    const own = body.surface.emissive.clone();
    const ownIntensity = body.surface.emissiveIntensity;

    body.highlight(true, '#ffcc66');
    expect(body.surface.emissive.equals(new Color('#ffcc66'))).toBe(true);

    body.highlight(false, '#ffcc66');
    expect(body.surface.emissive.equals(own)).toBe(true);
    expect(body.surface.emissiveIntensity).toBe(ownIntensity);
  });

  it('puts the moon map into the surface', () => {
    const moon = buildSmallBody(NodeShape.MOON, 0.28, quality, 1);
    const map = new Texture();

    moon.setMap(map);

    expect(moon.surface.map).toBe(map);
  });
});
