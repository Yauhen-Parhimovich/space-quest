import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('professional resume', () => {
  test('renders the CV with contacts and roles newest first', async ({ page }) => {
    await page.goto('/resume');
    const sheet = page.getByRole('article', { name: 'Евгений Пархимович' });

    await expect(sheet.getByRole('link', { name: 'yauhen.parhimovich@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:yauhen.parhimovich@gmail.com',
    );
    await expect(sheet.getByRole('heading', { level: 4 })).toHaveText([
      /^Mindtech Development/u,
      /^Webcost/u,
      /^Success Craft/u,
    ]);
  });

  test('offers the PDF of the active locale', async ({ page, request }) => {
    await page.goto('/en/resume');
    const download = page.getByRole('link', { name: 'Download PDF' });

    await expect(download).toHaveAttribute('href', '/cv/yauhen-parhimovich-cv-en.pdf');
    const response = await request.get('/cv/yauhen-parhimovich-cv-en.pdf');
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  test('prints only the CV', async ({ page }) => {
    await page.goto('/resume');
    await page.emulateMedia({ media: 'print' });

    await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Печать' })).toBeHidden();
    await expect(page.getByRole('article', { name: 'Евгений Пархимович' })).toBeVisible();
  });

  test('has no WCAG 2.2 AA violations', async ({ page }) => {
    await page.goto('/resume');

    const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();

    expect(violations).toEqual([]);
  });
});
