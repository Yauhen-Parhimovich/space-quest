import type * as v from 'valibot';

import type { ProgressEventSchema, ProgressStateSchema } from './progress.schema.ts';

export type ProgressEvent = v.InferOutput<typeof ProgressEventSchema>;

export type ProgressState = v.InferOutput<typeof ProgressStateSchema>;

/** Миграция данных версии N в форму версии N + 1; вход ещё не проверен схемой. */
type ProgressMigration = (data: Record<string, unknown>) => Record<string, unknown>;

/** Миграции по исходной версии: `{ 1: v1 → v2 }`. */
export type ProgressMigrations = Readonly<Record<number, ProgressMigration>>;

/** Подмножество `Storage`, которое нужно прогрессу; в тестах подменяется. */
export type ProgressStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
