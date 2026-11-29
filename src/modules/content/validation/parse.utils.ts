import * as v from 'valibot';

import { ContentValidationError } from './contentValidationError.ts';
import type { ContentIssue } from './validation.types.ts';

function toIssue(issue: v.BaseIssue<unknown>): ContentIssue {
  return { path: v.getDotPath(issue) ?? '', message: issue.message };
}

/**
 * Валидирует `input` по контентной схеме и возвращает типизированный (branded) результат.
 * @throws {ContentValidationError} со списком всех ошибок, а не только первой.
 */
export function parseContent<T extends v.GenericSchema>(
  schema: T,
  input: unknown,
  source = 'content',
): v.InferOutput<T> {
  const result = v.safeParse(schema, input);
  if (result.success) {
    return result.output;
  }
  throw new ContentValidationError(source, result.issues.map(toIssue));
}
