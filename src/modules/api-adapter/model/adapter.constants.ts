import { AdapterLayer, ApiContract, PayloadVariant, QuotaPeriod } from './adapter.enums.ts';

/** Порядок слоёв на схеме конвейера. */
export const ADAPTER_LAYERS = [
  AdapterLayer.TRANSPORT,
  AdapterLayer.PARSER,
  AdapterLayer.ADAPTER,
  AdapterLayer.DOMAIN,
  AdapterLayer.VIEW,
  AdapterLayer.REQUEST,
] as const;

/** Категории, доступные в режиме редактирования. */
export const ADAPTER_CATEGORIES = ['A', 'B', 'C'] as const;

/** Диапазон количества в режиме редактирования; 0 удаляет лимит категории. */
export const ADAPTER_QUANTITY_MIN = 0;
export const ADAPTER_QUANTITY_MAX = 99;

/** Контракт, которому должен соответствовать каждый входящий payload. */
export const PAYLOAD_CONTRACTS: Readonly<Record<PayloadVariant, ApiContract>> = {
  [PayloadVariant.V1]: ApiContract.V1,
  [PayloadVariant.V2]: ApiContract.V2,
  [PayloadVariant.DAMAGED]: ApiContract.V2,
  [PayloadVariant.V2_DAILY]: ApiContract.V2,
};

const V2_PAYLOAD = {
  reference: 'DEMO-01',
  title: 'North hub',
  validFrom: '2026-01-01T09:30:00Z',
  groups: { B: { quantity: 12 }, A: { quantity: 5 } },
};

/**
 * Синтетические входящие payload. v1 и v2 описывают одну и ту же запись разной формой;
 * повреждённый не проходит разбор; в `v2-daily` форма валидна, но изменился смысл количества.
 */
export const ADAPTER_PAYLOADS: Readonly<Record<PayloadVariant, unknown>> = {
  [PayloadVariant.V1]: {
    id: 'DEMO-01',
    name: 'North hub',
    valid_from: 1_767_225_600,
    units: [
      { code: 'A', total: 5 },
      { code: 'B', total: 12 },
    ],
  },
  [PayloadVariant.V2]: V2_PAYLOAD,
  [PayloadVariant.DAMAGED]: {
    reference: null,
    title: 'North hub',
    validFrom: 'soon',
    groups: 'n/a',
  },
  [PayloadVariant.V2_DAILY]: { ...V2_PAYLOAD, period: QuotaPeriod.DAILY },
};
