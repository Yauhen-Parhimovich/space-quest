import { expect, test } from '@playwright/test';

test('professional portfolio loads', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Dev Quest');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
