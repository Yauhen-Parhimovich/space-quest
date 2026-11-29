import type { PlanFormOutput, PlanFormTexts, StepState } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type PlanFormPreviewLabels = {
  /** Доступное имя списка шагов. */
  progress: string;
  record: string;
  id: string;
  /** Значение id для записи, которая ещё не создана. */
  newRecord: string;
  usage: string;
  states: Readonly<Record<StepState, string>>;
  ready: string;
  blocked: string;
  pending: string;
};

export type PlanFormPreviewProps = {
  output: PlanFormOutput;
  texts: PlanFormTexts;
  labels: PlanFormPreviewLabels;
};
