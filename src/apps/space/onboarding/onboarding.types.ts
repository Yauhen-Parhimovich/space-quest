import type { ProgressEventType } from '../progress';

/** Точка быстрого маршрута — событие прогресса, которое её засчитывает. */
export type RoutePoint = {
  type:
    | typeof ProgressEventType.CASE_INSPECTED
    | typeof ProgressEventType.LAB_EXPERIMENT
    | typeof ProgressEventType.SECTOR_VISIT;
  id: string;
};

/** Точка маршрута с текстами из контента: где она на карте и какой экран её засчитывает. */
export type RouteStep = RoutePoint & {
  sectorId: string;
  sectorName: string;
  title: string;
  text: string;
  /** Моноширинная подпись места: «FORGE · G-01». */
  code: string;
  path: string;
};

export type RouteStepView = RouteStep & {
  number: number;
  done: boolean;
  /** Первая непройденная точка. */
  current: boolean;
};

/** Трекер маршрута; `current` нет, когда пройдены все точки. */
export type RouteTrackerView = {
  steps: RouteStepView[];
  current: RouteStepView | undefined;
  /** «1 из 3». */
  count: string;
  /** Доля полосы прогресса, 0–1. */
  fill: number;
};

/** Тексты знакомства (RU/EN): карточка первого визита, маршрут, подсказка первого действия. */
export type OnboardingTexts = {
  eyebrow: string;
  title: string;
  lead: string;
  routeTitle: string;
  /** Слова вокруг числа минут: «около 5 минут». */
  duration: { before: string; after: string };
  start: string;
  explore: string;
  note: string;
  close: string;
  /** Названия точек: слова вокруг названия миссии, слово перед песочницей, точка связи целиком. */
  steps: {
    mission: { before: string; after: string };
    lab: string;
    relay: { title: string; text: string };
  };
  /** Отметка следующей точки: «Дальше · 1/3». */
  next: string;
  /** «1 из 3». */
  of: string;
  /** Состояние пройденной точки для скринридера. */
  stepDone: string;
  finish: string;
  completed: string;
  completedClose: string;
  hint: string;
  hintClose: string;
  /** Кнопка журнала, которая возвращает карточку. */
  again: string;
};
