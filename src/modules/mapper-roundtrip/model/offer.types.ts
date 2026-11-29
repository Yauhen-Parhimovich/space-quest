import type { OfferDto } from './offer.dto.ts';
import type { MapperCheck, MapperFixture, OfferStatus, PayloadVariant } from './offer.enums.ts';

/** Доменная модель формы: camelCase, деньги в основных единицах, даты в UTC, флаги boolean. */
export type OfferForm = {
  id: string;
  title: string;
  status: OfferStatus;
  price: { amount: number; currency: string };
  startsAt: string;
  endsAt: string | null;
  featured: boolean;
  hidden: boolean;
  /** Без пробелов по краям, без повторов, по алфавиту. */
  tags: readonly string[];
};

/** Справочник валют передаётся мапперу аргументом — без глобального стора. */
export type CurrencyDictionary = Readonly<Record<string, { minorUnits: number }>>;

/** Ошибка маппинга с путём в DTO. */
export type MapperError = { path: string; received: string };

/** Типизированный результат вместо исключения. */
export type MapperResult = { ok: true; value: OfferForm } | { ok: false; error: MapperError };

export type OfferMapper = {
  toForm: (dto: OfferDto) => MapperResult;
  toDto: (form: OfferForm) => OfferDto;
};

/** Ожидание fixture: конкретная форма или ошибка по пути. */
export type MapperExpectation = { form: OfferForm } | { errorPath: string };

/** Расхождение двух значений по пути. */
export type ValueDiff = { path: string; expected: string; received: string };

export type CheckResult = {
  id: MapperCheck;
  passed: boolean;
  diffs: readonly ValueDiff[];
};

/** Вход эксперимента: какой payload пришёл и какой маппер его разбирает. */
export type MapperInput = {
  variant: PayloadVariant;
  naive: boolean;
};

export type MapperOutput = {
  variant: PayloadVariant;
  payload: OfferDto;
  result: MapperResult;
  /** Исходящий DTO; `null`, если маппинг не удался. */
  dtoOut: OfferDto | null;
  /** Чем исходящий DTO отличается от входящего — нормализация или потеря данных. */
  changes: readonly ValueDiff[];
  checks: readonly CheckResult[];
};

type MapperFieldTexts = { label: string; hint?: string };

/** Тексты эксперимента; приложение передаёт их уже локализованными. */
export type MapperTexts = {
  fields: Readonly<Record<keyof MapperInput, MapperFieldTexts>>;
  variants: Readonly<Record<PayloadVariant, string>>;
  fixtures: Readonly<Record<MapperFixture, { label: string; description?: string }>>;
  checks: Readonly<Record<MapperCheck, string>>;
};
