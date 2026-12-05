/**
 * GLSL узоров поверхностей: шум значений (value noise) и его сумма по октавам (fbm) в
 * пространстве объекта, без текстур. Ветка узора выбирается define `SURFACE_<PATTERN>`, число
 * октав — `SURFACE_OCTAVES`. Цвета приходят uniforms в линейном пространстве, как у `color`
 * материала.
 */

/**
 * Шум значений и fbm (число октав — define `SURFACE_OCTAVES`): общий для узоров поверхностей и
 * туманности фона.
 */
export const surfaceNoiseGlsl = /* glsl */ `
float surfaceHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float surfaceNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(surfaceHash(i), surfaceHash(i + vec3(1.0, 0.0, 0.0)), f.x),
      mix(surfaceHash(i + vec3(0.0, 1.0, 0.0)), surfaceHash(i + vec3(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(surfaceHash(i + vec3(0.0, 0.0, 1.0)), surfaceHash(i + vec3(1.0, 0.0, 1.0)), f.x),
      mix(surfaceHash(i + vec3(0.0, 1.0, 1.0)), surfaceHash(i + vec3(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

float surfaceFbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int octave = 0; octave < SURFACE_OCTAVES; octave++) {
    value += amplitude * surfaceNoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 4.1);
    amplitude *= 0.5;
  }
  return value;
}
`;

/** Объявления вершинного шейдера: точка объекта и UV (для карты) уходят во фрагментный. */
export const surfaceVertexHead = /* glsl */ `
varying vec3 vSurfacePoint;
varying vec2 vSurfaceUv;
`;

export const surfaceVertexBody = /* glsl */ `
vSurfacePoint = position;
vSurfaceUv = uv;
`;

export const surfaceFragmentHead = /* glsl */ `
varying vec3 vSurfacePoint;
varying vec2 vSurfaceUv;
uniform sampler2D uSurfaceMap;
uniform vec3 uSurfaceLight;
uniform vec3 uSurfaceBase;
uniform vec3 uSurfaceShadow;
uniform float uSurfaceSeed;
uniform vec2 uSurfaceRange;

${surfaceNoiseGlsl}
vec4 getSurface(vec3 position) {
  vec3 point = normalize(position);
  vec3 p = point + uSurfaceSeed * vec3(1.31, 2.17, 0.73);
#if defined(SURFACE_MAP)
  // Карта реального тела: яркость (0 — тень, середина — основной тон, 1 — блик) в цветах палитры.
  float level = texture2D(uSurfaceMap, vSurfaceUv).r;
  vec3 color = mix(uSurfaceShadow, uSurfaceBase, smoothstep(0.0, 0.55, level));
  return vec4(mix(color, uSurfaceLight, smoothstep(0.5, 1.0, level)), 1.0);
#elif defined(SURFACE_TERRESTRIAL)
  // Материки и океаны по высоте шума, лёд у полюсов.
  float height = surfaceFbm(p * 1.8);
  float land = smoothstep(0.47, 0.5, height);
  vec3 ocean = mix(uSurfaceShadow, uSurfaceBase, 0.25 + 0.6 * smoothstep(0.3, 0.47, height));
  vec3 ground = mix(uSurfaceBase, uSurfaceLight, smoothstep(0.52, 0.72, height));
  float ice = smoothstep(0.8, 0.92, abs(point.y) + 0.15 * (height - 0.5));
  return vec4(mix(mix(ocean, ground, land), uSurfaceLight, ice), 1.0);
#elif defined(SURFACE_GAS)
  // Широтные полосы, размытые завихрениями, и тёмные пояса.
  float turbulence = surfaceFbm(p * vec3(1.2, 3.5, 1.2));
  float latitude = point.y * 5.0 + turbulence * 1.8;
  float bands = 0.5 + 0.5 * sin(latitude * 3.1);
  float belts = smoothstep(0.55, 0.95, 0.5 + 0.5 * sin(latitude * 1.3 + 1.7));
  vec3 color = mix(uSurfaceBase, uSurfaceLight, bands * 0.75);
  return vec4(mix(color, uSurfaceShadow, belts * 0.45), 1.0);
#elif defined(SURFACE_BARREN)
  // Камень пятнами, гребни кратеров светлее, впадины темнее.
  float rock = surfaceFbm(p * 2.6);
  float ridge = 1.0 - abs(2.0 * surfaceNoise(p * 5.0) - 1.0);
  vec3 color = mix(uSurfaceShadow, uSurfaceBase, smoothstep(0.25, 0.7, rock));
  color = mix(color, uSurfaceLight, smoothstep(0.9, 1.0, ridge) * 0.3);
  return vec4(mix(color, uSurfaceShadow, smoothstep(0.75, 1.0, 1.0 - ridge) * 0.4), 1.0);
#elif defined(SURFACE_CLOUDS)
  // Облака — только прозрачность: где шум выше порога, там облако.
  float cover = surfaceFbm(p * 2.4 + vec3(5.2));
  return vec4(uSurfaceLight, smoothstep(0.56, 0.74, cover));
#elif defined(SURFACE_RINGS)
  // Кольца лежат в плоскости xy: узор зависит только от расстояния до центра.
  float t = clamp(
    (length(position.xy) - uSurfaceRange.x) / (uSurfaceRange.y - uSurfaceRange.x),
    0.0,
    1.0
  );
  float grain = surfaceNoise(vec3(t * 40.0, uSurfaceSeed, 0.0));
  float gap = smoothstep(0.04, 0.12, abs(t - 0.62));
  float edge = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.85, t);
  vec3 color = mix(uSurfaceShadow, uSurfaceLight, grain);
  return vec4(color, (0.35 + 0.5 * grain) * gap * edge);
#else
  return vec4(uSurfaceBase, 1.0);
#endif
}
`;

/** После штатного цвета материала: цвет узора заменяет его, прозрачность умножается. */
export const surfaceFragmentBody = /* glsl */ `
vec4 surface = getSurface(vSurfacePoint);
diffuseColor.rgb = surface.rgb;
diffuseColor.a *= surface.a;
`;

/**
 * Свечение атмосферы по краю диска (френель): чем круче поверхность к взгляду, тем ярче цвет
 * блика. Вставляется после штатного расчёта нормали и свечения, только у поверхности планеты
 * (define `SURFACE_RIM`).
 */
export const surfaceRimFragment = /* glsl */ `
#if defined(SURFACE_RIM)
float surfaceRim = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
totalEmissiveRadiance += uSurfaceLight * pow(surfaceRim, SURFACE_RIM_POWER) * SURFACE_RIM_STRENGTH;
#endif
`;
