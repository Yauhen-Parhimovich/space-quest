/** Число для GLSL: всегда с точкой (`0.8`, `1.0`). */
export function toGlslFloat(value: number): string {
  return Number.isInteger(value) ? `${value}.0` : String(value);
}
