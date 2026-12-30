import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

import contentRu from '@modules/content/generated/ru.json' with { type: 'json' };
import { DEEP_SPACE_SCAN_ID } from '@apps/space/flight/flight.constants.ts';
import { AchievementId, EchoFragment, ExplorerRank } from '@apps/space/journal/journal.enums.ts';
import { ProgressEventType } from '@apps/space/progress/progress.enums.ts';

import { TEXTS } from './space.constants.ts';
import { buildProgressState } from './space.state.ts';
import { runInOrder } from './space.utils.ts';

const caseIds = contentRu.caseStudies.map((study) => study.id);

/**
 * Всё, что посетитель может сделать на экранах, — из настоящего контента. Фрагментов ECHO здесь
 * нет намеренно: первые четыре приложение выдаёт само, пятый — команда терминала `listen`.
 */
const visitorEvents = [
  ...toEvents(
    ProgressEventType.SECTOR_VISIT,
    contentRu.sectors.map((sector) => sector.id),
  ),
  ...toEvents(ProgressEventType.CASE_INSPECTED, caseIds),
  ...toEvents(ProgressEventType.CHALLENGE_PASSED, caseIds),
  ...toEvents(
    ProgressEventType.LAB_EXPERIMENT,
    contentRu.labs.map((lab) => lab.id),
  ),
  ...toEvents(ProgressEventType.SCAN, [DEEP_SPACE_SCAN_ID]),
  ...toEvents(ProgressEventType.FLIGHT_COMPLETED, ['ship']),
];

function toEvents(
  type: ProgressEventType,
  ids: readonly string[],
): Array<{ type: ProgressEventType; id: string }> {
  return ids.map((id) => ({ type, id }));
}

const fragmentCount = Object.values(EchoFragment).length;

function getFragmentsTitle(page: Page, found: number): Locator {
  return page.getByText(`${TEXTS.echo.marksTitle} · ${found} / ${fragmentCount}`);
}

/** Значение счётчика по подписи: пара `dt` / `dd` в одной строке списка. */
function getStat(page: Page, label: string): Locator {
  return page
    .locator('dl > div')
    .filter({ has: page.getByText(label, { exact: true }) })
    .getByRole('definition');
}

// Сторож инварианта 10.A1 на уровне экранов: 100%, все награды и финал ECHO достижимы.
test.describe('full playthrough', () => {
  test.use({
    storageState: async ({ baseURL }, use) => {
      await use(buildProgressState(new URL(baseURL ?? '').origin, visitorEvents));
    },
  });

  test('the last ECHO fragment completes the exploration and opens the finale', async ({
    page,
  }) => {
    await page.goto('sector/echo');
    await expect(getFragmentsTitle(page, fragmentCount - 1)).toBeVisible();

    // До пятого фрагмента это ещё не конец.
    await page.goto('journal');
    await expect(page.getByRole('link', { name: TEXTS.finale.partial.title })).toBeVisible();

    await page.goto('terminal');
    await page.getByRole('textbox', { name: TEXTS.terminal.inputLabel }).fill('listen');
    await page.keyboard.press('Enter');
    await expect(page.getByText(TEXTS.finale.toast.completeTitle)).toBeVisible();
    await page.getByRole('link', { name: TEXTS.finale.toast.open }).click();

    await expect(page).toHaveURL(/\/journal\/summary$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(TEXTS.finale.complete.title);
    await expect(getStat(page, TEXTS.finale.stats.echo)).toHaveText(
      `${fragmentCount} / ${fragmentCount}`,
    );
    await expect(getStat(page, TEXTS.finale.stats.cases)).toHaveText(
      `${caseIds.length} / ${caseIds.length}`,
    );
    await expect(page.getByText(TEXTS.finale.skillLocked)).toHaveCount(0);
  });

  test('the selected ECHO fragment is scrolled into view on a phone', async ({ page }) => {
    await runInOrder([360, 390], async (width) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('sector/echo');
      const row = page.locator('.sector-screen__row');
      await expect(row.getByRole('button', { pressed: true })).toBeInViewport({ ratio: 1 });
      await row.getByRole('button').first().click();
      await expect(row.getByRole('button').first()).toBeInViewport({ ratio: 1 });
    });
  });

  test('the completed progress survives a reload: 100%, every award, 5/5 ECHO', async ({
    page,
  }) => {
    await page.goto('terminal');
    await page.getByRole('textbox', { name: TEXTS.terminal.inputLabel }).fill('listen');
    await page.keyboard.press('Enter');
    await expect(page.getByText(TEXTS.finale.toast.completeTitle)).toBeVisible();

    await page.goto('journal');
    const awards = Object.values(AchievementId).length;
    await expect(
      page.getByRole('progressbar', { name: TEXTS.journal.percentLabel }),
    ).toHaveJSProperty('value', 100);
    await expect(
      page.getByRole('heading', { level: 2, name: TEXTS.journal.ranks[ExplorerRank.FIFTH] }),
    ).toBeVisible();
    await expect(getStat(page, TEXTS.journal.stats.achievements)).toHaveText(
      `${awards} / ${awards}`,
    );
    await expect(page.getByText(TEXTS.journal.locked, { exact: true })).toHaveCount(0);
    // Сохранённый прогресс — не веха: тост второй раз не появляется.
    await expect(page.getByText(TEXTS.finale.toast.completeTitle)).toHaveCount(0);

    await page.goto('sector/echo');
    await expect(getFragmentsTitle(page, fragmentCount)).toBeVisible();
  });
});
