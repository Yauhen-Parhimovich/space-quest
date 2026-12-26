import {
  GalaxyBackdrop,
  RoomBackdrop,
  StationBackdrop,
  VistaBackdrop,
} from '@modules/space-assets';

import { MID_DEPTH, NEAR_DEPTH } from '../model';
import { toGlslFloat } from './glsl.utils.ts';

/**
 * Карта галактики: ядро, бегущие по кольцам импульсы, течение диска, огни станций (челноки — в
 * данных фона).
 */
const GALAXY_SCENE = `
const vec2 CORE = vec2(.405, .43);
float planet(vec2 p, vec2 c, float r) { return length(p - c * uImg) - r * uImg.x; }
float planetsMask(vec2 p) {
  float m = 0.;
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.222, .31), .03)));
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.523, .27), .03)));
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.65, .40), .033)));
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.153, .48), .035)));
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.322, .63), .043)));
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.56, .56), .037)));
  m = max(m, 1. - smoothstep(0., 8., planet(p, vec2(.69, .725), .026)));
  return m;
}
vec2 sceneWarp(vec2 uv, float depth) {
  vec2 p = uv * uImg;
  vec2 d = (p - CORE * uImg) * vec2(1., 1.35);
  float r = length(d);
  float disc = smoothstep(520., 260., r) * (1. - planetsMask(p));
  vec2 tangent = normalize(vec2(-d.y, d.x) + .001) / uImg;
  // медленное течение рукавов вокруг ядра — колебание, без накопления закрутки
  return uv + tangent * disc * 2.2 * sin(uTime * .35 + r * .018 - atan(d.y, d.x) * 2.);
}
vec3 sceneFx(vec3 col, vec2 uv, float depth) {
  vec2 p = uv * uImg;
  vec2 d = (p - CORE * uImg) * vec2(1., 1.35);
  float r = length(d);
  float ang = atan(d.y, d.x);
  float planets = planetsMask(p);
  // ядро: пульс и медленные лучи
  float pulse = .55 + .45 * sin(uTime * 1.4);
  col += vec3(.45, .8, 1.) * exp(-r * r / 2600.) * (.25 + .35 * pulse);
  col += vec3(.35, .7, 1.) * exp(-r / 140.) * pow(abs(cos(ang * 3. + uTime * .15)), 60.) * .22;
  // импульсы по ярким кольцам: волна обходит ядро
  float ring = smoothstep(.32, .7, lum(col)) * (1. - planets) * smoothstep(620., 300., r) * smoothstep(40., 90., r);
  float sweep = pow(.5 + .5 * cos(ang - uTime * .7 + r * .006), 28.) + pow(.5 + .5 * cos(ang * 2. + uTime * .45 - r * .004), 40.) * .6;
  col += col * ring * sweep * 1.4;
  // искры в диске
  vec2 cell = floor(p / 22.);
  vec2 sp = (fract(p / 22.) - vec2(hash(cell + 1.), hash(cell + 4.))) * 22.;
  float spark = step(.93, hash(cell + floor(uTime * 1.5 + hash(cell) * 4.))) * smoothstep(500., 200., r) * (1. - planets);
  col += vec3(.65, .85, 1.) * spark * exp(-dot(sp, sp) / 2.5) * 1.2;
  // огни станций у планет: яркие точки мерцают
  float lights = smoothstep(.55, .85, lum(col)) * smoothstep(.4, .5, depth);
  col *= 1. + lights * .3 * sin(uTime * 3. + noise(p * .3) * 25.);
  return col;
}
`;

/**
 * FORGE: туманность, лава и атмосфера планеты, огни станции (маяки, окно, кольцо, сварка и
 * челноки — в данных фона).
 */
