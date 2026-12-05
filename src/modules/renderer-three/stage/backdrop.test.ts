import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Mesh,
  Points,
  ShaderMaterial,
} from 'three';
import { describe, expect, it } from 'vitest';
import type { Object3D } from 'three';

import { QualityPreset } from '@modules/renderer';

import { NEBULA_LOOK, THREE_QUALITY } from '../model';
import { buildBackdrop } from './backdrop.ts';

type Part = {
  material: ShaderMaterial;
  renderOrder: number;
  /** Число значений атрибута геометрии (вершин, звёзд). */
  count: (name: string) => number;
  radius: number | undefined;
};

/** Часть фона; `unknown` — Three.js типизирует geometry и material меша шире (any). */
function toPart(object: Object3D | undefined, kind: typeof Mesh | typeof Points): Part {
  if (!(object instanceof kind)) {
    throw new TypeError('backdrop must hold the nebula and the stars');
  }
  const geometry: unknown = object.geometry;
  const material: unknown = object.material;
  if (!(geometry instanceof BufferGeometry) || !(material instanceof ShaderMaterial)) {
    throw new TypeError('backdrop parts use buffer geometry and shader materials');
  }
  geometry.computeBoundingSphere();
  return {
    material,
    renderOrder: object.renderOrder,
    count: (name) => {
      const attribute: unknown = geometry.getAttribute(name);
      return attribute instanceof BufferAttribute ? attribute.count : 0;
    },
    radius: geometry.boundingSphere?.radius,
  };
}

function getParts(preset: QualityPreset): { nebula: Part; stars: Part } {
  const [nebula, stars] = buildBackdrop(THREE_QUALITY[preset], 1).children;
  return { nebula: toPart(nebula, Mesh), stars: toPart(stars, Points) };
}

describe('backdrop', () => {
  it('wraps the scene in a nebula drawn from the inside behind everything', () => {
    const { nebula, stars } = getParts(QualityPreset.HIGH);
    const { material } = nebula;
    expect(material.side).toBe(BackSide);
    expect(material.depthWrite).toBe(false);
    expect(nebula.radius).toBeCloseTo(NEBULA_LOOK.radius);
    expect(nebula.renderOrder).toBeLessThan(stars.renderOrder);
  });

  it('gives every star its own size and brightness', () => {
    const quality = THREE_QUALITY[QualityPreset.HIGH];
    const { stars } = getParts(QualityPreset.HIGH);
    const count = stars.count('position');
    expect(count).toBeCloseTo(quality.starCount, -1);
    expect(stars.count('aSize')).toBe(count);
    expect(stars.count('aBrightness')).toBe(count);
    expect(stars.material.blending).toBe(AdditiveBlending);
  });

  it('makes the sky cheaper on weaker presets', () => {
    const high = getParts(QualityPreset.HIGH);
    const low = getParts(QualityPreset.LOW);
    expect(low.nebula.material.defines).toEqual({
      SURFACE_OCTAVES: THREE_QUALITY[QualityPreset.LOW].nebulaOctaves,
    });
    expect(THREE_QUALITY[QualityPreset.LOW].nebulaOctaves).toBeLessThan(
      THREE_QUALITY[QualityPreset.HIGH].nebulaOctaves,
    );
    expect(low.stars.count('position')).toBeLessThan(high.stars.count('position'));
  });

  it('keeps bloom off the low preset', () => {
    expect(THREE_QUALITY[QualityPreset.LOW].bloom).toBe(false);
    expect(THREE_QUALITY[QualityPreset.HIGH].bloom).toBe(true);
  });
});
