/** Ответ API: snake_case, вложенные объекты, деньги в минорных единицах, флаги 0/1. */
export type OfferDto = {
  offer_id: string;
  title: string;
  /** Сервер может прислать значение вне `OfferStatusDto` — маппер обязан это поймать. */
  status: string;
  price: OfferPriceDto;
  period: OfferPeriodDto;
  flags: OfferFlagsDto;
  tags: string[];
};

export type OfferPriceDto = {
  amount_minor: number;
  currency: string;
};

export type OfferPeriodDto = {
  starts_at: string;
  /** `null` — бессрочно. */
  ends_at: string | null;
};

export type OfferFlagsDto = {
  is_featured: number;
  is_hidden: number;
};
