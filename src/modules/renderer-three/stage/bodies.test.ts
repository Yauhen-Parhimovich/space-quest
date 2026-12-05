import {
  AdditiveBlending,
  BackSide,
  Color,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  ShaderMaterial,
  Texture,
} from 'three';
import { describe, expect, it } from 'vitest';
import type { Object3D } from 'three';

import { BodySurface, QualityPreset } from '@modules/renderer';
import { createSectorScene } from '@modules/renderer/testing';
import type { SceneBody } from '@modules/renderer';

import { BODY_TRIANGLE_BUDGET, MAP_SPIN_STEP, THREE_QUALITY } from '../model';
import { buildOrbit, buildPlanet, buildStation, countTriangles } from './bodies.ts';

const body: SceneBody = { light: '#e6c799', base: '#9b6537', shadow: '#342014' };
/** Самая тяжёлая планета: узор, облака и кольца. */
const richBody: SceneBody = {
  ...body,
  surface: BodySurface.TERRESTRIAL,
  clouds: true,
  rings: true,
  seed: 7,
};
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

    expect(countTriangles(buildPlanet(richBody, quality))).toBeLessThanOrEqual(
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
      ...getMaterials(buildPlanet(richBody, quality)),
      ...getMaterials(buildStation(body, quality, lights)),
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

  it('adds clouds and rings only when the body asks for them', () => {
    const quality = THREE_QUALITY[QualityPreset.MEDIUM];
    const plain = buildPlanet(body, quality);

    expect(buildPlanet({ ...body, clouds: true }, quality).children).toHaveLength(
      plain.children.length + 1,
    );
    expect(buildPlanet(richBody, quality).children).toHaveLength(plain.children.length + 2);
  });

  it('draws the surface pattern of the body in its own shader branch', () => {
    const quality = THREE_QUALITY[QualityPreset.HIGH];
    const patterns = getMaterials(buildPlanet(richBody, quality))
      .filter((material) => material instanceof MeshStandardMaterial)
      .map((material) => material.customProgramCacheKey());

    expect(patterns).toEqual([
      `surface:terrestrial:${quality.surfaceOctaves}:rim`,
      `surface:clouds:${quality.surfaceOctaves}`,
      `surface:rings:${quality.surfaceOctaves}`,
    ]);
  });

  it('draws the surface map instead of the pattern and turns the planet by its seed', () => {
    const quality = THREE_QUALITY[QualityPreset.MEDIUM];
    const planet = buildPlanet(richBody, quality, new Texture());
    const [sphere] = planet.children;
    const keys = getMaterials(planet)
      .filter((material) => material instanceof MeshStandardMaterial)
      .map((material) => material.customProgramCacheKey());

    expect(keys[0]).toBe(`surface:map:${quality.surfaceOctaves}:rim`);
    expect(sphere?.rotation.y).toBeCloseTo(7 * MAP_SPIN_STEP);
    expect(buildPlanet(richBody, quality).children[0]?.rotation.y).toBe(0);
  });

  it('wraps the planet in an additive atmosphere glow of the light color', () => {
    const atmosphere = getMaterials(buildPlanet(body, THREE_QUALITY[QualityPreset.LOW])).find(
      (material) => material instanceof ShaderMaterial,
    );

    expect(atmosphere).toMatchObject({ blending: AdditiveBlending, side: BackSide });
    expect(atmosphere?.uniforms['uColor']?.value).toEqual(new Color(body.light));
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

describe('station details', () => {
  it('adds the spine, the panels and the ring modules above the low preset', () => {
    const medium = buildStation(body, THREE_QUALITY[QualityPreset.MEDIUM]);
    const low = buildStation(body, THREE_QUALITY[QualityPreset.LOW]);

    // Ось, две панели и модуль у каждой из четырёх спиц.
    expect(medium.children.length - low.children.length).toBe(7);
  });
});
