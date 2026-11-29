import type { HostKind, WidgetOutput } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type WidgetPreviewLabels = {
  /** Статус: подписок ровно столько, сколько живых виджетов / есть утечка. */
  clean: string;
  leak: string;
  expected: string;
  measured: string;
  leaked: string;
  hosts: Readonly<Record<HostKind, string>>;
  /** Доступное имя группы кнопок виджета. */
  widget: string;
  events: string;
  noEvents: string;
};

export type WidgetPreviewProps = {
  output: WidgetOutput;
  labels: WidgetPreviewLabels;
};
