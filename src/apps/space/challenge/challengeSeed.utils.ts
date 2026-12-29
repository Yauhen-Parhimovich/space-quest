import { createSafeStorage, getSessionStorage } from '@shared/storage';

import { CHALLENGE_SEED_KEY, CHALLENGE_SEED_LIMIT } from './challenge.constants.ts';

function parseSeed(raw: string | null): number | undefined {
  const seed = raw === null ? Number.NaN : Number(raw);
  return Number.isInteger(seed) && seed >= 0 && seed < CHALLENGE_SEED_LIMIT ? seed : undefined;
}

/** Зерно до конца вкладки, если `sessionStorage` недоступен. */
let memorySeed: number | undefined;

/** Зерно сессии: первое обращение создаёт его, дальше — одно и то же до закрытия вкладки. */
export function getChallengeSeed(): number {
  const storage = createSafeStorage(CHALLENGE_SEED_KEY, parseSeed, {
    storage: getSessionStorage(),
  });
  const seed = storage.load() ?? memorySeed ?? Math.floor(Math.random() * CHALLENGE_SEED_LIMIT);
  memorySeed = seed;
  storage.save(seed);
  return seed;
}
