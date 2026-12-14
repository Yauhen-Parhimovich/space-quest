import { LiveEffectKind } from '@modules/space-assets';

import { LIVE_EFFECT_LIMIT, LIVE_EFFECT_VECTORS, REST_DEPTH } from '../model';
import { toGlslFloat } from './glsl.utils.ts';

/** Код вида детали в шейдере: целая часть `c.w`; 0 — пустой слот. */
export const LIVE_EFFECT_CODES: Readonly<Record<LiveEffectKind, number>> = {
  [LiveEffectKind.SHUTTLE]: 1,
  [LiveEffectKind.BEACON]: 2,
  [LiveEffectKind.GLOW]: 3,
  [LiveEffectKind.RING]: 4,
  [LiveEffectKind.SPARKS]: 5,
  [LiveEffectKind.ROTOR]: 6,
  [LiveEffectKind.LASER]: 7,
  [LiveEffectKind.SCREEN]: 8,
  [LiveEffectKind.BEAM]: 9,
  [LiveEffectKind.FLICKER]: 10,
};

function getCode(kind: LiveEffectKind): string {
  return toGlslFloat(LIVE_EFFECT_CODES[kind]);
}

/**
 * Живые детали с разметкой (9.R16b): массив `uFx`, по 3 vec4 на деталь — `a`, `b` и `c`
 * (`c.rgb` — цвет, `c.w` — код вида + глубина плана; `b.zw` — период и фаза). Деталь едет со своим
 * планом: точка кадра `P` видна на экране в `P + off × (глубина − покой)`, как и сами планы.
 */
