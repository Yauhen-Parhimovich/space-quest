import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Экраны каркаса: по одному на каждый тип; baseURL уже указывает на `/space/`. */
const routes = [
  '',
  'sector/forge',
  'sector/echo',
  'mission/G-01',
  'station',
  'station/engineering',
  'station/creative',
  'station/lab/L01',
  'station/lab/L13',
  'terminal',
  'journal',
  'journal/summary',
  'ship',
  'architecture',
  'lost/signal',
];

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

test.describe('space accessibility (WCAG 2.2 AA)', () => {
  for (const viewport of viewports) {
    for (const route of routes) {
      test(`${viewport.name} /${route} has no violations`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(route, { waitUntil: 'networkidle' });
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

        expect(violations).toEqual([]);
      });
    }
  }
});
