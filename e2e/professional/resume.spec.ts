import { expect, test } from '@playwright/test';

import { CONTENT, TEXTS, TEXTS_EN } from './professional.constants.ts';
import { getContact, getOrganizations } from './professional.utils.ts';

test.describe('professional resume', () => {
  test('renders the CV with contacts and roles newest first', async ({ page }) => {
    await page.goto('/resume');
    const sheet = page.getByRole('article', { name: CONTENT.profile.name });
    const email = getContact('email');

    await expect(sheet.getByRole('link', { name: email })).toHaveAttribute(
      'href',
      `mailto:${email}`,
    );
    // Заголовок роли — организация и должность, порядок — от текущей роли к ранним.
    const organizations = getOrganizations();
    const roles = sheet.getByRole('heading', { level: 4 });
    await expect(roles).toHaveCount(organizations.length);
    await expect(roles).toContainText(organizations);
  });

  test('offers the PDF of the active locale', async ({ page, request }) => {
    await page.goto('/en/resume');
    const download = page.getByRole('link', { name: TEXTS_EN.resume.download });

    await expect(download).toHaveAttribute('href', '/cv/yauhen-parhimovich-cv-en.pdf');
    await expect(download).toHaveAccessibleDescription(TEXTS_EN.resume.pdfNote);
    const response = await request.get('/cv/yauhen-parhimovich-cv-en.pdf');
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  for (const locale of ['ru', 'en']) {
    test(`keeps links and no photo in the ${locale} PDF`, async ({ request }) => {
      const response = await request.get(`/cv/yauhen-parhimovich-cv-${locale}.pdf`);
      // Адреса ссылок и словари объектов в PDF не сжаты, поэтому их видно в байтах файла.
      const source = (await response.body()).toString('latin1');

      const links = CONTENT.profile.contacts.filter((contact) => contact.kind === 'link');
      expect(links.length).toBeGreaterThan(0);
      for (const { value } of links) {
        expect(source).toContain(value);
      }
      expect(source).toContain(`mailto:${getContact('email')}`);
      expect(source).toContain('https://t.me/');
      expect(source).toContain('https://yauhen-parhimovich.vercel.app');
      // Фото автора не публикуется ни в одном канале.
      expect(source).not.toMatch(/\/Subtype\s*\/Image/u);
    });
  }

  test('prints only the CV', async ({ page }) => {
    await page.goto('/resume');
    await page.emulateMedia({ media: 'print' });

    await expect(page.getByRole('navigation', { name: TEXTS.nav.label })).toBeHidden();
    await expect(page.getByRole('button', { name: TEXTS.resume.print })).toBeHidden();
    await expect(page.getByRole('article', { name: CONTENT.profile.name })).toBeVisible();
  });
});
