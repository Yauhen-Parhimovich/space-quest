import { describe, expect, it } from 'vitest';

import { EchoFragment } from '../journal';
import { EchoStage, ListenResult } from './echo.enums.ts';
import { getEchoStage, getFoundFragments, getListenResult } from './echo.utils.ts';

function checkAmong(found: EchoFragment[]) {
  return (fragment: EchoFragment) => found.includes(fragment);
}

const firstFour = [
  EchoFragment.FIRST,
  EchoFragment.SECOND,
  EchoFragment.THIRD,
  EchoFragment.FOURTH,
];

describe('getFoundFragments', () => {
  it('возвращает найденные в порядке сюжета', () => {
    const found = getFoundFragments(checkAmong([EchoFragment.THIRD, EchoFragment.FIRST]));
    expect(found).toEqual([EchoFragment.FIRST, EchoFragment.THIRD]);
  });
});

describe('getEchoStage', () => {
  it.each([
    [0, EchoStage.NOISE],
    [1, EchoStage.PARTIAL],
    [3, EchoStage.PARTIAL],
    [4, EchoStage.READY],
    [5, EchoStage.DECODED],
  ])('%i фрагментов — %s', (found, stage) => {
    expect(getEchoStage(found)).toBe(stage);
  });
});

describe('getListenResult', () => {
  it('до четырёх фрагментов сигнал слишком слаб', () => {
    expect(getListenResult(checkAmong(firstFour.slice(0, 3)))).toBe(ListenResult.WEAK);
  });

  it('после четырёх расшифровывает сигнал', () => {
    expect(getListenResult(checkAmong(firstFour))).toBe(ListenResult.DECODED);
  });

  it('повторный listen не выдаёт фрагмент снова', () => {
    const all = [...firstFour, EchoFragment.FIFTH];
    expect(getListenResult(checkAmong(all))).toBe(ListenResult.REPEAT);
  });
});
