import type { MapperCheck, MapperOutput } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type MapperPreviewLabels = {
  /** Статус: все проверки прошли / есть падения. */
  passed: string;
  failed: string;
  payload: string;
  form: string;
  dtoOut: string;
  /** Префикс ошибки маппинга перед путём. */
  error: string;
  /** Исходящего DTO нет: маппинг не удался. */
  noDto: string;
  checks: string;
  checkNames: Readonly<Record<MapperCheck, string>>;
  pass: string;
  fail: string;
  path: string;
  expected: string;
  received: string;
  changes: string;
  noChanges: string;
};

export type MapperPreviewProps = {
  output: MapperOutput;
  labels: MapperPreviewLabels;
};
