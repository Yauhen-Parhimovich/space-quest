import { expect, test } from '@playwright/test';

test('universe shell loads', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Dev Quest Universe');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
