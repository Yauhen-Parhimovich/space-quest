import { LineLoop, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import type { Object3D } from 'three';

import { QualityPreset } from '@modules/renderer';
import { createSectorScene } from '@modules/renderer/testing';
import type { SceneBody } from '@modules/renderer';

import { BODY_TRIANGLE_BUDGET, THREE_QUALITY } from '../model';
import { buildOrbit, buildPlanet, buildStation, countTriangles } from './bodies.ts';

const body: SceneBody = { light: '#e6c799', base: '#9b6537', shadow: '#342014' };
const presets = Object.values(QualityPreset);

/** Материалы мешей объекта; `unknown` — Three.js типизирует material шире (any). */
function getMaterials(object: Object3D): unknown[] {
  const materials: unknown[] = [];
  object.traverse((child) => {
    if (child instanceof Mesh) {
      const material: unknown = child.material;
      materials.push(material);
    }
  });
  return materials;
}

const lights = { bays: ['#ffcc66', '#66ccff'], beacon: '#ffeeaa' };

describe('central bodies', () => {
  it.each(presets)('keep the planet and the station within the %s triangle budget', (preset) => {
    const quality = THREE_QUALITY[preset];

    expect(countTriangles(buildPlanet(body, quality))).toBeLessThanOrEqual(
      BODY_TRIANGLE_BUDGET[preset],
    );
    expect(countTriangles(buildStation(body, quality, lights))).toBeLessThanOrEqual(
      BODY_TRIANGLE_BUDGET[preset],
    );
  });

  it('lights the station bays and the beacon only when asked', () => {
    const quality = THREE_QUALITY[QualityPreset.MEDIUM];
    const dark = buildStation(body, quality);
    const lit = buildStation(body, quality, lights);
    const oneBay = buildStation(body, quality, { bays: ['#ffffff'] });

    // Два отсека + мачта и огонь маяка (ореол — потомок огня).
    expect(lit.children.length - dark.children.length).toBe(4);
    expect(oneBay.children.length - dark.children.length).toBe(1);
    const colors = getMaterials(lit)
      .filter((material) => material instanceof MeshBasicMaterial)
      .map((material) => material.color.getHexString());
    expect(colors).toEqual(expect.arrayContaining(['ffcc66', '66ccff', 'ffeeaa']));
  });

  it('gets more detailed with a higher preset', () => {
    const low = countTriangles(buildPlanet(body, THREE_QUALITY[QualityPreset.LOW]));
    const high = countTriangles(buildPlanet(body, THREE_QUALITY[QualityPreset.HIGH]));

    expect(high).toBeGreaterThan(low);
  });

  it('uses procedural materials without textures', () => {
    const quality = THREE_QUALITY[QualityPreset.HIGH];
    const materials = [
      ...getMaterials(buildPlanet(body, quality)),
      ...getMaterials(buildStation(body, quality)),
    ];

    const textured = materials.filter(
      (material) =>
        (material instanceof MeshStandardMaterial || material instanceof MeshBasicMaterial) &&
        material.map !== null,
    );

    expect(materials.length).toBeGreaterThan(0);
    expect(textured).toEqual([]);
  });

  it('paints the planet in the scene body colors', () => {
    const surface = getMaterials(buildPlanet(body, THREE_QUALITY[QualityPreset.LOW])).find(
      (material) => material instanceof MeshStandardMaterial,
    );

    expect(surface?.color.getHexString()).toBe(body.base.slice(1));
    expect(surface?.emissive.getHexString()).toBe(body.shadow.slice(1));
  });
});

describe('buildOrbit', () => {
  it('draws a closed orbit through the sector objects', () => {
    expect(buildOrbit(createSectorScene().nodes, '#a67d48')).toBeInstanceOf(LineLoop);
  });

  it('skips the orbit of an empty sector', () => {
    expect(buildOrbit([], '#a67d48')).toBeUndefined();
  });
});
