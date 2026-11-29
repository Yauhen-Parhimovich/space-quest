import { OfferStatus, OfferStatusDto } from '../model';
import type { CurrencyDictionary, MapperResult, OfferDto, OfferForm, OfferMapper } from '../model';

const statusFromDto: Readonly<Record<OfferStatusDto, OfferStatus>> = {
  [OfferStatusDto.ACTIVE]: OfferStatus.ACTIVE,
  [OfferStatusDto.PAUSED]: OfferStatus.PAUSED,
  [OfferStatusDto.DRAFT]: OfferStatus.DRAFT,
};

const statusToDto: Readonly<Record<OfferStatus, OfferStatusDto>> = {
  [OfferStatus.ACTIVE]: OfferStatusDto.ACTIVE,
  [OfferStatus.PAUSED]: OfferStatusDto.PAUSED,
  [OfferStatus.DRAFT]: OfferStatusDto.DRAFT,
};

function checkStatusDto(value: string): value is OfferStatusDto {
  return Object.values(OfferStatusDto).some((status) => status === value);
}

/** ISO-время в UTC без миллисекунд; `null`, если строка не дата. */
function toUtc(value: string): string | null {
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString().replace('.000Z', 'Z');
}

function normalizeTags(tags: readonly string[]): string[] {
  return [...new Set(tags.map((tag) => tag.trim()).filter((tag) => tag !== ''))].toSorted();
}

function failWith(path: string, received: unknown): MapperResult {
  return { ok: false, error: { path, received: JSON.stringify(received) } };
}

/**
 * Чистый маппер: справочник валют приходит аргументом, глобального состояния нет. Неизвестные
 * значения enum и валюты — типизированная ошибка, а не исключение и не тихий fallback.
 */
export function createOfferMapper(currencies: CurrencyDictionary): OfferMapper {
  function toForm(dto: OfferDto): MapperResult {
    if (!checkStatusDto(dto.status)) {
      return failWith('status', dto.status);
    }
    const currency = currencies[dto.price.currency];
    if (currency === undefined) {
      return failWith('price.currency', dto.price.currency);
    }
    const startsAt = toUtc(dto.period.starts_at);
    if (startsAt === null) {
      return failWith('period.starts_at', dto.period.starts_at);
    }
    const endsAt = dto.period.ends_at === null ? null : toUtc(dto.period.ends_at);
    if (dto.period.ends_at !== null && endsAt === null) {
      return failWith('period.ends_at', dto.period.ends_at);
    }
    return {
      ok: true,
      value: {
        id: dto.offer_id,
        title: dto.title.trim(),
        status: statusFromDto[dto.status],
        price: {
          amount: dto.price.amount_minor / 10 ** currency.minorUnits,
          currency: dto.price.currency,
        },
        startsAt,
        endsAt,
        featured: dto.flags.is_featured === 1,
        hidden: dto.flags.is_hidden === 1,
        tags: normalizeTags(dto.tags),
      },
    };
  }

  function toDto(form: OfferForm): OfferDto {
    // Валюта формы уже прошла справочник в `toForm`; без записи — целые единицы.
    const minorUnits = currencies[form.price.currency]?.minorUnits ?? 0;
    return {
      offer_id: form.id,
      title: form.title,
      status: statusToDto[form.status],
      price: {
        amount_minor: Math.round(form.price.amount * 10 ** minorUnits),
        currency: form.price.currency,
      },
      period: { starts_at: form.startsAt, ends_at: form.endsAt },
      flags: { is_featured: Number(form.featured), is_hidden: Number(form.hidden) },
      tags: [...form.tags],
    };
  }

  return { toForm, toDto };
}

function toNaiveForm(dto: OfferDto): MapperResult {
  return {
    ok: true,
    value: {
      id: dto.offer_id,
      title: dto.title,
      status: checkStatusDto(dto.status) ? statusFromDto[dto.status] : OfferStatus.DRAFT,
      price: { amount: dto.price.amount_minor / 100, currency: dto.price.currency },
      startsAt: dto.period.starts_at,
      endsAt: dto.period.ends_at,
      featured: dto.flags.is_featured === 1,
      hidden: dto.flags.is_hidden === 1,
      tags: dto.tags,
    },
  };
}

function toNaiveDto(form: OfferForm): OfferDto {
  return {
    offer_id: form.id,
    title: form.title,
    status: statusToDto[form.status],
    price: { amount_minor: form.price.amount * 100, currency: form.price.currency },
    period: { starts_at: form.startsAt, ends_at: form.endsAt },
    flags: { is_featured: Number(form.featured), is_hidden: Number(form.hidden) },
    tags: [...form.tags],
  };
}

/**
 * Наивный маппер — типичные ошибки для сравнения: деньги всегда ×100 без округления, справочник
 * не читается, неизвестный статус тихо становится черновиком, данные не нормализуются.
 */
export function createNaiveOfferMapper(): OfferMapper {
  return { toForm: toNaiveForm, toDto: toNaiveDto };
}
