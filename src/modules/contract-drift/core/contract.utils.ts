import * as v from 'valibot';

import {
  ContractDecision,
  ContractMode,
  ProblemKind,
  TICKET_FIELDS,
  TicketPartialSchema,
  TicketSchema,
  TicketStrictSchema,
} from '../model';
import type {
  ContractProblem,
  ContractReport,
  TicketField,
  TicketFields,
  TicketRow,
} from '../model';

type PayloadRecord = Readonly<Record<string, unknown>>;

function checkRecord(value: unknown): value is PayloadRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkTicketField(key: string): key is TicketField {
  return TICKET_FIELDS.some((field) => field === key);
}

function describeValue(value: unknown): string {
  return value === undefined ? 'undefined' : JSON.stringify(value);
}

/** Проверка одного поля его же схемой из контракта — чтобы знать, какие поля можно показать. */
function checkField(record: PayloadRecord, field: TicketField): ContractProblem | null {
  const result = v.safeParse(TicketSchema.entries[field], record[field]);
  if (result.success) {
    return null;
  }
  const [issue] = result.issues;
  return {
    path: field,
    kind: field in record ? ProblemKind.INVALID : ProblemKind.MISSING,
    expected: issue.expected ?? 'valid value',
    received: describeValue(record[field]),
    fatal: true,
  };
}

/** Валидные поля: невалидные убираются, остальное разбирается частичной схемой контракта. */
function pickValidFields(record: PayloadRecord, failed: ReadonlySet<string>): TicketFields {
  const valid = Object.fromEntries(Object.entries(record).filter(([key]) => !failed.has(key)));
  const parsed = v.safeParse(TicketPartialSchema, valid);
  return parsed.success ? parsed.output : {};
}

/**
 * Проверка ответа по контракту. Никогда не бросает исключений: возвращает все нарушения
 * с путями, валидные поля и весь объект, если фатальных нарушений нет. В строгом режиме
 * ключ вне контракта тоже фатален.
 */
export function checkContract(payload: unknown, strict: boolean): ContractReport {
  if (!checkRecord(payload)) {
    const problem: ContractProblem = {
      path: '$',
      kind: ProblemKind.INVALID,
      expected: 'Object',
      received: describeValue(payload),
      fatal: true,
    };
    return { problems: [problem], fields: {}, ticket: null };
  }
  const fieldProblems = TICKET_FIELDS.flatMap((field) => checkField(payload, field) ?? []);
  const unknownProblems: ContractProblem[] = Object.keys(payload)
    .filter((key) => !checkTicketField(key))
    .map((key) => ({
      path: key,
      kind: ProblemKind.UNKNOWN,
      expected: 'never',
      received: describeValue(payload[key]),
      fatal: strict,
    }));
  const parsed = v.safeParse(strict ? TicketStrictSchema : TicketSchema, payload);
  const failed = new Set(fieldProblems.map(({ path }) => path));
  return {
    problems: [...fieldProblems, ...unknownProblems],
    fields: pickValidFields(payload, failed),
    ticket: parsed.success ? parsed.output : null,
  };
}

/** Блокирующий режим не показывает невалидный ответ; диагностический показывает часть. */
export function getDecision(report: ContractReport, mode: ContractMode): ContractDecision {
  if (report.ticket !== null) {
    return ContractDecision.ACCEPTED;
  }
  return mode === ContractMode.BLOCKING ? ContractDecision.BLOCKED : ContractDecision.DEGRADED;
}

/** Строки карточки: валидные значения как есть, нарушения — `null` (заглушка в UI). */
export function buildRows(report: ContractReport, decision: ContractDecision): TicketRow[] {
  if (decision === ContractDecision.BLOCKED) {
    return [];
  }
  return TICKET_FIELDS.map((field) => {
    const value = report.fields[field];
    return { field, value: value === undefined ? null : String(value) };
  });
}
