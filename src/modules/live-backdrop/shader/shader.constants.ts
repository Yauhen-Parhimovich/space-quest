import { MID_DEPTH, NEAR_DEPTH } from '../model';
import { toGlslFloat } from './glsl.utils.ts';

/*
 * Шейдер живого фона (9.R16, прототип `live-backdrop-space`, одобрен 13.12): картинка стоит на
 * месте, а маска планов (ближний, средний, дальний с плавной глубиной) говорит деталям, где они:
 * звёзды мерцают только вдали, огни горят на станциях, туманность течёт за ними.
 */

/** Вершинный шейдер: один прямоугольник на весь холст, `vPos` — доли холста сверху вниз. */
export const LIVE_VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vPos;
void main() { vPos = vec2(aPos.x * .5 + .5, .5 - aPos.y * .5); gl_Position = vec4(aPos, 0., 1.); }
`;

/** Общее: шум, мерцание звёзд, пыль. */
export const LIVE_COMMON_SHADER = `
precision highp float;
uniform sampler2D uRoom;
uniform sampler2D uLayers;
uniform vec2 uView;
uniform vec2 uImg;
uniform vec2 uOrigin;
uniform float uScale;
uniform float uTime;
uniform float uDust;
varying vec2 vPos;
const float PI = 3.14159265;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float lum(vec3 c) { return dot(c, vec3(.3, .55, .15)); }
vec3 room(vec2 uv) { return texture2D(uRoom, uv).rgb; }

// мерцание звёзд: точка ярче соседей на дальнем плане
vec3 twinkleStars(vec3 col, vec2 uv, float depth) {
  vec2 px = 2.5 / uImg;
  float around = (lum(room(uv + vec2(px.x, 0.))) + lum(room(uv - vec2(px.x, 0.)))
                + lum(room(uv + vec2(0., px.y))) + lum(room(uv - vec2(0., px.y)))) * .25;
  float star = smoothstep(.06, .25, lum(col) - around) * smoothstep(.45, .3, depth);
  // фаза из плавного шума — соседние пиксели одной звезды мерцают вместе, без квадратов
  float tw = .5 + .5 * sin(uTime * 2.2 + noise(uv * uImg * .35) * 30.);
  return col * (1. + star * (tw * 1.6 - .5));
}

// пыль: три слоя, ближние крупнее и летят быстрее
vec3 dust(vec3 col, vec2 p, float density, vec3 tint) {
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float cell = 46. + fk * 34.;
    vec2 q = p / cell + vec2(uTime * (.012 + fk * .01), sin(uTime * .1 + fk) * .3);
    vec2 id = floor(q);
    vec2 r = vec2(hash(id), hash(id + 7.3));
    float on = step(1. - density, hash(id + 3.1));
    vec2 dp = (fract(q) - r) * cell;
    float size = .7 + fk * .8;
    col += tint * on * exp(-dot(dp, dp) / (size * size)) * (.25 + fk * .15);
  }
  return col;
}
`;

/**
 * Сборка кадра: глубина точки по маске, детали сцены без разметки (`sceneWarp`, `sceneFx`) и детали
 * с разметкой из данных фона (`liveEffects`). Сцена с `#define SCENE_STAR_DEPTH` задаёт глубину для
 * мерцания звёзд своей функцией `sceneStarDepth`.
 */
export const LIVE_MAIN_SHADER = `
const float NEAR = ${toGlslFloat(NEAR_DEPTH)};
const float MID = ${toGlslFloat(MID_DEPTH)};
// глубина по маске: ближний и средний планы — свои константы, дальний — плавная из канала R
float planeDepth(vec4 m) { return m.g > .5 ? NEAR : (m.b > .5 ? MID : m.r); }
void main() {
  // кадр как у картинки под холстом: масштаб и сдвиг левого верхнего угла в пикселях холста
  vec2 uv = (vPos * uView - uOrigin) / uScale / uImg;
  vec4 m = texture2D(uLayers, uv);
  float depth = planeDepth(m);
  // течение (туманность, диск) — только на дальнем плане, объекты стоят
  vec2 uvW = sceneWarp(uv, m.r);
  float solid = max(m.g, m.b);
  vec3 col = mix(room(uvW), room(uv), solid);
  // видимая поверхность для деталей: на объектах — сама точка, вдали — после течения
  vec2 uv2 = solid > .5 ? uv : uvW;
  // сцена без слоёв может сама сказать, где не звёзды (SCENE_STAR_DEPTH: диск планеты vista)
#ifdef SCENE_STAR_DEPTH
  col = twinkleStars(col, uv2, sceneStarDepth(uv2, depth));
#else
  col = twinkleStars(col, uv2, depth);
#endif
  col = sceneFx(col, uv2, depth);
  col = liveEffects(col, uv);
  if (uDust > .5) col = dust(col, uv2 * uImg, .08, vec3(.6, .75, 1.));
  gl_FragColor = vec4(col, 1.);
}
`;