const FORGE_SCENE = `
vec2 sceneWarp(vec2 uv, float depth) {
  // туманность на дальнем плане медленно течёт
  float far = smoothstep(.3, .15, depth);
  vec2 n = vec2(noise(uv * 5. + uTime * .03), noise(uv * 5. + 13.1 - uTime * .025)) - .5;
  return uv + n * far * 2.5 / uImg;
}
vec3 sceneFx(vec3 col, vec2 uv, float depth) {
  vec2 p = uv * uImg;
  float behindStation = smoothstep(.62, .5, depth);
  // планета — средний план (глубина ~0.25–0.45), туманность и звёзды — дальше (< 0.15)
  float planet = smoothstep(.17, .24, depth) * behindStation;
  // лава: дышит и течёт
  float lava = smoothstep(.12, .4, col.r - col.b) * smoothstep(.25, .6, col.r) * planet;
  float flow = noise(p * .012 + vec2(uTime * .08, -uTime * .05)) * .7 + noise(p * .04 - uTime * .2) * .3;
  col += col * lava * (.15 + .9 * flow * (.6 + .4 * sin(uTime * 1.1)));
  // атмосфера: настоящий яркий край планеты переливается
  float rim = smoothstep(.75, .95, col.r) * smoothstep(.35, .6, col.r - col.b) * smoothstep(.1, .2, depth) * behindStation;
  col += vec3(1., .5, .2) * rim * .35 * noise(vec2(p.x * .02 - uTime * .4, p.y * .02));
  // огни станции: тёплые и циановые точки мерцают
  float station = smoothstep(.5, .65, depth);
  float warm = smoothstep(.4, .75, col.r) * smoothstep(.05, .3, col.r - col.b);
  float cyan = smoothstep(.35, .7, col.b) * smoothstep(.05, .25, col.b - col.r);
  float blink = sin(uTime * 2.5 + noise(p * .25) * 25.);
  float outage = smoothstep(.8, .9, noise(p * .05 + uTime * .7));
  col *= 1. + station * (warm + cyan) * (.3 * blink - .5 * outage);
  return col;
}
`;

/** Цвет края атмосферы планеты у станции: RGB 0…1 числами GLSL. */
type RimTint = readonly [red: number, green: number, blue: number];

/**
 * Станция у планеты (9.R16c, по образцу FORGE): туманность течёт, край атмосферы планеты
 * переливается, облака медленно дышат, огни станции мерцают и изредка гаснут (эмблемы, маяки,
 * кольца и челноки — в данных фона).
 */
function buildStationScene(rim: RimTint): string {
  const tint = rim.map((channel) => toGlslFloat(channel)).join(', ');
  return `
vec2 sceneWarp(vec2 uv, float depth) {
  float far = smoothstep(.3, .15, depth);
  vec2 n = vec2(noise(uv * 5. + uTime * .03), noise(uv * 5. + 13.1 - uTime * .025)) - .5;
  return uv + n * far * 2.5 / uImg;
}
vec3 sceneFx(vec3 col, vec2 uv, float depth) {
  vec2 p = uv * uImg;
  float planet = 1. - step(.01, abs(depth - ${toGlslFloat(MID_DEPTH)}));
  float station = step(${toGlslFloat(NEAR_DEPTH - 0.01)}, depth);
  // облака планеты медленно дышат, яркий край атмосферы переливается
  col *= 1. + planet * .12 * (noise(p * .008 + vec2(uTime * .04, 0.)) - .5);
  float rim = smoothstep(.55, .85, lum(col)) * planet;
  col += vec3(${tint}) * rim * .3 * noise(vec2(p.x * .02 - uTime * .4, p.y * .02));
  // огни станции: тёплые и циановые точки мерцают
  float warm = smoothstep(.4, .75, col.r) * smoothstep(.05, .3, col.r - col.b);
  float cyan = smoothstep(.35, .7, col.b) * smoothstep(.05, .25, col.b - col.r);
  float blink = sin(uTime * 2.5 + noise(p * .25) * 25.);
  float outage = smoothstep(.8, .9, noise(p * .05 + uTime * .7));
  col *= 1. + station * (warm + cyan) * (.3 * blink - .5 * outage);
  return col;
}
`;
}

/**
 * Планета на туманности (9.R16c4, фон HUD-экранов в расфокусе): слоёв нет, всё на одной глубине.
 * Туманность течёт, облака планеты медленно плывут и дышат, край атмосферы переливается, огни
 * городов на ночной стороне мерцают. Диск планеты — окружность по краю атмосферы (доли кадра).
 */
