import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CHALLENGE_SEED_KEY, CHALLENGE_SEED_LIMIT } from './challenge.constants.ts';
import { getChallengeSeed } from './challengeSeed.utils.ts';

function failAccess(): never {
  throw new DOMException('Denied', 'SecurityError');
}

describe('getChallengeSeed', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps one seed for the session', () => {
    const seed = getChallengeSeed();

    expect(getChallengeSeed()).toBe(seed);
    expect(sessionStorage.getItem(CHALLENGE_SEED_KEY)).toBe(`${seed}`);
  });

  it('takes the saved seed and ignores a broken one', () => {
    sessionStorage.setItem(CHALLENGE_SEED_KEY, '42');
    expect(getChallengeSeed()).toBe(42);

    sessionStorage.setItem(CHALLENGE_SEED_KEY, 'broken');
    const seed = getChallengeSeed();
    expect(Number.isInteger(seed) && seed >= 0 && seed < CHALLENGE_SEED_LIMIT).toBe(true);
  });

  it('keeps the seed in memory without a storage', () => {
    vi.stubGlobal('sessionStorage', { getItem: failAccess, setItem: failAccess });

    expect(getChallengeSeed()).toBe(getChallengeSeed());
  });
});
