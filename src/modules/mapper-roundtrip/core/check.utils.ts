import { MapperCheck } from '../model';
import { diffValues } from './diff.utils.ts';
import type { CheckResult, MapperExpectation, MapperResult, OfferDto } from '../model';

function describeResult(result: MapperResult): string {
  return result.ok ? 'form' : `error at ${result.error.path}`;
}

/** Ожидание fixture: та же форма или ошибка по тому же пути. */
export function checkExpectation(
  result: MapperResult,
  expectation: MapperExpectation,
): CheckResult {
  if ('errorPath' in expectation) {
    const passed = !result.ok && result.error.path === expectation.errorPath;
    const diffs = passed
      ? []
      : [
          {
            path: '$',
            expected: `error at ${expectation.errorPath}`,
            received: describeResult(result),
          },
        ];
    return { id: MapperCheck.EXPECTATION, passed, diffs };
  }
  if (!result.ok) {
    const diffs = [{ path: '$', expected: 'form', received: describeResult(result) }];
    return { id: MapperCheck.EXPECTATION, passed: false, diffs };
  }
  const diffs = diffValues(expectation.form, result.value);
  return { id: MapperCheck.EXPECTATION, passed: diffs.length === 0, diffs };
}

function checkNormalized(path: string, normalized: readonly string[]): boolean {
  return normalized.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}.`) || path.startsWith(`${prefix}[`),
  );
}

/**
 * Обратимость: DTO → форма → DTO сохраняет данные. Расходиться могут только пути, которые
 * маппер нормализует; остальное — потеря данных.
 */
export function checkRoundTrip(
  payload: OfferDto,
  dtoOut: OfferDto,
  normalized: readonly string[],
): CheckResult {
  const diffs = diffValues(payload, dtoOut).filter(
    ({ path }) => !checkNormalized(path, normalized),
  );
  return { id: MapperCheck.ROUND_TRIP, passed: diffs.length === 0, diffs };
}