const VISTA_SCENE = `
const vec2 PLANET_C = vec2(.738, .535);
const float PLANET_R = .258;
float planetDist(vec2 p) { return length(p - PLANET_C * uImg) / (PLANET_R * uImg.x); }
// без слоёв всё на дальней глубине: на диске планеты мерцание звёзд выключено
#define SCENE_STAR_DEPTH
float sceneStarDepth(vec2 uv, float depth) {
  return max(depth, 1. - smoothstep(1., 1.03, planetDist(uv * uImg)));
}
vec2 sceneWarp(vec2 uv, float depth) {
  float disc = 1. - smoothstep(.94, .99, planetDist(uv * uImg));
  vec2 n = vec2(noise(uv * 5. + uTime * .03), noise(uv * 5. + 13.1 - uTime * .025)) - .5;
  vec2 c = vec2(noise(uv * 9. + vec2(uTime * .05, 0.)), noise(uv * 9. + 7.7 - uTime * .04)) - .5;
  // туманность течёт за диском, облака дрейфуют по диску — колебание, без накопления
  return uv + mix(n * 2.5, c * 1.6, disc) / uImg;
}
vec3 sceneFx(vec3 col, vec2 uv, float depth) {
  vec2 p = uv * uImg;
  float d = planetDist(p);
  float disc = 1. - smoothstep(.97, 1., d);
  // облака: светлые несочные пиксели диска медленно дышат
  float sat = max(col.r, max(col.g, col.b)) - min(col.r, min(col.g, col.b));
  float cloud = smoothstep(.45, .8, lum(col)) * smoothstep(.3, .1, sat) * disc;
  float breath = noise(p * .006 + vec2(uTime * .05, uTime * .02)) - .5;
  col *= 1. + cloud * (.22 * breath + .05 * sin(uTime * .6));
  // край атмосферы: бегущий отблеск по окружности
  vec2 dc = p - PLANET_C * uImg;
  float rim = smoothstep(.93, .99, d) * (1. - smoothstep(1., 1.04, d));
  col += vec3(.4, .8, 1.) * rim * .35 * noise(vec2(atan(dc.y, dc.x) * 14. - uTime * .5, uTime * .1));
  // огни городов: тёплые точки на тёмной ночной стороне мерцают, блики облаков не трогаем
  vec2 px = 4. / uImg;
  float around = (lum(room(uv + vec2(px.x, 0.))) + lum(room(uv - vec2(px.x, 0.)))
                + lum(room(uv + vec2(0., px.y))) + lum(room(uv - vec2(0., px.y)))) * .25;
  float warm = smoothstep(.35, .7, col.r) * smoothstep(.1, .3, col.r - col.b) * smoothstep(.3, .12, around) * disc;
  col *= 1. + warm * .35 * sin(uTime * 2. + noise(p * .3) * 25.);
  return col;
}
`;

/**
 * Лаборатория (9.R16d): стены, пол и столы — дальний план с плавной глубиной, детали с разметкой —
 * в данных фона. В окнах (`hasWindows`, общая лаборатория) туманность течёт и звёзды мерцают;
 * без окон мерцание «звёзд» выключено — иначе мигали бы блики ламп и пола.
 */
function buildLabScene(hasWindows: boolean): string {
  const stars = hasWindows
    ? ''
    : `
#define SCENE_STAR_DEPTH
float sceneStarDepth(vec2 uv, float depth) { return 1.; }`;
  return `${stars}
vec2 sceneWarp(vec2 uv, float depth) {
  // космос в окнах — самое дальнее: течёт только он
  float space = ${hasWindows ? 'smoothstep(.06, .02, depth)' : '0.'};
  vec2 n = vec2(noise(uv * 5. + uTime * .03), noise(uv * 5. + 13.1 - uTime * .025)) - .5;
  return uv + n * space * 2.5 / uImg;
}
vec3 sceneFx(vec3 col, vec2 uv, float depth) {
  return col;
}
`;
}

/**
 * Детали сцен без разметки по id фона: GLSL с функциями `sceneWarp` (течение дальнего плана) и
 * `sceneFx` (детали по цвету и глубине поверх кадра). Фона нет в списке — он остаётся статичной
 * картинкой; детали с разметкой — в `SpaceBackdrop.effects`.
 */
export const LIVE_SCENES: Readonly<Record<string, string>> = {
  [GalaxyBackdrop.SYSTEM]: GALAXY_SCENE,
  [StationBackdrop.FORGE]: FORGE_SCENE,
  [StationBackdrop.HELIX]: buildStationScene([0.45, 0.85, 1]),
  [StationBackdrop.ECHO]: buildStationScene([0.5, 0.8, 1]),
  [StationBackdrop.CHRONOS]: buildStationScene([1, 0.65, 0.35]),
  [StationBackdrop.ASTERION]: buildStationScene([0.5, 0.75, 1]),
  [StationBackdrop.NEXUS]: buildStationScene([0.75, 0.5, 1]),
  [StationBackdrop.RELAY]: buildStationScene([0.45, 0.75, 1]),
  [VistaBackdrop.PLANET]: VISTA_SCENE,
  [RoomBackdrop.LAB]: buildLabScene(true),
  [RoomBackdrop.CASE_G01]: buildLabScene(false),
  [RoomBackdrop.CASE_G02]: buildLabScene(false),
  [RoomBackdrop.CASE_G03]: buildLabScene(false),
  [RoomBackdrop.CASE_G04]: buildLabScene(true),
  [RoomBackdrop.CASE_G05]: buildLabScene(false),
  [RoomBackdrop.CASE_G06]: buildLabScene(false),
  [RoomBackdrop.CASE_H01]: buildLabScene(false),
  [RoomBackdrop.CASE_H02]: buildLabScene(false),
  [RoomBackdrop.CASE_H03]: buildLabScene(false),
  [RoomBackdrop.CASE_H04]: buildLabScene(true),
};
