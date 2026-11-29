import type { HostKind, WidgetFixture } from './widget.enums.ts';

/** Деталь события `dq-rate`: новая и прежняя оценка. */
export type RatingChangeDetail = { value: number; previous: number };

export type RatingChangeEvent = CustomEvent<RatingChangeDetail>;

/**
 * Учёт глобальных подписок виджетов: каждая подписка возвращает функцию отписки, `count` — сколько
 * подписок живо, `dispose` снимает все (как уход со страницы).
 */
export type ListenerScope = {
  listen: (target: EventTarget, type: string, handler: EventListener) => () => void;
  count: () => number;
  dispose: () => void;
};

/** Публичный API элемента `dq-rating` для хостов. */
export type RatingElement = HTMLElement & {
  value: number;
  max: number;
  label: string;
  /** Не снимать подписку при отключении — намеренная утечка для демонстрации. */
  leaky: boolean;
  scope: ListenerScope | null;
};

export type RatingHostOptions = {
  value: number;
  label: string;
  leaky: boolean;
  scope: ListenerScope;
  onRate: (detail: RatingChangeDetail) => void;
};

/** Смонтированный vanilla-хост. */
export type MountedHost = {
  element: RatingElement;
  unmount: () => void;
};

/** Вход эксперимента: какой хост циклически монтирует виджет, сколько раз и с очисткой ли. */
export type WidgetInput = {
  host: HostKind;
  value: number;
  cycles: number;
  cleanup: boolean;
};

export type WidgetOutput = WidgetInput & {
  /** Сколько подписок должно остаться: живые виджеты плюс утёкшие. */
  expectedListeners: number;
  leaked: number;
};

type WidgetFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type WidgetTexts = {
  fields: Readonly<Record<keyof WidgetInput, WidgetFieldTexts>>;
  hosts: Readonly<Record<HostKind, string>>;
  fixtures: Readonly<Record<WidgetFixture, { label: string; description?: string }>>;
  issues: { leak: string };
};
