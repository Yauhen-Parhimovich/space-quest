import type { RouteStep } from '../onboarding';

export type IntroCardProps = {
  /** Точки быстрого маршрута по порядку. */
  steps: RouteStep[];
};

export type IntroCardEmits = { start: []; close: [] };
