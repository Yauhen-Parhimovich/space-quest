import {
  AdditiveBlending,
  BackSide,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  SphereGeometry,
} from 'three';

import { buildStarField } from '../core';
import { NEBULA_LOOK, STAR_COLOR, STAR_POINT_SCALE } from '../model';
import { surfaceNoiseGlsl } from './surfaces.glsl.ts';
import type { ThreeQuality } from '../model';

const starVertexShader = /* glsl */ `
attribute float aSize;
attribute float aBrightness;
uniform float uScale;
varying float vBrightness;

void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vBrightness = aBrightness;
  // Размер точки падает с удалением от камеры, как у мирового объекта.
  gl_PointSize = max(1.0, aSize * uScale / -viewPosition.z);
  gl_Position = projectionMatrix * viewPosition;
}
`;

const starFragmentShader = /* glsl */ `
uniform vec3 uColor;
varying float vBrightness;

void main() {
  // Круглая звезда с мягким краем: яркое ядро и спад к границе точки.
  float distanceToCenter = length(gl_PointCoord - 0.5) * 2.0;
  float glow = 1.0 - smoothstep(0.0, 1.0, distanceToCenter);
  gl_FragColor = vec4(uColor * vBrightness * glow * glow, 1.0);
  #include <colorspace_fragment>
}
`;

const nebulaVertexShader = /* glsl */ `
varying vec3 vDirection;

void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const nebulaFragmentShader = /* glsl */ `
uniform vec3 uWarm;
uniform vec3 uCool;
uniform float uScale;
uniform float uStrength;
uniform float uThreshold;
uniform float uSeed;
varying vec3 vDirection;

${surfaceNoiseGlsl}

void main() {
  // Узор зависит только от направления взгляда: небо бесконечно далеко и не смещается.
  vec3 point = normalize(vDirection) * uScale + vec3(uSeed);
  float density = surfaceFbm(point);
  float tone = surfaceFbm(point * 1.9 + vec3(4.3, 1.1, 7.7));
  float cloud = smoothstep(uThreshold, 1.0, density);
  vec3 color = mix(uCool, uWarm, smoothstep(0.35, 0.65, tone));
  gl_FragColor = vec4(color * cloud * uStrength, 1.0);
  #include <colorspace_fragment>
}
`;

/** Звёзды — точки с размером и яркостью каждой звезды; складываются с фоном. */
function buildStars(quality: ThreeQuality, pixelRatio: number): Points {
  const field = buildStarField(quality.starCount);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(field.positions, 3));
  geometry.setAttribute('aSize', new Float32BufferAttribute(field.sizes, 1));
  geometry.setAttribute('aBrightness', new Float32BufferAttribute(field.brightness, 1));
  const material = new ShaderMaterial({
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
    uniforms: {
      uColor: { value: new Color(STAR_COLOR) },
      uScale: { value: STAR_POINT_SCALE * pixelRatio },
    },
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  return new Points(geometry, material);
}

/**
 * Туманность — сфера вокруг сцены, изнутри: дымка двух тонов по шуму направления; там, где
 * облаков нет, остаётся цвет фона (складывается с ним).
 */
function buildNebula(quality: ThreeQuality): Mesh {
  const segments = NEBULA_LOOK.widthSegments;
  const geometry = new SphereGeometry(NEBULA_LOOK.radius, segments, segments / 2);
  const material = new ShaderMaterial({
    vertexShader: nebulaVertexShader,
    fragmentShader: nebulaFragmentShader,
    defines: { SURFACE_OCTAVES: quality.nebulaOctaves },
    uniforms: {
      uWarm: { value: new Color(NEBULA_LOOK.warm) },
      uCool: { value: new Color(NEBULA_LOOK.cool) },
      uScale: { value: NEBULA_LOOK.scale },
      uStrength: { value: NEBULA_LOOK.strength },
      uThreshold: { value: NEBULA_LOOK.threshold },
      uSeed: { value: NEBULA_LOOK.seed },
    },
    transparent: true,
    blending: AdditiveBlending,
    side: BackSide,
    depthWrite: false,
  });
  const nebula = new Mesh(geometry, material);
  // Небо рисуется первым: всё остальное ложится поверх него.
  nebula.renderOrder = -2;
  return nebula;
}

/**
 * Фон сцены: туманность на сфере вокруг всего и звёзды слоями по глубине (параллакс при
 * движении камеры). Принадлежит сцене целиком и освобождается вместе с ней. `pixelRatio` —
 * плотность пикселей холста: размер звёзд в пикселях буфера.
 */
export function buildBackdrop(quality: ThreeQuality, pixelRatio: number): Group {
  const backdrop = new Group();
  const stars = buildStars(quality, pixelRatio);
  stars.renderOrder = -1;
  backdrop.add(buildNebula(quality), stars);
  return backdrop;
}
