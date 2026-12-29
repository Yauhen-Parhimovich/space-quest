import { expect, test } from '@playwright/test';

import { getScreenName, openScreen } from './screens.utils.ts';

/** Экраны каркаса по одному на тип; baseURL уже указывает на `/space/`. */
const routes = [
  '',
  'sector/forge',
  'sector/relay',
  'sector/echo',
  ...['G-01', 'G-02', 'G-03', 'G-04', 'G-05', 'G-06', 'H-01', 'H-02', 'H-03', 'H-04'].map(
    (id) => `mission/${id}`,
  ),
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
