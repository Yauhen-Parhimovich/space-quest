import { expect, test } from '@playwright/test';

/** Код кейса или песочницы (`G-02`, `H-04`, `L01`): по правилу голоса он живёт только в Space. */
const gameCode = /\b(?:[GH]-\d{2}|L\d{2})\b/u;

/** Страницы, где показываются проекты и песочницы. */
const routes = [
  '/',
  '/projects',
  '/projects/complex-configuration',
  '/projects/complex-configuration#engineering',
  '/projects/complex-configuration#explore',
  '/expertise',
  '/experience',
  '/lab',
  '/lab/complex-configuration',
  '/lab/contract-drift',
  '/lab/contract-drift#code',
  '/lab/contract-drift#story',
  '/resume',
];

test.describe('professional pages without game codes', () => {
  for (const prefix of ['', '/en']) {
    for (const route of routes) {
      const path = `${prefix}${route}`;

      test(`${path} shows no case or sandbox codes`, async ({ page }) => {
        await page.goto(path, { waitUntil: 'networkidle' });

        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page.locator('body')).not.toHaveText(gameCode, { useInnerText: true });
      });
    }
  }
});
