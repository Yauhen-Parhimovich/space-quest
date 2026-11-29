/**
 * Закрытые наборы значений Contract Drift в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`). Каждый enum — и значение (`ContractMode.BLOCKING`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Статус синтетической заявки, который знает клиент. */
export const TicketStatus = { OPEN: 'open', CLOSED: 'closed' } as const;
export type TicketStatus = ValueOf<typeof TicketStatus>;

/** Входящий payload: валидный и пять видов расхождения с контрактом. */
export const DriftVariant = {
  VALID: 'valid',
  MISSING_FIELD: 'missing-field',
  WRONG_TYPE: 'wrong-type',
  ENUM_DRIFT: 'enum-drift',
  RENAMED_FIELD: 'renamed-field',
  EXTRA_FIELD: 'extra-field',
} as const;
export type DriftVariant = ValueOf<typeof DriftVariant>;

/**
 * Реакция клиента на нарушение контракта: `blocking` не показывает ничего из невалидного
 * ответа, `diagnostic` показывает валидные поля, а нарушения отправляет в отчёт.
 */
export const ContractMode = { BLOCKING: 'blocking', DIAGNOSTIC: 'diagnostic' } as const;
export type ContractMode = ValueOf<typeof ContractMode>;

/** Вид нарушения: поля нет, значение не проходит схему, ключ не описан контрактом. */
export const ProblemKind = { MISSING: 'missing', INVALID: 'invalid', UNKNOWN: 'unknown' } as const;
export type ProblemKind = ValueOf<typeof ProblemKind>;

/** Итог проверки: принят целиком, показан частично или заблокирован. */
export const ContractDecision = {
  ACCEPTED: 'accepted',
  DEGRADED: 'degraded',
  BLOCKED: 'blocked',
} as const;
export type ContractDecision = ValueOf<typeof ContractDecision>;

/** Синтетические fixtures эксперимента. */
export const DriftFixture = {
  VALID: 'valid',
  BLOCKED: 'blocked',
  DIAGNOSTIC: 'diagnostic',
  RENAMED: 'renamed',
  STRICT: 'strict',
} as const;
export type DriftFixture = ValueOf<typeof DriftFixture>;
