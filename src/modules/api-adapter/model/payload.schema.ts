import * as v from 'valibot';

import { QuotaPeriod } from './adapter.enums.ts';

const IdSchema = v.pipe(v.string(), v.nonEmpty());
const QuantitySchema = v.pipe(v.number(), v.integer(), v.minValue(0));

/** DTO контракта v1: плоский массив единиц и дата начала в секундах Unix. */
export const AllocationV1Schema = v.object({
  id: IdSchema,
  name: v.string(),
  valid_from: v.pipe(v.number(), v.integer(), v.minValue(0)),
  units: v.array(v.object({ code: IdSchema, total: QuantitySchema })),
});
export type AllocationV1Dto = v.InferOutput<typeof AllocationV1Schema>;

/** DTO контракта v2: группы по категориям и дата начала строкой ISO в UTC. */
export const AllocationV2Schema = v.object({
  reference: IdSchema,
  title: v.string(),
  validFrom: v.pipe(v.string(), v.isoTimestamp()),
  /** Поле появилось позже; без него количество относится ко всему периоду. */
  period: v.optional(v.enum(QuotaPeriod), QuotaPeriod.TOTAL),
  groups: v.record(IdSchema, v.object({ quantity: QuantitySchema })),
});
export type AllocationV2Dto = v.InferOutput<typeof AllocationV2Schema>;
