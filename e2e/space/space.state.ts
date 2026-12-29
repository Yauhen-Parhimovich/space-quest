import type { PlaywrightTestOptions } from '@playwright/test';

import {
  PROGRESS_SCHEMA_VERSION,
  PROGRESS_STORAGE_KEY,
} from '@apps/space/progress/progress.constants.ts';
import { IntroPart, ProgressEventType } from '@apps/space/progress/progress.enums.ts';

type StorageState = Exclude<PlaywrightTestOptions['storageState'], string | undefined>;

const at = '2026-12-01T10:00:00.000Z';

/**
 * Хранилище посетителя, который уже закрыл знакомство: карточка первого визита — модальная и
 * закрыла бы карту во всех сценариях.
 */
export function buildReturningState(origin: string): StorageState {
  const progress = {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    events: Object.values(IntroPart).map((id) => ({ type: ProgressEventType.INTRO_SEEN, id, at })),
  };
  return {
    cookies: [],
    origins: [
      {
        origin,
        localStorage: [{ name: PROGRESS_STORAGE_KEY, value: JSON.stringify(progress) }],
      },
    ],
  };
}
