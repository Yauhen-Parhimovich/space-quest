import { expect, test } from '@playwright/test';

test.describe('professional contact', () => {
  test('links email and Telegram', async ({ page }) => {
    await page.goto('/contact');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Обсудим задачу.');
    await expect(main.getByRole('link', { name: 'Написать письмо' })).toHaveAttribute(
      'href',
      'mailto:yauhen.parhimovich@gmail.com',
    );
    const telegram = main.getByRole('link', { name: /Открыть Telegram/u });
    await expect(telegram).toHaveAttribute('href', 'https://t.me/Yauhen_Parhimovich');
    await expect(telegram).toHaveAttribute('target', '_blank');
  });

  test('copies the email address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    await page.getByRole('button', { name: 'Копировать адрес' }).click();

    await expect(page.getByRole('button', { name: 'Скопировано' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'yauhen.parhimovich@gmail.com',
    );
  });
});
