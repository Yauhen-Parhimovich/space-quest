import type {
  ContractDecision,
  ContractMode,
  DriftFixture,
  DriftVariant,
  ProblemKind,
} from './drift.enums.ts';
import type { TicketDto, TicketField, TicketFields } from './ticket.schema.ts';

/** Нарушение контракта: путь, что ожидалось и что пришло. */
export type ContractProblem = {
  path: string;
  kind: ProblemKind;
  expected: string;
  received: string;
  /** Нарушение делает ответ невалидным; неизвестный ключ без строгого режима — нет. */
  fatal: boolean;
};

/** Итог проверки ответа по контракту — без исключений. */
export type ContractReport = {
  problems: readonly ContractProblem[];
  /** Валидные поля; значения остальных не используются. */
  fields: TicketFields;
  /** Весь ответ, если в нём нет фатальных нарушений; иначе `null`. */
  ticket: TicketDto | null;
};

/** Строка карточки; `value: null` — поле не прошло контракт и показано заглушкой. */
export type TicketRow = {
  field: TicketField;
  value: string | null;
};

/** Вход эксперимента: ответ API, реакция клиента и строгость к лишним ключам. */
export type ContractDriftInput = {
  variant: DriftVariant;
  mode: ContractMode;
  strict: boolean;
};

export type ContractDriftOutput = {
  variant: DriftVariant;
  /** Входящий JSON как есть. */
  payload: unknown;
  decision: ContractDecision;
  problems: readonly ContractProblem[];
  /** Пусто, если ответ заблокирован. */
  rows: readonly TicketRow[];
};

type DriftFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type ContractDriftTexts = {
  fields: Readonly<Record<keyof ContractDriftInput, DriftFieldTexts>>;
  variants: Readonly<Record<DriftVariant, string>>;
  modes: Readonly<Record<ContractMode, string>>;
  fixtures: Readonly<Record<DriftFixture, { label: string; description?: string }>>;
  issues: Readonly<Record<ProblemKind, string>>;
};
