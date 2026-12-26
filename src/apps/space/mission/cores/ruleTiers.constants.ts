/** Ядро G-02 «Ярусы правил» (доска 23:390): размеры в поле 300×400. */

/** Ось ядра по горизонтали. */
export const TIER_AXIS_X = 150;

/** Центр верхнего кольца и шаг колец по вертикали. */
export const TIER_TOP = 70;
export const TIER_STEP = 70;

/** Полуоси колец: эллипс — кольцо в перспективе. */
export const TIER_RX = 120;
export const TIER_RY = 24;

/** Пять шагов формы; второй — текущий, третий — условный. */
export const TIER_COUNT = 5;
export const TIER_CURRENT = 1;
export const TIER_CONDITIONAL = 2;

/** Полей на кольце. */
export const TIER_NODES = 5;

/** Угловая скорость верхнего кольца, рад/с; соседние кольца вращаются в другую сторону. */
export const TIER_SPEED = 0.12;

/** Скорость импульса по нити, долей длины в секунду. */
export const PULSE_SPEED = 0.35;

/** Выгиб нити наружу от оси, px. */
export const THREAD_BULGE = 28;

/**
 * Доменные правила: поле одного шага → поле другого (номер кольца, номер узла). Третья нить
 * идёт со второго шага на четвёртый мимо условного.
 */
export const TIER_RULES: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 3, 1, 2],
  [1, 1, 0, 4],
  [1, 0, 3, 0],
  [3, 2, 4, 1],
];
