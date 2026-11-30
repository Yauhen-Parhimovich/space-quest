import * as v from 'valibot';

import { ProgressEventType } from './progress.enums.ts';

export const ProgressEventSchema = v.object({
  type: v.enum(ProgressEventType),
  /** Смысловой ID объекта события: сектор, кейс, эксперимент, секрет. */
  id: v.pipe(v.string(), v.nonEmpty()),
  /** Момент первого срабатывания (ISO). */
  at: v.pipe(v.string(), v.isoTimestamp()),
});

/** Сохранённое состояние текущей версии схемы. */
export const ProgressStateSchema = v.object({
  schemaVersion: v.pipe(v.number(), v.integer(), v.minValue(1)),
  events: v.array(ProgressEventSchema),
});

/** Минимум, который нужен, чтобы понять версию сохранённых данных до миграций. */
export const VersionedDataSchema = v.looseObject({
  schemaVersion: v.pipe(v.number(), v.integer(), v.minValue(1)),
});
