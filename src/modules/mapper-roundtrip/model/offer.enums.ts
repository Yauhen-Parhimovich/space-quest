/**
 * Закрытые наборы значений Mapper Round-trip в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`). Каждый enum — и значение (`OfferStatus.ACTIVE`), и union-тип.
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Статус предложения в доменной модели клиента. */
export const OfferStatus = { ACTIVE: 'active', PAUSED: 'paused', DRAFT: 'draft' } as const;
export type OfferStatus = ValueOf<typeof OfferStatus>;

/** Статус в API: отдельный enum, клиентский домен от него не зависит. */
export const OfferStatusDto = { ACTIVE: 'ACTIVE', PAUSED: 'PAUSED', DRAFT: 'DRAFT' } as const;
export type OfferStatusDto = ValueOf<typeof OfferStatusDto>;

/** Входящий payload: канонический и варианты, на которых ломаются наивные мапперы. */
export const PayloadVariant = {
  CANONICAL: 'canonical',
  OPEN_PERIOD: 'open-period',
  MESSY: 'messy',
  FLOAT_PRICE: 'float-price',
  ZERO_DECIMALS: 'zero-decimals',
  UNKNOWN_STATUS: 'unknown-status',
} as const;
export type PayloadVariant = ValueOf<typeof PayloadVariant>;

/** Проверки, которые обычно пишут на маппер: ожидание fixture и обратимость. */
export const MapperCheck = { EXPECTATION: 'expectation', ROUND_TRIP: 'round-trip' } as const;
export type MapperCheck = ValueOf<typeof MapperCheck>;

/** Синтетические fixtures эксперимента. */
export const MapperFixture = {
  CANONICAL: 'canonical',
  MESSY: 'messy',
  FLOAT: 'float',
  YEN: 'yen',
  UNKNOWN_STATUS: 'unknown-status',
} as const;
export type MapperFixture = ValueOf<typeof MapperFixture>;
