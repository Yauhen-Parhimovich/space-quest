import type { LiveEffect } from '@modules/space-assets';

import type { LiveVector } from '../model';

/**
 * Картинки сцены: `room` — сама картинка; слои — только в «Полном» (без них сцена рисуется без
 * параллакса: маска-заглушка «всё на дальнем плане в точке покоя»).
 */
export type LiveImages = {
  room: TexImageSource;
  layers?: { mask: TexImageSource; plateMid: TexImageSource; plateFar: TexImageSource };
};

/**
 * Кадр: размер холста и положение картинки на нём в пикселях холста (как у `<img>` под ним),
 * размер исходника (детали считаются в его пикселях), смещение планов в долях кадра, время в
 * секундах и пыль переднего плана.
 */
export type LiveFrame = {
  width: number;
  height: number;
  originX: number;
  originY: number;
  scale: number;
  imageWidth: number;
  imageHeight: number;
  offset: LiveVector;
  time: number;
  dust: boolean;
};

export type LiveRenderer = {
  /** Текстуры сцены: до них кадры не рисуются. */
  setImages(images: LiveImages): void;
  draw(frame: LiveFrame): void;
  /** Освобождает текстуры и сам контекст: контексты WebGL у страницы наперечёт. */
  dispose(): void;
};

/** Движок живого фона из ленивого чанка: сборка шейдера сцены и рисовальщик. */
export type LiveEngine = {
  /** Фрагментный шейдер сцены по id фона; нет живой сцены — `undefined`. */
  buildFragmentShader(backdrop: string): string | undefined;
  /** Рисовальщик: шейдер сцены и её детали с разметкой (`SpaceBackdrop.effects`). */
  createLiveRenderer(
    canvas: HTMLCanvasElement,
    fragmentSource: string,
    effects: readonly LiveEffect[],
  ): LiveRenderer | undefined;
};
