import { expect, test } from '@playwright/test';

test.describe('professional lab', () => {
  test('lists sandboxes and planned experiments, filters by status in the URL', async ({
    page,
  }) => {
    await page.goto('/lab');
    const catalogue = page.getByRole('region', { name: 'Каталог экспериментов' });

    await expect(catalogue.getByRole('listitem')).toHaveCount(14);
    await catalogue.getByRole('button', { name: 'Песочницы' }).click();

    await expect(page).toHaveURL(/\/lab\?status=demo$/);
    await expect(catalogue.getByRole('listitem')).toHaveCount(8);
    await expect(catalogue.getByText('8 записей')).toBeVisible();
  });

  test('opens a sandbox with a live workspace', async ({ page }) => {
    await page.goto('/lab');
    await page.getByRole('link', { name: 'Complex Configuration' }).click();

    await expect(page).toHaveURL(/\/lab\/complex-configuration$/);
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Complex Configuration');
    await expect(main.getByText('Превысьте лимит тарифа', { exact: false })).toBeVisible();

    await main.getByRole('combobox', { name: 'Пресет' }).selectOption('over-limit');
    await expect(main.getByText('Инвариант нарушен')).toBeVisible();
  });

  test('deep-links into the code tab of a sandbox', async ({ page }) => {
    await page.goto('/lab/api-independence#code');

    await expect(page.getByRole('tab', { name: 'Код' })).toHaveAttribute('aria-selected', 'true');
  });

  test('blocks or degrades a drifted API response', async ({ page }) => {
    await page.goto('/lab/contract-drift');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Contract Drift');
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Ответ API' }).selectOption('enum-drift');
      await expect(main.getByText('Заблокирован: из ответа ничего не показано')).toBeVisible({
        timeout: 500,
      });
    }).toPass();

    await main.getByRole('combobox', { name: 'Реакция клиента' }).selectOption('diagnostic');
    await expect(
      main.getByText('Частично: валидные поля показаны', { exact: false }),
    ).toBeVisible();
    await expect(main.getByText('недоступно')).toBeVisible();
  });

  test('shows a stale response and fixes it with a race strategy', async ({ page }) => {
    await page.goto('/lab/async-race');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Async Race Lab');
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Пресет' }).selectOption('stale');
      await expect(main.getByText('Устарело: результаты старого запроса')).toBeVisible({
        timeout: 500,
      });
    }).toPass();

    await main.getByRole('combobox', { name: 'Стратегия' }).selectOption('abort');
    await expect(main.getByText('Актуально: результаты соответствуют вводу')).toBeVisible();
    await expect(main.getByRole('cell', { name: 'отменён' })).toBeVisible();
  });

  test('catches a naive mapper with a fixture, not with a round-trip', async ({ page }) => {
    await page.goto('/lab/mapper-round-trip');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Mapper Round-trip Testing');
    // Прямой заход: выбор до гидрации теряется, поэтому повторяем, пока песочница не ответит.
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Пресет' }).selectOption('yen');
      await expect(main.getByText('Тесты падают')).toBeVisible({ timeout: 500 });
    }).toPass();

    await main.getByRole('checkbox', { name: 'Наивный маппер' }).uncheck();
    await expect(main.getByText('Тесты проходят')).toBeVisible();
  });

  test('counts listeners a leaky custom element leaves behind', async ({ page }) => {
    await page.goto('/lab/framework-agnostic-ui');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Framework-agnostic UI');
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Пресет' }).selectOption('leak');
      await expect(main.getByText('Утечка: обработчики переживают виджеты')).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    const measured = main.getByRole('definition').nth(1);
    await expect(measured).toHaveText('5');

    await main.getByRole('checkbox', { name: 'Очистка при отключении' }).check();
    await expect(measured).toHaveText('2');
    await main.getByRole('button', { name: '4 / 5' }).first().click();
    await expect(main.getByText('Vue-хост: dq-rate { value: 4, previous: 3 }')).toBeVisible();
  });

  test('restores list state from the url, resets the page and goes back', async ({ page }) => {
    await page.goto('/lab/url-state');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('URL State Explorer');
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Пресет' }).selectOption('deep-link');
      await expect(main.getByText('Стр. 2 из 3 · 13 задач')).toBeVisible({ timeout: 500 });
    }).toPass();

    await main.getByRole('textbox', { name: 'Адрес' }).fill('?status=done&page=zero');
    await main.getByRole('button', { name: 'Открыть' }).click();
    await expect(main.getByText('page=zero')).toBeVisible();
    await expect(main.getByText('Стр. 1 из 2 · 7 задач')).toBeVisible();

    await main.getByRole('button', { name: 'Назад' }).click();
    await expect(main.getByText('Стр. 2 из 3 · 13 задач')).toBeVisible();
  });

  test('marks the exact cell that breaks a matrix invariant', async ({ page }) => {
    await page.goto('/lab/matrix-invariants');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Matrix Invariant Editor');
    await expect(async () => {
      await main.getByRole('combobox', { name: 'Пресет' }).selectOption('min-max');
      await expect(main.getByText('rows[1].max', { exact: false }).first()).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    await expect(main.getByRole('spinbutton', { name: 'Макс., строка 2' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    await main.getByRole('spinbutton', { name: 'Макс., строка 2' }).fill('40');
    await main.getByRole('spinbutton', { name: 'Макс., строка 2' }).blur();
    await expect(main.getByText('Все инварианты соблюдены')).toBeVisible();
  });

  test('marks a planned experiment honestly', async ({ page }) => {
    await page.goto('/lab/temporal-identity');
    const main = page.getByRole('main');

    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Temporal Identity');
    await expect(main.getByText('Эксперимент запланирован')).toBeVisible();
  });
});
