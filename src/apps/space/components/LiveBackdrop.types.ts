import type { LiveMode, LiveVector, PlaneLookup } from '@modules/live-backdrop';
import type { BackdropView, LiveEffect, LiveLayerUrls, PixelSize } from '@modules/space-assets';

export type LiveBackdropProps = {
  /** id фона: по нему берутся живые детали сцены. */
  backdrop: string;
  /** Живые детали с разметкой из записи фона. */
  effects: readonly LiveEffect[];
  /** `full` — планы со сдвигом и детали, `lite` — только детали (`off` сюда не приходит). */
  mode: LiveMode;
  /** Адрес картинки — та же, что у `<img>` под холстом. */
  src: string;
  /** Слои сцены; в Lite не передаются и не грузятся. */
  layers?: LiveLayerUrls;
  /** Размер исходника: детали считаются в его пикселях. */
  size: PixelSize;
  /** Кадр картинки на экране — как у `<img>`, холст ложится точно поверх. */
  view: BackdropView;
  area: PixelSize;
};

export type LiveBackdropEmits = {
  /** Картинки загружены, кадры пошли; `planes` — план точки кадра по маске (только в «Полном»). */
  ready: [planes: PlaneLookup | undefined];
  /** Смещение планов за кадр: пиксели экрана на единицу глубины относительно точки покоя. */
  shift: [offset: LiveVector];
  /** Нет WebGL, шейдер не собрался, слои не загрузились или контекст потерян — нужна статика. */
  failed: [];
};
