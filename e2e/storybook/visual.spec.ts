/// <reference lib="dom" />

import { readFileSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import * as v from 'valibot';
import type { Page } from '@playwright/test';

const StorybookIndexSchema = v.object({
  entries: v.record(v.string(), v.object({ id: v.string(), type: v.string() })),
});

function getStoryIds(): string[] {
  const indexUrl = new URL('../../dist/storybook/index.json', import.meta.url);
  const index = v.parse(StorybookIndexSchema, JSON.parse(readFileSync(indexUrl, 'utf8')));
  return Object.values(index.entries)
    .filter((entry) => entry.type === 'story')
    .map((entry) => entry.id);
}

async function openStory(page: Page, id: string): Promise<void> {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await page.locator('#storybook-root > *').first().waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const id of getStoryIds()) {
  test(`story ${id}`, async ({ page }) => {
    await openStory(page, id);
    await expect(page).toHaveScreenshot(`${id}.png`, { fullPage: true });
  });

  test(`a11y ${id}`, async ({ page }) => {
    await openStory(page, id);
    // Addon-a11y Storybook сам запускает axe после рендера; если story дорисовывается
    // асинхронно, наш запуск может столкнуться с ним («Axe is already running») — повторяем.
    let rules: string[] = [];
    await expect(async () => {
      const { violations } = await new AxeBuilder({ page })
        .include('#storybook-root')
        .withTags(wcagTags)
        .analyze();
      rules = violations.map(({ id: rule, nodes }) => `${rule}: ${nodes.length}`);
    }).toPass({ timeout: 10_000 });
    expect(rules).toEqual([]);
  });
}

test('keyboard focus ring is visible', async ({ page }) => {
  await openStory(page, 'foundations-focus--keyboard-focus');
  await page.keyboard.press('Tab');

  const button = page.getByRole('button', { name: 'Button' });
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
  await expect(page).toHaveScreenshot('foundations-focus--keyboard-focus-tab.png');
});
