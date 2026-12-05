import { Color, MeshStandardMaterial, Vector2 } from 'three';
import type { MeshStandardMaterialParameters } from 'three';

import type { SceneBody } from '@modules/renderer';

import { SURFACE_RIM } from '../model';
import {
  surfaceFragmentBody,
  surfaceFragmentHead,
  surfaceRimFragment,
  surfaceVertexBody,
  surfaceVertexHead,
} from './surfaces.glsl.ts';
import type { ShaderSource, SurfacePattern, ThreeQuality } from '../model';
import type { SurfaceLayer } from './surfaces.types.ts';

/**
 * Узор поверхности поверх штатных шейдеров материала: точка объекта — в вершинный, код узора — во
 * фрагментный, цвета, зерно и карта — новыми uniforms; свечение края — к штатному свечению.
 * Освещение и туман остаются штатными. Исходник не меняется: материал сам переносит результат в
 * параметры программы.
 */
export function buildSurfaceShader(
  shader: ShaderSource,
  body: SceneBody,
  layer: SurfaceLayer = {},
): ShaderSource {
  const range = layer.range ?? { inner: 0, outer: 1 };
  return {
    vertexShader: shader.vertexShader
      .replace('#include <common>', `#include <common>\n${surfaceVertexHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${surfaceVertexBody}`),
    fragmentShader: shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${surfaceFragmentHead}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${surfaceFragmentBody}`)
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n${surfaceRimFragment}`,
      ),
    uniforms: {
      uSurfaceLight: { value: new Color(body.light) },
      uSurfaceBase: { value: new Color(body.base) },
      uSurfaceShadow: { value: new Color(body.shadow) },
      uSurfaceSeed: { value: body.seed ?? 0 },
      uSurfaceRange: { value: new Vector2(range.inner, range.outer) },
      uSurfaceMap: { value: layer.map ?? null },
    },
  };
}

/**
 * Освещаемый материал с процедурным узором или картой: ветка шейдера — define узора (с картой —
 * `SURFACE_MAP`), детализация — октавы пресета качества. Ключ программы различает ветки, октавы и
 * свечение края, поэтому одинаковые слои разных планет делят одну скомпилированную программу.
 */
export function createSurfaceMaterial(
  pattern: SurfacePattern,
  body: SceneBody,
  quality: ThreeQuality,
  parameters: MeshStandardMaterialParameters = {},
  layer: SurfaceLayer = {},
): MeshStandardMaterial {
  const material = new MeshStandardMaterial(parameters);
  const branch = layer.map === undefined ? pattern : 'map';
  const defines: Record<string, string | number> = {
    SURFACE_OCTAVES: quality.surfaceOctaves,
    [`SURFACE_${branch.toUpperCase()}`]: '',
  };
  if (layer.rim === true) {
    // Числа для GLSL — с точкой: целое в float-выражении не скомпилируется.
    Object.assign(defines, {
      SURFACE_RIM: '',
      SURFACE_RIM_POWER: SURFACE_RIM.power.toFixed(2),
      SURFACE_RIM_STRENGTH: SURFACE_RIM.strength.toFixed(2),
    });
  }
  material.defines = defines;
  material.onBeforeCompile = (shader) => {
    // Three.js ждёт правок прямо в параметрах программы: переносим в них готовый узор.
    const { vertexShader, fragmentShader, uniforms } = buildSurfaceShader(shader, body, layer);
    Object.assign(shader, { vertexShader, fragmentShader });
    Object.assign(shader.uniforms, uniforms);
  };
  const rim = layer.rim === true ? ':rim' : '';
  material.customProgramCacheKey = () => `surface:${branch}:${quality.surfaceOctaves}${rim}`;
  return material;
}
