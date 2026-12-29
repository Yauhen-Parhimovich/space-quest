import spaceWeight from './spaceWeight.generated.json' with { type: 'json' };

/** Первое знакомство со Space в минутах — длина утверждённого быстрого маршрута. */
export const SPACE_TOUR_MINUTES = 5;

/** Вес Space в мегабайтах из сборки: `npm run size:write`, сверяет `size:check`. */
export const SPACE_WEIGHT = spaceWeight;
