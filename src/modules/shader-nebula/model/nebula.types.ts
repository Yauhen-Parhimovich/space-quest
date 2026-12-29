import type { NebulaFixture } from './nebula.enums.ts';

/** Настройки шейдера: масштаб и детализация шума, оттенок в градусах, скорость течения. */
export type NebulaInput = {
  scale: number;
  octaves: number;
  hue: number;
  speed: number;
};

export type NebulaField = keyof NebulaInput;

export type NebulaLimits = { min: number; max: number; step: number };

/** Цвет в линейных долях 0–1: красный, зелёный, синий. */
export type NebulaColor = readonly [number, number, number];

/** Значения, которые уходят в шейдер, и цена кадра. */
export type NebulaOutput = {
  scale: number;
  octaves: number;
  speed: number;
  /** Цвет плотного газа. */
  gas: NebulaColor;
  /** Цвет яркого ядра — соседний оттенок. */
  core: NebulaColor;
  /** Обращений к шуму на один пиксель. */
  noiseSamples: number;
};

/** Кадр: размер холста в пикселях устройства и накопленная фаза течения. */
export type NebulaFrame = {
  width: number;
  height: number;
  phase: number;
  output: NebulaOutput;
};

export type NebulaFieldTexts = { label: string; hint: string };

export type NebulaFixtureTexts = { label: string; description?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type NebulaTexts = {
  fields: Readonly<Record<NebulaField, NebulaFieldTexts>>;
  fixtures: Readonly<Record<NebulaFixture, NebulaFixtureTexts>>;
};