export const LIVE_EFFECTS_SHADER = `
const int FX_LIMIT = ${LIVE_EFFECT_LIMIT};
const float FX_REST = ${toGlslFloat(REST_DEPTH)};
uniform vec4 uFx[${LIVE_EFFECT_LIMIT * LIVE_EFFECT_VECTORS}];
uniform float uFxCount;

float fxCycle(vec4 b) { return uTime / b.z + b.w; }

// челнок по кривой Безье: огонь двигателя и след (a.xy — откуда, a.zw — через, b.xy — куда)
vec3 fxShuttle(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  float t = fract(fxCycle(b));
  vec2 pos = mix(mix(a.xy, a.zw, t), mix(a.zw, b.xy, t), t);
  vec2 dir = normalize(((a.zw - a.xy) * (1. - t) + (b.xy - a.zw) * t) * uImg);
  vec2 dp = (q - pos) * uImg;
  float fade = sin(PI * t);
  float head = exp(-dot(dp, dp) / 3.);
  float s = dot(dp, -dir);
  float perp = length(dp + dir * s);
  float trail = step(0., s) * step(s, 70.) * exp(-perp * perp / 1.6) * (1. - s / 70.);
  return col + tint * fade * (head * 1.8 + trail * .55);
}

// маяк: короткий импульс раз за период, ядро радиуса a.z и ореол впятеро шире
vec3 fxBeacon(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 d = (q - a.xy) * uImg;
  float r2 = a.z * a.z;
  float beat = pow(max(0., sin(2. * PI * fxCycle(b))), 16.);
  return col + tint * (exp(-dot(d, d) / r2) * 2. + exp(-dot(d, d) / (25. * r2)) * .5) * beat;
}

// свечение: эллипс с полуосями a.zw дышит, сила b.x
vec3 fxGlow(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 w = (q - a.xy) * uImg / a.zw;
  return col + tint * exp(-dot(w, w)) * b.x * (.6 + .4 * sin(2. * PI * fxCycle(b)));
}

// кольцо: огонь обегает эллипс с полуосями a.zw за период, сила b.x
vec3 fxRing(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 e = (q - a.xy) * uImg / a.zw;
  float onRing = exp(-pow((length(e) - 1.) * 9., 2.));
  float run = pow(.5 + .5 * cos(atan(e.y, e.x) - 2. * PI * fxCycle(b)), 30.);
  return col + tint * onRing * run * b.x;
}

// искры: вспышки в прямоугольнике a (x0, y0, x1, y1), сетка b.x пикселей, доля ячеек b.y
vec3 fxSparks(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  float inArea = step(a.x, q.x) * step(q.x, a.z) * step(a.y, q.y) * step(q.y, a.w);
  vec2 p = q * uImg;
  vec2 cell = floor(p / b.x);
  float fire = step(1. - b.y, hash(cell + floor(fxCycle(b))));
  vec2 sp = (fract(p / b.x) - vec2(hash(cell + 1.), hash(cell + 4.))) * b.x;
  return col + tint * inArea * fire * (exp(-dot(sp, sp) / 3.) * 2. + exp(-dot(sp, sp) / 60.) * .5);
}

// голо-эмблема: в эллипсе с полуосями a.zw по кольцам вращаются дуги (оборот за период), сила b.x;
// нарисованные линии эмблемы под дугой вспыхивают сильнее тёмного фона
vec3 fxRotor(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 e = (q - a.xy) * uImg / a.zw;
  float r = length(e);
  float ang = atan(e.y, e.x) - 2. * PI * fxCycle(b);
  float disc = smoothstep(1.08, .9, r);
  float arcs = pow(.5 + .5 * cos(ang * 2.), 10.) + pow(.5 + .5 * cos(ang * 3. + r * 5.), 18.) * .7;
  float lines = smoothstep(.25, .6, lum(col));
  return col + (tint * .45 + col * lines) * disc * arcs * b.x;
}

// мягкий прямоугольник r (x0, y0, x1, y1) в пикселях исходника
float fxBox(vec2 p, vec4 r, float soft) {
  return smoothstep(r.x - soft, r.x + soft, p.x) * smoothstep(r.z + soft, r.z - soft, p.x)
       * smoothstep(r.y - soft, r.y + soft, p.y) * smoothstep(r.w + soft, r.w - soft, p.y);
}

// лазер: отрезок a.xy → a.zw пульсирует, блик пробегает его за период, сила b.x
vec3 fxLaser(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 p = q * uImg;
  vec2 s = a.xy * uImg;
  vec2 ba = a.zw * uImg - s;
  float t = clamp(dot(p - s, ba) / dot(ba, ba), 0., 1.);
  float d = length(p - s - ba * t);
  float line = exp(-d * d / 3.) + exp(-d * d / 70.) * .3;
  float pulse = .5 + .5 * sin(uTime * 2.1 + b.w * 2. * PI);
  float glint = exp(-pow((t - fract(fxCycle(b))) * length(ba) / 55., 2.));
  return col + tint * line * (.25 * pulse + 1.3 * glint) * b.x;
}

// экран в прямоугольнике a: мерцание и редкие провалы, строки, полоса обновления за период (сила b.x)
vec3 fxScreen(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 p = q * uImg;
  vec4 r = a * uImg.xyxy;
  float id = b.w * 17.;
  float flick = .07 * sin(uTime * 23. + id * 7.) - .25 * step(.94, hash(vec2(floor(uTime * 9.), id)));
  float band = exp(-pow((fract((p.y - r.y) / (r.w - r.y) - fxCycle(b)) - .5) * 9., 2.));
  float scan = .05 * sin(p.y * 2.2 - uTime * 30.);
  return col * (1. + fxBox(p, r, 2.) * (flick + scan + band * b.x));
}

// луч или колонна в прямоугольнике a: мерцание поднимается за период, края по высоте мягкие (сила b.x)
vec3 fxBeam(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 p = q * uImg;
  vec4 r = a * uImg.xyxy;
  float h = r.w - r.y;
  float across = exp(-pow((p.x - (r.x + r.z) * .5) / ((r.z - r.x) * .5), 2.));
  float along = smoothstep(r.y, r.y + h * .25, p.y) * smoothstep(r.w, r.w - h * .25, p.y);
  return col + tint * across * along * noise(vec2(p.x * .09, p.y * .025 + fxCycle(b))) * b.x;
}

// лампа в прямоугольнике a: раз в период с вероятностью b.y темнеет на долю b.x
vec3 fxFlicker(vec3 col, vec2 q, vec4 a, vec4 b, vec3 tint) {
  vec2 p = q * uImg;
  float off = step(1. - b.y, hash(vec2(floor(fxCycle(b)), b.w * 13. + 9.)));
  return col * (1. - fxBox(p, a * uImg.xyxy, 3.) * b.x * off);
}

vec3 liveEffects(vec3 col, vec2 uv) {
  for (int i = 0; i < FX_LIMIT; i++) {
    if (float(i) >= uFxCount) break;
    vec4 a = uFx[i * 3];
    vec4 b = uFx[i * 3 + 1];
    vec4 c = uFx[i * 3 + 2];
    float kind = floor(c.w);
    vec2 q = uv - gOff * (c.w - kind - FX_REST);
    if (kind == ${getCode(LiveEffectKind.SHUTTLE)}) col = fxShuttle(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.BEACON)}) col = fxBeacon(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.GLOW)}) col = fxGlow(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.RING)}) col = fxRing(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.SPARKS)}) col = fxSparks(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.ROTOR)}) col = fxRotor(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.LASER)}) col = fxLaser(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.SCREEN)}) col = fxScreen(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.BEAM)}) col = fxBeam(col, q, a, b, c.rgb);
    else if (kind == ${getCode(LiveEffectKind.FLICKER)}) col = fxFlicker(col, q, a, b, c.rgb);
  }
  return col;
}
`;
