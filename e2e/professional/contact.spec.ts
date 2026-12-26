import { expect, test } from '@playwright/test';

import { TEXTS } from './professional.constants.ts';
import { getContact, getPageTitle } from './professional.utils.ts';

const email = getContact('email');

test.describe('professional contact', () => {
  test('links email and Telegram', async ({ page }) => {
    await page.goto('/contact');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText(getPageTitle(TEXTS.contact));
    await expect(main.getByRole('link', { name: TEXTS.contact.email.action })).toHaveAttribute(
      'href',
      `mailto:${email}`,
    );
    const telegram = main.getByRole('link', { name: TEXTS.contact.telegram.action });
    await expect(telegram).toHaveAttribute(
      'href',
      `https://t.me/${getContact('telegram').replace(/^@/u, '')}`,
    );
    await expect(telegram).toHaveAttribute('target', '_blank');
  });

  test('copies the email address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    await page.getByRole('button', { name: TEXTS.contact.email.copy }).click();

    await expect(page.getByRole('button', { name: TEXTS.contact.copied })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  });
});
