import { Color, MeshStandardMaterial, Vector2 } from 'three';
import type { MeshStandardMaterialParameters } from 'three';

import type { SceneBody } from '@modules/renderer';

import {
  surfaceFragmentBody,
  surfaceFragmentHead,
  surfaceVertexBody,
  surfaceVertexHead,
} from './surfaces.glsl.ts';
import type { ShaderSource, SurfacePattern, ThreeQuality } from '../model';

/** Радиусы кольца (мир) для узора колец; остальным узорам не нужны. */
type SurfaceRange = {
  inner: number;
  outer: number;
};

/**
 * Узор поверхности поверх штатных шейдеров материала: точка объекта — в вершинный, код узора — во
 * фрагментный, цвета и зерно — новыми uniforms. Освещение и туман остаются штатными. Исходник не
 * меняется: материал сам переносит результат в параметры программы.
 */
export function buildSurfaceShader(
  shader: ShaderSource,
  body: SceneBody,
  range: SurfaceRange = { inner: 0, outer: 1 },
): ShaderSource {
  return {
    vertexShader: shader.vertexShader
      .replace('#include <common>', `#include <common>\n${surfaceVertexHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${surfaceVertexBody}`),
    fragmentShader: shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${surfaceFragmentHead}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${surfaceFragmentBody}`),
    uniforms: {
      uSurfaceLight: { value: new Color(body.light) },
      uSurfaceBase: { value: new Color(body.base) },
      uSurfaceShadow: { value: new Color(body.shadow) },
      uSurfaceSeed: { value: body.seed ?? 0 },
      uSurfaceRange: { value: new Vector2(range.inner, range.outer) },
    },
  };
}

/**
 * Освещаемый материал с процедурным узором: ветка шейдера — define узора, детализация — октавы
 * пресета качества. Ключ программы различает узоры и октавы, поэтому одинаковые слои разных
 * планет делят одну скомпилированную программу.
 */
export function createSurfaceMaterial(
  pattern: SurfacePattern,
  body: SceneBody,
  quality: ThreeQuality,
  parameters: MeshStandardMaterialParameters = {},
  range?: SurfaceRange,
): MeshStandardMaterial {
  const material = new MeshStandardMaterial(parameters);
  material.defines = {
    SURFACE_OCTAVES: quality.surfaceOctaves,
    [`SURFACE_${pattern.toUpperCase()}`]: '',
  };
  material.onBeforeCompile = (shader) => {
    // Three.js ждёт правок прямо в параметрах программы: переносим в них готовый узор.
    const { vertexShader, fragmentShader, uniforms } = buildSurfaceShader(shader, body, range);
    Object.assign(shader, { vertexShader, fragmentShader });
    Object.assign(shader.uniforms, uniforms);
  };
  material.customProgramCacheKey = () => `surface:${pattern}:${quality.surfaceOctaves}`;
  return material;
}
