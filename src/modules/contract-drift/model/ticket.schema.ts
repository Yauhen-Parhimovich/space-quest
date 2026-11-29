import * as v from 'valibot';

import { TicketStatus } from './drift.enums.ts';

/**
 * Контракт синтетической заявки — единственный источник правды: из него выводится тип
 * (`InferOutput`) и по нему проверяется каждый ответ. Ключи вне контракта отбрасываются.
 */
export const TicketSchema = v.object({
  id: v.pipe(v.string(), v.nonEmpty()),
  title: v.pipe(v.string(), v.nonEmpty()),
  status: v.enum(TicketStatus),
  priority: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(3)),
  createdAt: v.pipe(v.string(), v.isoTimestamp()),
});
export type TicketDto = v.InferOutput<typeof TicketSchema>;

/** Тот же контракт, но ключ вне контракта — ошибка. */
export const TicketStrictSchema = v.strictObject(TicketSchema.entries);

/** Любое подмножество полей контракта — то, что можно показать из частично валидного ответа. */
export const TicketPartialSchema = v.partial(TicketSchema);
export type TicketFields = v.InferOutput<typeof TicketPartialSchema>;

export type TicketField = keyof TicketDto;
