import { FBM_CALLS } from '../model';
import type { NebulaColor, NebulaInput, NebulaOutput } from '../model';

/** Сдвиг оттенка ядра относительно газа, градусы. */
const coreHueShift = 40;

/** HSL → RGB: оттенок в градусах (любой, по кругу), насыщенность и светлота — доли 0–1. */
export function toRgb(hue: number, saturation: number, lightness: number): NebulaColor {
  const amplitude = saturation * Math.min(lightness, 1 - lightness);
  function getChannel(offset: number): number {
    const sector = (((offset + hue / 30) % 12) + 12) % 12;
    return lightness - amplitude * Math.max(-1, Math.min(sector - 3, 9 - sector, 1));
  }
  return [getChannel(0), getChannel(8), getChannel(4)];
}

/** Настройки посетителя → значения для шейдера и число обращений к шуму на пиксель. */
export function buildNebulaOutput({ scale, octaves, hue, speed }: NebulaInput): NebulaOutput {
  return {
    scale,
    octaves,
    speed,
    gas: toRgb(hue, 0.7, 0.45),
    core: toRgb(hue + coreHueShift, 0.9, 0.75),
    noiseSamples: FBM_CALLS * octaves,
  };
}
