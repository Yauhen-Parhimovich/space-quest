import { expect, test } from '@playwright/test';

import { getScreenName, openScreen } from './screens.utils.ts';

/** Экраны каркаса по одному на тип; baseURL уже указывает на `/space/`. */
const routes = [
  '',
  'sector/forge',
  'sector/relay',
  'sector/echo',
  'mission/G-01',
  'station',
  'station/engineering',
  'station/lab/L01',
  'terminal',
  'journal',
  'ship',
  'architecture',
  'lost/signal',
];

for (const route of routes) {
  test(`space /${route}`, async ({ page }) => {
    await openScreen(page, route);
    await expect(page).toHaveScreenshot(`${getScreenName(route)}.png`, { fullPage: true });
  });
}
