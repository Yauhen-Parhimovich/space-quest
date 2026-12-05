import { Color, Texture } from 'three';
import { describe, expect, it } from 'vitest';

import { BodySurface, QualityPreset } from '@modules/renderer';
import type { SceneBody } from '@modules/renderer';

import { SurfacePattern, THREE_QUALITY } from '../model';
import { buildSurfaceShader, createSurfaceMaterial } from './surfaces.ts';
import type { ShaderSource } from '../model';

const body: SceneBody = {
  light: '#e6c799',
  base: '#9b6537',
  shadow: '#342014',
  surface: BodySurface.GAS,
  seed: 11,
};

/** Заготовка штатных шейдеров: только те include, к которым цепляется узор. */
function createShader(): ShaderSource {
  return {
    vertexShader: '#include <common>\nvoid main() {\n#include <begin_vertex>\n}',
    fragmentShader:
      '#include <common>\nvoid main() {\n#include <color_fragment>\n#include <emissivemap_fragment>\n}',
    uniforms: {},
  };
}

describe('buildSurfaceShader', () => {
  it('passes the object point from the vertex shader to the pattern', () => {
    const shader = buildSurfaceShader(createShader(), body);

    expect(shader.vertexShader).toMatch(/begin_vertex>\s+vSurfacePoint = position;/u);
    expect(shader.fragmentShader).toContain('vec4 getSurface(vec3 position)');
    expect(shader.fragmentShader).toMatch(/color_fragment>\s+vec4 surface = getSurface/u);
  });

  it('hands the body colors and the seed to the shader as uniforms', () => {
    const shader = buildSurfaceShader(createShader(), body, { range: { inner: 1, outer: 2 } });

    expect(shader.uniforms).toMatchObject({
      uSurfaceBase: { value: new Color(body.base) },
      uSurfaceSeed: { value: 11 },
      uSurfaceRange: { value: { x: 1, y: 2 } },
      uSurfaceMap: { value: null },
    });
  });

  it('adds the rim glow after the emissive term and hands over the map', () => {
    const map = new Texture();
    const shader = buildSurfaceShader(createShader(), body, { map });

    expect(shader.fragmentShader).toMatch(/emissivemap_fragment>\s+#if defined\(SURFACE_RIM\)/u);
    expect(shader.uniforms['uSurfaceMap']?.value).toBe(map);
  });
});

describe('createSurfaceMaterial', () => {
  it('selects the pattern branch and the octaves of the quality preset', () => {
    const quality = THREE_QUALITY[QualityPreset.LOW];
    const material = createSurfaceMaterial(SurfacePattern.GAS, body, quality);

    expect(material.defines).toEqual({ SURFACE_OCTAVES: 3, SURFACE_GAS: '' });
    expect(material.customProgramCacheKey()).toBe('surface:gas:3');
  });

  it('switches to the map branch and turns on the rim glow on request', () => {
    const quality = THREE_QUALITY[QualityPreset.HIGH];
    const material = createSurfaceMaterial(
      SurfacePattern.GAS,
      body,
      quality,
      {},
      {
        map: new Texture(),
        rim: true,
      },
    );

    expect(material.defines).toMatchObject({ SURFACE_MAP: '', SURFACE_RIM: '' });
    expect(material.defines).not.toHaveProperty('SURFACE_GAS');
    expect(material.customProgramCacheKey()).toBe('surface:map:5:rim');
  });
});
