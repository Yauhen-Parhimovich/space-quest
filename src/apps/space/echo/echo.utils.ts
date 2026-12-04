import { ECHO_FRAGMENTS, LISTEN_FRAGMENT, LISTEN_MIN_FRAGMENTS } from './echo.constants.ts';
import { EchoStage, ListenResult } from './echo.enums.ts';
import type { EchoFragment } from '../journal';
import type { FragmentCheck } from './echo.types.ts';

/** Найденные фрагменты в порядке сюжета. */
export function getFoundFragments(check: FragmentCheck): EchoFragment[] {
  return ECHO_FRAGMENTS.filter((fragment) => check(fragment));
}

/** Стадия сигнала по числу найденных фрагментов: пятый бывает только после четырёх. */
export function getEchoStage(found: number): EchoStage {
  if (found >= ECHO_FRAGMENTS.length) {
    return EchoStage.DECODED;
  }
  if (found >= LISTEN_MIN_FRAGMENTS) {
    return EchoStage.READY;
  }
  return found > 0 ? EchoStage.PARTIAL : EchoStage.NOISE;
}

/** Ответ на `listen`: расшифровка — только после четырёх фрагментов и один раз. */
export function getListenResult(check: FragmentCheck): ListenResult {
  if (check(LISTEN_FRAGMENT)) {
    return ListenResult.REPEAT;
  }
  return getFoundFragments(check).length >= LISTEN_MIN_FRAGMENTS
    ? ListenResult.DECODED
    : ListenResult.WEAK;
}
