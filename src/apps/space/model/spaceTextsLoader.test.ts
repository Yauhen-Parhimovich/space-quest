import { describe, expect, it } from 'vitest';

import { Locale } from '@modules/content';

import { loadSpaceTexts } from './spaceTextsLoader.ts';
import { SPACE_TEXTS_RU } from './spaceTextsRu.constants.ts';

describe('loadSpaceTexts', () => {
  it('loads the dictionary of the requested locale', async () => {
    expect(await loadSpaceTexts(Locale.RU)).toBe(SPACE_TEXTS_RU);
    expect((await loadSpaceTexts(Locale.EN)).skipLink).toBe('Skip to content');
  });
});
