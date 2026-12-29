import { expect, test } from '@playwright/test';

import { CONTENT, TEXTS } from './professional.constants.ts';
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

  test('links public profiles on the page and in the footer', async ({ page }) => {
    await page.goto('/contact');
    const links = CONTENT.profile.contacts.filter((contact) => contact.kind === 'link');
    const section = page.getByRole('region', { name: TEXTS.contact.links });
    const footer = page.getByRole('navigation', { name: TEXTS.footer.links });

    expect(links.length).toBeGreaterThan(0);
    await Promise.all(
      links.flatMap(({ value }) =>
        [section, footer].map((area) =>
          expect(area.locator(`a[href="${value}"]`)).toHaveAttribute('target', '_blank'),
        ),
      ),
    );
  });

  for (const width of [360, 390, 768, 1024, 1440]) {
    test(`email fits one line at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/contact');
      const value = page.getByRole('main').getByText(email, { exact: true });

      // Строк столько, сколько прямоугольников у текста: перенос даёт второй.
      await expect
        .poll(() =>
          value.evaluate((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            return new Set(Array.from(range.getClientRects(), (rect) => rect.top)).size;
          }),
        )
        .toBe(1);
    });
  }

  test('copies the email address', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/contact');
    // Клик до гидрации теряется, поэтому повторяем до результата.
    await expect(async () => {
      await page.getByRole('button', { name: TEXTS.contact.email.copy }).click({ timeout: 1000 });
      await expect(page.getByRole('button', { name: TEXTS.contact.copied })).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email);
  });
});
