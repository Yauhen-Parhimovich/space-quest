/** Прямоугольник на весь холст. */
export const NEBULA_VERTEX_SHADER = `attribute vec2 aPos;

void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/**
 * Туманность: шум по сетке, несколько октав (`fbm`) и искажение координат тем же шумом. Этот же
 * текст показывает вкладка «Код», поэтому комментариев внутри нет: он один на обе локали.
 * Граница цикла в WebGL 1 обязана быть константой — лишние октавы обрывает `break`.
 */
export const NEBULA_FRAGMENT_SHADER = `precision highp float;

uniform vec2 uView;
uniform float uPhase;
uniform float uScale;
uniform float uOctaves;
uniform vec3 uGas;
uniform vec3 uCore;

const int MAX_OCTAVES = 6;

float hash(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 f = fract(point);
  vec2 blend = f * f * (3.0 - 2.0 * f);
  float bottom = mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x);
  float top = mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x);
  return mix(bottom, top, blend.y);
}

float fbm(vec2 point) {
  float sum = 0.0;
  float total = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < MAX_OCTAVES; i++) {
    if (float(i) >= uOctaves) {
      break;
    }
    sum += amplitude * noise(point);
    total += amplitude;
    point = point * 2.03 + 17.0;
    amplitude *= 0.5;
  }
  return sum / total;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uView.y;
  vec2 point = uv * uScale;
  float drift = uPhase * 0.12;

  vec2 warp = vec2(
    fbm(point + drift),
    fbm(point + vec2(5.2, 1.3) - drift)
  );
  float density = fbm(point + 1.8 * warp + vec2(drift, 0.0));

  float gas = smoothstep(0.3, 0.75, density);
  float core = smoothstep(0.55, 0.85, density) * warp.x;
  vec3 color = vec3(0.012, 0.016, 0.035);
  color += uGas * gas * 0.75;
  color += uCore * core;

  vec2 star = floor(gl_FragCoord.xy / 2.0);
  color += step(0.9985, hash(star)) * (1.0 - gas) * 0.8;

  gl_FragColor = vec4(color, 1.0);
}`;
