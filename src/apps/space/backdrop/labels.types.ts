import type { PixelSize, ScreenPoint } from '@modules/space-assets';

/** Прямоугольник в пикселях области фона. */
export type LabelBox = { left: number; top: number; right: number; bottom: number };

/** Подпись метки на своём обычном месте. */
export type SceneLabel = {
  id: string;
  /** Точка кадра, к которой относится подпись. */
  point: ScreenPoint;
  box: LabelBox;
  /** Подпись сейчас не видна (мобильный: только у выбранной) — соседям не мешает. */
  isGhost: boolean;
  /** На подписи фокус с клавиатуры: прятать её нельзя, иначе фокус пропадёт. */
  isFocused: boolean;
};

export type LabelsInput = {
  labels: readonly SceneLabel[];
  /** Блоки HUD поверх сцены. */
  blocks: readonly LabelBox[];
  area: PixelSize;
};

/** Поправка к месту подписи: сдвиг в пикселях или скрыта. */
export type LabelPlacement = { x: number; y: number; hidden: boolean };

export type LabelPlacements = ReadonlyMap<string, LabelPlacement>;
