import { GalaxyBackdrop, StationBackdrop } from '@modules/space-assets';

/** Карта галактики: ядро, бегущие по кольцам импульсы, течение диска, огни станций, маршруты. */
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
vec3 sceneFx(vec3 col, vec2 uv, vec2 screenUv, float depth) {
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
  // маршруты: челноки между станциями
  col = shuttle(col, screenUv, vec2(.245, .325), vec2(.37, .17), vec2(.5, .285), 9., 0., .55, vec3(1., .7, .4));
  col = shuttle(col, screenUv, vec2(.175, .5), vec2(.2, .66), vec2(.3, .655), 11., .4, .55, vec3(.5, .85, 1.));
  col = shuttle(col, screenUv, vec2(.635, .415), vec2(.66, .5), vec2(.585, .57), 8., .7, .55, vec3(1., .85, .5));
  col = shuttle(col, screenUv, vec2(.54, .585), vec2(.66, .66), vec2(.675, .72), 12., .2, .55, vec3(.6, .9, 1.));
  return col;
}
`;

/** FORGE: лава и атмосфера планеты, огни и сварка в доках, маяки, кольцо платформы, челноки. */
const FORGE_SCENE = `
vec2 sceneWarp(vec2 uv, float depth) {
  // туманность на дальнем плане медленно течёт
  float far = smoothstep(.3, .15, depth);
  vec2 n = vec2(noise(uv * 5. + uTime * .03), noise(uv * 5. + 13.1 - uTime * .025)) - .5;
  return uv + n * far * 2.5 / uImg;
}
vec3 sceneFx(vec3 col, vec2 uv, vec2 screenUv, float depth) {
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
  // сварка в доках: короткие вспышки
  vec2 bay = p / uImg;
  float inBay = step(.2, bay.x) * step(bay.x, .92) * step(.37, bay.y) * step(bay.y, .52);
  vec2 cell = floor(p / 34.);
  float fire = step(.965, hash(cell + floor(uTime * 7.)));
  vec2 sp = (fract(p / 34.) - vec2(hash(cell + 1.), hash(cell + 4.))) * 34.;
  col += vec3(1., .85, .6) * inBay * fire * (exp(-dot(sp, sp) / 3.) * 2. + exp(-dot(sp, sp) / 60.) * .5);
  // маяки на шпилях
  vec2 b1 = p - vec2(.287, .035) * uImg;
  vec2 b2 = p - vec2(.815, .165) * uImg;
  float beat = pow(max(0., sin(uTime * 2.4)), 16.);
  col += vec3(1., .3, .15) * (exp(-dot(b1, b1) / 12.) * 2. + exp(-dot(b1, b1) / 300.) * .5) * beat;
  col += vec3(1., .3, .15) * (exp(-dot(b2, b2) / 10.) * 2. + exp(-dot(b2, b2) / 250.) * .5) * pow(max(0., sin(uTime * 2.4 + 2.)), 16.);
  // окно башни дышит
  vec2 w = (p - vec2(.27, .195) * uImg) / vec2(10., 26.);
  col += vec3(1., .55, .15) * exp(-dot(w, w)) * .25 * (.6 + .4 * sin(uTime * .9));
  // кольцо левой платформы: бегущий огонь
  vec2 e = (p - vec2(.093, .555) * uImg) / vec2(.052 * uImg.x, .014 * uImg.y);
  float onRing = exp(-pow((length(e) - 1.) * 9., 2.));
  float run = pow(.5 + .5 * cos(atan(e.y, e.x) - uTime * 1.6), 30.);
  col += vec3(1., .6, .2) * onRing * run * .9;
  // челноки к докам
  col = shuttle(col, screenUv, vec2(-.04, .93), vec2(.12, .7), vec2(.36, .47), 10., 0., .8, vec3(.6, .9, 1.));
  col = shuttle(col, screenUv, vec2(.58, -.04), vec2(.62, .2), vec2(.64, .42), 13., .35, .75, vec3(1., .8, .5));
  col = shuttle(col, screenUv, vec2(1.04, .56), vec2(.93, .52), vec2(.8, .47), 9.5, .7, .75, vec3(.6, .9, 1.));
  col = shuttle(col, screenUv, vec2(.47, .44), vec2(.4, .25), vec2(.2, -.05), 11., .55, .8, vec3(1., .7, .4));
  return col;
}
`;

/**
 * Живые детали сцен по id фона: GLSL с функциями `sceneWarp` (течение дальнего плана) и `sceneFx`
 * (детали поверх кадра). Фона нет в списке — он остаётся статичной картинкой.
 */
export const LIVE_SCENES: Readonly<Record<string, string>> = {
  [GalaxyBackdrop.SYSTEM]: GALAXY_SCENE,
  [StationBackdrop.FORGE]: FORGE_SCENE,
};
