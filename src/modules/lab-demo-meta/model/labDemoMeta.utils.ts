import type { LabDemo } from '@modules/lab-demos';

import { LAB_DEMO_FILES, REPOSITORY_URL } from './labDemoMeta.constants.ts';
import type { LabDemoLinks } from './labDemoMeta.types.ts';

/** Ссылки на каталог модуля песочницы и на её основной файл тестов в публичном репозитории. */
export function getLabDemoLinks(demo: LabDemo): LabDemoLinks {
  const { directory, test } = LAB_DEMO_FILES[demo];
  return {
    source: `${REPOSITORY_URL}/tree/master/${directory}`,
    tests: `${REPOSITORY_URL}/blob/master/${directory}/${test}`,
  };
}
