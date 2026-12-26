import type { LiveMode } from '@modules/live-backdrop';
import type { BackdropView, LiveEffect, PixelSize } from '@modules/space-assets';

export type LiveBackdropProps = {
  /** id фона: по нему берутся живые детали сцены. */
  backdrop: string;
  /** Живые детали с разметкой из записи фона. */
  effects: readonly LiveEffect[];
  /** `full` — детали по маске планов и пыль, `lite` — детали без маски (`off` сюда не приходит). */
  mode: LiveMode;
  /** Адрес картинки — та же, что у `<img>` под холстом. */
  src: string;
  /** Адрес маски планов; в Lite не передаётся и не грузится. */
  mask?: string;
  /** Размер исходника: детали считаются в его пикселях. */
  size: PixelSize;
  /** Кадр картинки на экране — как у `<img>`, холст ложится точно поверх. */
  view: BackdropView;
  area: PixelSize;
};

export type LiveBackdropEmits = {
  /** Нет WebGL, шейдер не собрался, картинки не загрузились или контекст потерян — нужна статика. */
  failed: [];
};
