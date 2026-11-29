/** Тег custom element; префикс `dq-` настроен как custom element в Vue-компиляторе. */
export const RATING_TAG = 'dq-rating';

/** Событие выбора оценки; всплывает и пересекает границу Shadow DOM. */
export const RATING_EVENT = 'dq-rate';

export const RATING_MAX = 5;

/** Границы числа циклов mount/unmount в эксперименте. */
export const WIDGET_CYCLES = { MIN: 0, MAX: 5 } as const;

/** Живых виджетов на странице: по одному в каждом хосте. */
export const LIVE_WIDGETS = 2;
