import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { TEXTS } from './space.constants.ts';
import {
  chooseOption,
  getCodeLine,
  getStepHandles,
  openChallenge,
  runInOrder,
  setChallengeSeed,
} from './space.utils.ts';

const { challenge } = TEXTS.mission;

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`a wrong answer is explained, the right one is debriefed at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    // При этом зерне верный вариант внизу списка: панель прокручена, когда на него отвечают.
    await setChallengeSeed(page, 1);
    await openChallenge(page, 'G-01');

    await chooseOption(page, 'G-02');
    const title = page.locator('#mission-challenge-title');
    await expect(title).toHaveText(challenge.wrong);
    await expect(title).toBeFocused();
    await expect(page.locator('.mission-challenge__block--wrong')).toContainText('G-02');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await chooseOption(page, 'G-01');
    await expect(title).toHaveText(challenge.passed);
    await expect(title).toBeFocused();
    await expect(page.getByText(`✓ ${challenge.passedTag}`)).toBeInViewport({ ratio: 1 });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByRole('link', { name: `${challenge.checkLab} L01` }).click();
    await expect(page).toHaveURL(/\/station\/lab\/L01$/);
  });

  test(`steps are dragged into the right order at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await setChallengeSeed(page, 1);
    await openChallenge(page, 'G-04');
    const check = page.getByRole('button', { name: challenge.order.check });
    const title = page.locator('#mission-challenge-title');

    await check.click();
    await expect(title).toHaveText(challenge.order.wrong);
    await expect(title).toBeFocused();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    // Каждый шаг по очереди — в конец списка: после последнего порядок верный.
    await runInOrder(getStepHandles(page, 'G-04'), async (handle) => {
      await page.locator('.mission-steps').scrollIntoViewIfNeeded();
      await handle.hover();
      await page.mouse.down();
      const box = await page.locator('.mission-steps__list').boundingBox();
      await page.mouse.move((box?.x ?? 0) + 20, (box?.y ?? 0) + (box?.height ?? 0) - 2, {
        steps: 5,
      });
      await page.mouse.up();
    });
    await check.click();
    await expect(title).toHaveText(challenge.order.passed);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test(`the line with a violation is found at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openChallenge(page, 'G-03');
    const title = page.locator('#mission-challenge-title');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await getCodeLine(page, 'G-03', false).click();
    await expect(title).toHaveText(challenge.violation.wrong);
    await expect(title).toBeFocused();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await getCodeLine(page, 'G-03', true).click();
    await expect(title).toHaveText(challenge.violation.passed);
    await expect(page.getByRole('link', { name: `${challenge.checkLab} L01` })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test('the violation is picked from the keyboard', async ({ page }) => {
  await openChallenge(page, 'G-05');
  const lines = page.getByRole('listbox', { name: challenge.violation.lines });
  const options = await lines.getByRole('option').all();
  const target = await getCodeLine(page, 'G-05', true).getAttribute('id');

  await lines.press('End');
  await runInOrder(options, async () => {
    if ((await lines.getAttribute('aria-activedescendant')) !== target) {
      await lines.press('ArrowUp');
    }
  });
  await lines.press('Enter');
  await expect(page.locator('#mission-challenge-title')).toHaveText(challenge.violation.passed);
});

test('steps are ordered from the keyboard, Escape cancels the move only', async ({ page }) => {
  await setChallengeSeed(page, 1);
  await openChallenge(page, 'G-06');
  const handles = getStepHandles(page, 'G-06');
  const status = page.locator('.mission-steps [role="status"]');

  await handles[0]?.press('Space');
  await expect(status).toContainText(challenge.order.grabbed);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(status).toContainText(challenge.order.canceled);
  await expect(page).toHaveURL(/\/mission\/G-06$/);

  await runInOrder(handles, async (handle) => {
    await handle.press('Space');
    await runInOrder(handles, () => page.keyboard.press('ArrowDown'));
    await expect(handle).toBeFocused();
    await page.keyboard.press('Space');
  });
  await page.getByRole('button', { name: challenge.order.check }).click();
  await expect(page.locator('#mission-challenge-title')).toHaveText(challenge.order.passed);
});
