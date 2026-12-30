import type { Locale } from '@modules/content';

import type { LabDemoMetaLabels } from './LabDemoMeta.types.ts';

/** Подписи блока «О песочнице»; вклад ИИ одинаков у всех песочниц (KB G.7.1). */
export const LAB_DEMO_META_LABELS: Readonly<Record<Locale, LabDemoMetaLabels>> = {
  ru: {
    title: 'О песочнице',
    stack: 'Стек',
    contribution: 'Вклад',
    contributionText:
      'Темы, требования и правила кода — мои. Код, тесты и тексты подготовлены с помощью ИИ.',
    links: 'На GitHub',
    source: 'Исходник песочницы',
    tests: 'Тесты',
    newTab: 'откроется в новой вкладке',
  },
  en: {
    title: 'About this sandbox',
    stack: 'Stack',
    contribution: 'Contribution',
    contributionText:
      'The topics, requirements and code rules are mine. The code, tests and texts were prepared with AI assistance.',
    links: 'On GitHub',
    source: 'Sandbox source',
    tests: 'Tests',
    newTab: 'opens in a new tab',
  },
};
