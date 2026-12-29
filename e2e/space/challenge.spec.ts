import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { TEXTS } from './space.constants.ts';
import { chooseOption, openChallenge, setChallengeSeed } from './space.utils.ts';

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
}
