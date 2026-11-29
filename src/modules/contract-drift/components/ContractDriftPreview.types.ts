import type { ContractDecision, ContractDriftOutput, ProblemKind, TicketField } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type ContractDriftPreviewLabels = {
  decisions: Readonly<Record<ContractDecision, string>>;
  payload: string;
  report: string;
  noProblems: string;
  path: string;
  kind: string;
  expected: string;
  received: string;
  kinds: Readonly<Record<ProblemKind, string>>;
  /** Метка нарушения, из-за которого ответ невалиден. */
  fatal: string;
  card: string;
  fields: Readonly<Record<TicketField, string>>;
  /** Заглушка поля, не прошедшего контракт. */
  fallback: string;
  /** Ответ заблокирован — карточка не строится. */
  blocked: string;
};

export type ContractDriftPreviewProps = {
  output: ContractDriftOutput;
  labels: ContractDriftPreviewLabels;
};
