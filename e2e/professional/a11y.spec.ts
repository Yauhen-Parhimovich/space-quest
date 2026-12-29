import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { CONTENT } from './professional.constants.ts';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Все пререндеренные маршруты; слои кейса — отдельные состояния одной страницы. */
const routes = [
  '/',
  '/projects',
  ...CONTENT.caseStudies.map(({ slug }) => `/projects/${slug}`),
  '/projects/complex-configuration#engineering',
  '/projects/complex-configuration#explore',
  '/expertise',
  '/experience',
  '/lab',
  '/lab/complex-configuration',
  '/lab/api-independence#code',
  '/lab/contract-drift',
  '/lab/async-race',
  '/lab/mapper-round-trip',
  '/lab/framework-agnostic-ui',
  '/lab/url-state',
  '/lab/matrix-invariants',
  '/lab/shader-nebula',
  '/about',
  '/resume',
  '/contact',
  '/missing-page',
];

const locales = [
  { name: 'ru', prefix: '' },
  { name: 'en', prefix: '/en' },
];

test.describe('professional accessibility (WCAG 2.2 AA)', () => {
  for (const { name, prefix } of locales) {
    for (const route of routes) {
      const path = `${prefix}${route}`;

      test(`${name} ${route} has no violations`, async ({ page }) => {
        await page.goto(path, { waitUntil: 'networkidle' });

        const { violations, passes } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

        expect(violations).toEqual([]);
        // Контраст действительно проверен, а не пропущен; текст на градиентах — в тестах токенов.
        expect(passes.map(({ id }) => id)).toContain('color-contrast');
      });
    }
  }
});
