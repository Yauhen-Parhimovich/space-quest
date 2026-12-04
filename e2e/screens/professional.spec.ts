import { expect, test } from '@playwright/test';

import { getScreenName, openScreen } from './screens.utils.ts';

/** Ключевые экраны: по одному на тип страницы, английская локаль — на главной и кейсе. */
const routes = [
  '/',
  '/projects',
  '/projects/complex-configuration',
  '/projects/complex-configuration#engineering',
  '/expertise',
  '/experience',
  '/lab',
  '/lab/complex-configuration',
  '/about',
  '/resume',
  '/contact',
  '/missing-page',
  '/en',
  '/en/projects/complex-configuration',
];

for (const route of routes) {
  test(`professional ${route}`, async ({ page }) => {
    await openScreen(page, route);
    await expect(page).toHaveScreenshot(`${getScreenName(route)}.png`, {
      fullPage: true,
    });
  });
}
