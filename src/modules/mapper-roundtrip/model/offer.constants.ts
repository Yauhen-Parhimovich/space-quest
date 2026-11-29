import { OfferStatus, PayloadVariant } from './offer.enums.ts';
import type { OfferDto } from './offer.dto.ts';
import type { CurrencyDictionary, MapperExpectation, OfferForm } from './offer.types.ts';

/** Синтетический справочник валют: число знаков после запятой. */
export const CURRENCIES: CurrencyDictionary = {
  EUR: { minorUnits: 2 },
  JPY: { minorUnits: 0 },
};

const CANONICAL: OfferDto = {
  offer_id: 'OF-7',
  title: 'Spring bundle',
  status: 'ACTIVE',
  price: { amount_minor: 129_900, currency: 'EUR' },
  period: { starts_at: '2026-03-01T00:00:00Z', ends_at: '2026-03-31T21:00:00Z' },
  flags: { is_featured: 1, is_hidden: 0 },
  tags: ['bundle', 'spring'],
};

const CANONICAL_FORM: OfferForm = {
  id: 'OF-7',
  title: 'Spring bundle',
  status: OfferStatus.ACTIVE,
  price: { amount: 1299, currency: 'EUR' },
  startsAt: '2026-03-01T00:00:00Z',
  endsAt: '2026-03-31T21:00:00Z',
  featured: true,
  hidden: false,
  tags: ['bundle', 'spring'],
};

/** Синтетические ответы API: каждый вариант проверяет одно место маппера. */
export const MAPPER_PAYLOADS: Readonly<Record<PayloadVariant, OfferDto>> = {
  [PayloadVariant.CANONICAL]: CANONICAL,
  [PayloadVariant.OPEN_PERIOD]: {
    ...CANONICAL,
    status: 'PAUSED',
    period: { starts_at: CANONICAL.period.starts_at, ends_at: null },
  },
  [PayloadVariant.MESSY]: {
    ...CANONICAL,
    title: '  Spring bundle ',
    period: { ...CANONICAL.period, starts_at: '2026-03-01T03:00:00+03:00' },
    tags: [' spring', 'bundle', 'spring'],
  },
  [PayloadVariant.FLOAT_PRICE]: { ...CANONICAL, price: { amount_minor: 1999, currency: 'EUR' } },
  [PayloadVariant.ZERO_DECIMALS]: { ...CANONICAL, price: { amount_minor: 1500, currency: 'JPY' } },
  [PayloadVariant.UNKNOWN_STATUS]: { ...CANONICAL, status: 'ARCHIVED' },
};

/**
 * Пути DTO, которые маппер вправе изменить по дороге туда и обратно (нормализация); любое другое
 * расхождение — потеря данных.
 */
export const MAPPER_NORMALIZED: Readonly<Record<PayloadVariant, readonly string[]>> = {
  [PayloadVariant.CANONICAL]: [],
  [PayloadVariant.OPEN_PERIOD]: [],
  [PayloadVariant.MESSY]: ['title', 'period.starts_at', 'tags'],
  [PayloadVariant.FLOAT_PRICE]: [],
  [PayloadVariant.ZERO_DECIMALS]: [],
  [PayloadVariant.UNKNOWN_STATUS]: [],
};

/** Что должен вернуть корректный маппер — так выглядят fixtures в unit-тестах. */
export const MAPPER_EXPECTATIONS: Readonly<Record<PayloadVariant, MapperExpectation>> = {
  [PayloadVariant.CANONICAL]: { form: CANONICAL_FORM },
  [PayloadVariant.OPEN_PERIOD]: {
    form: { ...CANONICAL_FORM, status: OfferStatus.PAUSED, endsAt: null },
  },
  [PayloadVariant.MESSY]: { form: CANONICAL_FORM },
  [PayloadVariant.FLOAT_PRICE]: {
    form: { ...CANONICAL_FORM, price: { amount: 19.99, currency: 'EUR' } },
  },
  [PayloadVariant.ZERO_DECIMALS]: {
    form: { ...CANONICAL_FORM, price: { amount: 1500, currency: 'JPY' } },
  },
  [PayloadVariant.UNKNOWN_STATUS]: { errorPath: 'status' },
};
