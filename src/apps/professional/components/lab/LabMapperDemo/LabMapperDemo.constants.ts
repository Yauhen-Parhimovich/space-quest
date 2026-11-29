import type { Locale } from '@modules/content';
import type { ExperimentPresentation } from '@modules/lab';
import type { MapperPreviewLabels, MapperTexts } from '@modules/mapper-roundtrip';

/** Тексты песочницы Mapper Round-trip; типизированы контрактом модуля. */
export const MAPPER_TEXTS: Readonly<Record<Locale, MapperTexts>> = {
  ru: {
    fields: {
      variant: { label: 'Ответ API' },
      naive: {
        label: 'Наивный маппер',
        hint: 'Деньги ×100, без справочника и нормализации',
      },
    },
    variants: {
      canonical: 'Канонический',
      'open-period': 'Бессрочный период',
      messy: 'Грязный ввод',
      'float-price': 'Цена 19.99',
      'zero-decimals': 'Валюта без копеек',
      'unknown-status': 'Неизвестный статус',
    },
    fixtures: {
      canonical: { label: 'Канонический' },
      messy: { label: 'Нормализация', description: 'Пробелы, повторы и часовой пояс.' },
      float: {
        label: 'Ошибка округления',
        description: 'Обратимость ловит ×100 без округления.',
      },
      yen: {
        label: 'Неверный масштаб',
        description: 'Обратимость проходит, fixture — нет.',
      },
      'unknown-status': {
        label: 'Неизвестный статус',
        description: 'Типизированная ошибка вместо тихого fallback.',
      },
    },
    checks: {
      expectation: 'Результат не совпадает с fixture',
      'round-trip': 'DTO → форма → DTO теряет данные',
    },
  },
  en: {
    fields: {
      variant: { label: 'API response' },
      naive: { label: 'Naive mapper', hint: '×100 for money, no dictionary, no normalization' },
    },
    variants: {
      canonical: 'Canonical',
      'open-period': 'Open period',
      messy: 'Messy input',
      'float-price': 'Price 19.99',
      'zero-decimals': 'Currency without decimals',
      'unknown-status': 'Unknown status',
    },
    fixtures: {
      canonical: { label: 'Canonical' },
      messy: { label: 'Normalization', description: 'Spaces, duplicates and a time zone.' },
      float: { label: 'Float error', description: 'Round-trip catches ×100 without rounding.' },
      yen: { label: 'Wrong scale', description: 'Round-trip passes, the fixture does not.' },
      'unknown-status': {
        label: 'Unknown status',
        description: 'A typed error instead of a silent fallback.',
      },
    },
    checks: {
      expectation: 'The result differs from the fixture',
      'round-trip': 'DTO → form → DTO loses data',
    },
  },
};

export const MAPPER_PREVIEW_LABELS: Readonly<Record<Locale, MapperPreviewLabels>> = {
  ru: {
    passed: 'Тесты проходят',
    failed: 'Тесты падают',
    payload: 'DTO из API',
    form: 'Модель формы',
    dtoOut: 'DTO в API',
    error: 'Ошибка маппинга',
    noDto: 'Отправлять нечего: маппинг не удался.',
    checks: 'Проверки',
    checkNames: { expectation: 'Совпадает с fixture', 'round-trip': 'DTO → форма → DTO' },
    pass: 'проходит',
    fail: 'падает',
    path: 'Путь',
    expected: 'Ожидалось',
    received: 'Получено',
    changes: 'Что маппер изменил в DTO',
    noChanges: 'DTO вернулся без изменений.',
  },
  en: {
    passed: 'Tests pass',
    failed: 'Tests fail',
    payload: 'DTO in',
    form: 'Form model',
    dtoOut: 'DTO out',
    error: 'Mapping error',
    noDto: 'Nothing to send: mapping failed.',
    checks: 'Checks',
    checkNames: { expectation: 'Matches the fixture', 'round-trip': 'DTO → form → DTO' },
    pass: 'pass',
    fail: 'fail',
    path: 'Path',
    expected: 'Expected',
    received: 'Received',
    changes: 'What the mapper changed in the DTO',
    noChanges: 'The DTO came back unchanged.',
  },
};

const MAPPER_SOURCE = {
  id: 'mapper',
  label: 'mapper.utils.ts',
  code: [
    '// Справочник — аргумент, а не глобальный стор: маппер чистый и тестируется без моков.',
    'export function createOfferMapper(currencies: CurrencyDictionary): OfferMapper {',
    '  function toForm(dto: OfferDto): MapperResult {',
    '    if (!checkStatusDto(dto.status)) {',
    "      return failWith('status', dto.status);",
    '    }',
    '    // …',
    '    amount: dto.price.amount_minor / 10 ** currency.minorUnits,',
    '  }',
    '  function toDto(form: OfferForm): OfferDto {',
    '    // …',
    '    amount_minor: Math.round(form.price.amount * 10 ** minorUnits),',
    '  }',
    '}',
  ].join('\n'),
};

const TEST_SOURCE = {
  id: 'test',
  label: 'mapper.utils.test.ts',
  code: [
    "it.each(variants)('maps the %s payload to its fixture and back', (variant) => {",
    '  const result = mapper.toForm(MAPPER_PAYLOADS[variant]);',
    '  expect(checkExpectation(result, MAPPER_EXPECTATIONS[variant]).passed).toBe(true);',
    '  expect(runRoundTrip(mapper, variant).passed).toBe(true);',
    '});',
  ].join('\n'),
};

export const MAPPER_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'Mapper Round-trip Testing',
    task: 'Включите наивный маппер и найдите ответ, который пропускает его обратимость.',
    story: [
      'Чистый маппер получает справочники аргументами, поэтому тесту не нужен стор.',
      'Одной обратимости мало: неверный масштаб валюты её проходит, ловит только fixture.',
    ],
    sources: [MAPPER_SOURCE, TEST_SOURCE],
  },
  en: {
    title: 'Mapper Round-trip Testing',
    task: 'Switch on the naive mapper and find the response its round-trip misses.',
    story: [
      'A pure mapper takes dictionaries as arguments, so a test needs no store.',
      'Round-trip alone is not enough: a wrong currency scale survives it; only a fixture catches it.',
    ],
    sources: [MAPPER_SOURCE, TEST_SOURCE],
  },
};
