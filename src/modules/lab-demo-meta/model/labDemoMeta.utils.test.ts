import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { LAB_DEMOS, LabDemo } from '@modules/lab-demos';

import { LAB_DEMO_FILES } from './labDemoMeta.constants.ts';
import { getLabDemoLinks } from './labDemoMeta.utils.ts';

const root = new URL('../../../../', import.meta.url);

describe('getLabDemoLinks', () => {
  it('links to the module directory and its main test file on the default branch', () => {
    expect(getLabDemoLinks(LabDemo.NEBULA)).toEqual({
      source:
        'https://github.com/Yauhen-Parhimovich/space-quest/tree/master/src/modules/shader-nebula',
      tests:
        'https://github.com/Yauhen-Parhimovich/space-quest/blob/master/src/modules/shader-nebula/core/nebula.utils.test.ts',
    });
  });

  // Переименование модуля или теста иначе молча сломало бы ссылки на GitHub.
  it.each(LAB_DEMOS)('points %s at files that exist in the repository', (demo) => {
    const { directory, test } = LAB_DEMO_FILES[demo];

    expect(existsSync(new URL(`${directory}/${test}`, root))).toBe(true);
  });
});
