import { LabDemo } from '@modules/lab-demos';
import type { Locale } from '@modules/content';

import type { LabDemoFiles } from './labDemoMeta.types.ts';

/** Публичный репозиторий сайта: здесь лежит код каждой песочницы. */
export const REPOSITORY_URL = 'https://github.com/Yauhen-Parhimovich/space-quest';

/** Каталог модуля песочницы от корня репозитория и её основной файл тестов внутри каталога. */
export const LAB_DEMO_FILES: Readonly<Record<LabDemo, LabDemoFiles>> = {
  [LabDemo.PLAN_FORM]: { directory: 'src/modules/dynamic-form', test: 'core/form.utils.test.ts' },
  [LabDemo.API_ADAPTER]: {
    directory: 'src/modules/api-adapter',
    test: 'core/adapter.utils.test.ts',
  },
  [LabDemo.CONTRACT_DRIFT]: {
    directory: 'src/modules/contract-drift',
    test: 'core/contract.utils.test.ts',
  },
  [LabDemo.ASYNC_RACE]: { directory: 'src/modules/async-race', test: 'core/race.utils.test.ts' },
  [LabDemo.MAPPER]: {
    directory: 'src/modules/mapper-roundtrip',
    test: 'core/mapper.utils.test.ts',
  },
  [LabDemo.WIDGET]: {
    directory: 'src/modules/framework-agnostic',
    test: 'element/ratingElement.test.ts',
  },
  [LabDemo.URL_STATE]: { directory: 'src/modules/url-state', test: 'core/query.utils.test.ts' },
  [LabDemo.MATRIX]: {
    directory: 'src/modules/matrix-invariants',
    test: 'core/matrix.utils.test.ts',
  },
  [LabDemo.NEBULA]: { directory: 'src/modules/shader-nebula', test: 'core/nebula.utils.test.ts' },
};

const VUE_TYPESCRIPT = { ru: 'Vue 3, TypeScript', en: 'Vue 3, TypeScript' };
const VUE_VALIBOT = { ru: 'Vue 3, TypeScript, Valibot', en: 'Vue 3, TypeScript, Valibot' };

/** Фактический стек каждой песочницы (KB G.7.1). */
export const LAB_DEMO_STACK: Readonly<Record<LabDemo, Readonly<Record<Locale, string>>>> = {
  [LabDemo.PLAN_FORM]: {
    ru: 'Vue 3, TypeScript, свой движок правил',
    en: 'Vue 3, TypeScript, custom rule engine',
  },
  [LabDemo.API_ADAPTER]: VUE_VALIBOT,
  [LabDemo.CONTRACT_DRIFT]: VUE_VALIBOT,
  [LabDemo.ASYNC_RACE]: {
    ru: 'Vue 3, TypeScript, AbortController',
    en: 'Vue 3, TypeScript, AbortController',
  },
  [LabDemo.MAPPER]: { ru: 'Vue 3, TypeScript, Vitest', en: 'Vue 3, TypeScript, Vitest' },
  [LabDemo.WIDGET]: {
    ru: 'Custom Element, Shadow DOM, TypeScript, Vue 3',
    en: 'Custom Element, Shadow DOM, TypeScript, Vue 3',
  },
  [LabDemo.URL_STATE]: VUE_TYPESCRIPT,
  [LabDemo.MATRIX]: VUE_TYPESCRIPT,
  [LabDemo.NEBULA]: {
    ru: 'WebGL 1 (GLSL) без библиотек, Vue 3, TypeScript',
    en: 'Library-free WebGL 1 (GLSL), Vue 3, TypeScript',
  },
};
