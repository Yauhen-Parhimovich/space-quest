/** Глубина ближнего плана (станции, планеты карты): сдвигается жёстко, целиком. */
export const NEAR_DEPTH = 0.8;

/** Глубина среднего плана (планета FORGE). */
export const MID_DEPTH = 0.42;

/** Точка покоя: план с этой глубиной не сдвигается, ближе — навстречу, дальше — от сдвига. */
export const REST_DEPTH = 0.3;

/** Увеличение кадра в «Полном»: запас по краям, чтобы при сдвиге не заглянуть за картинку. */
export const FRAME_MARGIN = 1.08;

/** Сила параллакса в долях кадра на единицу сдвига (прототип: 0.5 × 0.07). */
export const LIVE_STRENGTH = 0.035;

/** Сглаживание движения за мышью и гироскопом — доля пути к цели за кадр. */
export const SHIFT_SMOOTHING = 0.06;

/** Вертикальный сдвиг за указателем слабее горизонтального: экран шире, чем выше. */
export const POINTER_VERTICAL_FACTOR = 0.6;

/** Наклон устройства (градусы) до полного сдвига; `beta` в покое — телефон в руке под 45°. */
export const ORIENTATION_RANGE_DEG = 25;
export const ORIENTATION_REST_BETA_DEG = 45;

/** Предел плотности пикселей холста: «Полный» — 1.5, Lite — 1. */
export const MAX_PIXEL_RATIO = 1.5;
export const LITE_PIXEL_RATIO = 1;

/** Предел живых деталей с разметкой на сцену: массив uniform шейдера, по 3 vec4 на деталь. */
export const LIVE_EFFECT_LIMIT = 16;

/** Число vec4 на одну деталь в массиве uniform `uFx`. */
export const LIVE_EFFECT_VECTORS = 3;
