import * as v from 'valibot';

import {
  AdapterStage,
  AllocationV1Schema,
  AllocationV2Schema,
  ApiContract,
  QuotaPeriod,
} from '../model';
import type {
  AdapterRequest,
  AdapterResult,
  Allocation,
  AllocationLimit,
  AllocationV1Dto,
  AllocationV2Dto,
  PayloadProblem,
} from '../model';

const millisecondsPerSecond = 1000;

function toParseFailure(issues: ReadonlyArray<v.BaseIssue<unknown>>): AdapterResult {
  const problems: PayloadProblem[] = issues.map((issue) => ({
    path: v.getDotPath(issue) ?? '$',
    expected: issue.expected ?? 'valid value',
    received: issue.received,
  }));
  return { ok: false, failure: { stage: AdapterStage.PARSE, problems } };
}

/** Дата `YYYY-MM-DD` в UTC из момента времени в миллисекундах. */
function toUtcDate(milliseconds: number): string {
  return new Date(milliseconds).toISOString().slice(0, 10);
}

function getMidnightUtc(date: string): number {
  return Date.parse(`${date}T00:00:00Z`);
}

/** Нормализация лимитов: дубликаты суммируются, нулевые убираются, порядок — по категории. */
export function normalizeLimits(limits: readonly AllocationLimit[]): AllocationLimit[] {
  const totals = new Map<string, number>();
  for (const { category, quantity } of limits) {
    totals.set(category, (totals.get(category) ?? 0) + quantity);
  }
  return [...totals]
    .filter(([, quantity]) => quantity > 0)
    .map(([category, quantity]) => ({ category, quantity }))
    .toSorted((left, right) => left.category.localeCompare(right.category));
}

function fromV1(dto: AllocationV1Dto): Allocation {
  return {
    id: dto.id,
    title: dto.name,
    validFrom: toUtcDate(dto.valid_from * millisecondsPerSecond),
    limits: normalizeLimits(
      dto.units.map(({ code, total }) => ({ category: code, quantity: total })),
    ),
  };
}

function fromV2(dto: AllocationV2Dto): AdapterResult {
  // Форма данных валидна, но смысл количества другой: без длительности периода суточную
  // квоту не перевести в общую — это решение предметной модели, а не маппера.
  if (dto.period !== QuotaPeriod.TOTAL) {
    return {
      ok: false,
      failure: {
        stage: AdapterStage.SEMANTICS,
        problems: [{ path: 'period', expected: QuotaPeriod.TOTAL, received: dto.period }],
      },
    };
  }
  const limits = Object.entries(dto.groups).map(([category, { quantity }]) => ({
    category,
    quantity,
  }));
  return {
    ok: true,
    allocation: {
      id: dto.reference,
      title: dto.title,
      validFrom: toUtcDate(Date.parse(dto.validFrom)),
      limits: normalizeLimits(limits),
    },
  };
}

/** Разбор и адаптация входящего payload указанного контракта к доменной модели. */
export function adaptPayload(contract: ApiContract, payload: unknown): AdapterResult {
  if (contract === ApiContract.V1) {
    const parsed = v.safeParse(AllocationV1Schema, payload);
    return parsed.success
      ? { ok: true, allocation: fromV1(parsed.output) }
      : toParseFailure(parsed.issues);
  }
  const parsed = v.safeParse(AllocationV2Schema, payload);
  return parsed.success ? fromV2(parsed.output) : toParseFailure(parsed.issues);
}

/** Исходящий маппер: доменная модель → тело запроса выбранного контракта. */
export function toRequest(contract: ApiContract, allocation: Allocation): AdapterRequest {
  const { id, title, validFrom, limits } = allocation;
  if (contract === ApiContract.V1) {
    return {
      contract,
      body: {
        id,
        name: title,
        valid_from: getMidnightUtc(validFrom) / millisecondsPerSecond,
        units: limits.map(({ category, quantity }) => ({ code: category, total: quantity })),
      },
    };
  }
  return {
    contract,
    body: {
      reference: id,
      title,
      validFrom: `${validFrom}T00:00:00Z`,
      period: QuotaPeriod.TOTAL,
      groups: Object.fromEntries(limits.map(({ category, quantity }) => [category, { quantity }])),
    },
  };
}

/** Новый лимит категории; 0 удаляет его. Результат снова нормализован. */
export function setLimit(allocation: Allocation, category: string, quantity: number): Allocation {
  const others = allocation.limits.filter((limit) => limit.category !== category);
  return { ...allocation, limits: normalizeLimits([...others, { category, quantity }]) };
}
