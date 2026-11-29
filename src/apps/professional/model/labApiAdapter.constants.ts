import type { ApiAdapterPreviewLabels, ApiAdapterTexts } from '@modules/api-adapter';
import type { Locale } from '@modules/content';
import type { ExperimentPresentation } from '@modules/lab';

/** Тексты песочницы API Adapter Studio; типизированы контрактом модуля, как в `labPlanForm`. */
export const API_ADAPTER_TEXTS: Readonly<Record<Locale, ApiAdapterTexts>> = {
  ru: {
    fields: {
      variant: { label: 'Входящий payload' },
      target: { label: 'Контракт запроса' },
      editing: { label: 'Режим редактирования' },
      category: { label: 'Категория' },
      quantity: { label: 'Количество', hint: '0 снимает лимит' },
    },
    variants: {
      v1: 'Mock API v1',
      v2: 'Mock API v2',
      damaged: 'Повреждённый payload',
      'v2-daily': 'API v2, количество в день',
    },
    contracts: { v1: 'API v1', v2: 'API v2' },
    fixtures: {
      v1: { label: 'API v1' },
      v2: { label: 'API v2', description: 'Другая форма, та же доменная модель.' },
      damaged: { label: 'Повреждённый payload', description: 'Парсер его отклоняет.' },
      'semantic-drift': {
        label: 'Изменённая семантика',
        description: 'Форма валидна, но количество теперь означает «в день».',
      },
      edit: { label: 'Изменить и отправить как v1', description: 'Читаем v2, пишем v1.' },
    },
    issues: {
      'payload-invalid': 'Payload не соответствует контракту',
      'semantics-unsupported': 'Адаптер не может перевести изменённый смысл',
      'edit-unavailable': 'Без доменной модели редактировать нечего.',
    },
  },
  en: {
    fields: {
      variant: { label: 'Incoming payload' },
      target: { label: 'Request contract' },
      editing: { label: 'Edit mode' },
      category: { label: 'Category' },
      quantity: { label: 'Quantity', hint: '0 removes the limit' },
    },
    variants: {
      v1: 'Mock API v1',
      v2: 'Mock API v2',
      damaged: 'Damaged payload',
      'v2-daily': 'API v2, daily quantity',
    },
    contracts: { v1: 'API v1', v2: 'API v2' },
    fixtures: {
      v1: { label: 'API v1' },
      v2: { label: 'API v2', description: 'Another shape, the same domain model.' },
      damaged: { label: 'Damaged payload', description: 'Rejected by the parser.' },
      'semantic-drift': {
        label: 'Changed semantics',
        description: 'Valid shape, but the quantity now means per day.',
      },
      edit: { label: 'Edit and send as v1', description: 'Read v2, write v1.' },
    },
    issues: {
      'payload-invalid': 'The payload does not match the contract',
      'semantics-unsupported': 'The adapter cannot translate the changed meaning',
      'edit-unavailable': 'Nothing to edit without a domain model.',
    },
  },
};

export const API_ADAPTER_PREVIEW_LABELS: Readonly<Record<Locale, ApiAdapterPreviewLabels>> = {
  ru: {
    pipeline: 'Слои адаптера',
    layers: {
      transport: 'Транспорт',
      parser: 'Парсер',
      adapter: 'Адаптер',
      domain: 'Домен',
      view: 'Представление',
      request: 'Запрос',
    },
    states: {
      stable: 'Без изменений',
      changed: 'Изменён',
      failed: 'Ошибка',
      revise: 'Нужна доработка',
      skipped: 'Пропущен',
    },
    stable: 'Доменная модель та же',
    failures: {
      parse: 'Невалидный payload: ничего не отображается',
      semantics: 'Изменилась семантика: адаптера недостаточно',
    },
    transport: 'Транспорт',
    domain: 'Доменная модель',
    table: 'Лимиты',
    category: 'Категория',
    quantity: 'Количество',
    edited: 'изменено',
    noData: 'Нет доменной модели — таблица и запрос не строятся.',
    request: 'Запрос',
  },
  en: {
    pipeline: 'Adapter layers',
    layers: {
      transport: 'Transport',
      parser: 'Parser',
      adapter: 'Adapter',
      domain: 'Domain',
      view: 'View',
      request: 'Request',
    },
    states: {
      stable: 'Stable',
      changed: 'Changed',
      failed: 'Failed',
      revise: 'Needs revision',
      skipped: 'Skipped',
    },
    stable: 'The domain model is the same',
    failures: {
      parse: 'Invalid payload: nothing is rendered',
      semantics: 'Changed semantics: an adapter is not enough',
    },
    transport: 'Transport',
    domain: 'Domain model',
    table: 'Limits',
    category: 'Category',
    quantity: 'Quantity',
    edited: 'edited',
    noData: 'No domain model — the table and the request are not built.',
    request: 'Request',
  },
};

const ADAPTER_SOURCE = {
  id: 'adapter',
  label: 'adapter.utils.ts',
  code: [
    'const parsed = v.safeParse(AllocationV2Schema, payload);',
    'return parsed.success ? fromV2(parsed.output) : toParseFailure(parsed.issues);',
  ].join('\n'),
};

export const API_ADAPTER_PRESENTATION: Readonly<Record<Locale, ExperimentPresentation>> = {
  ru: {
    title: 'API Adapter Studio',
    task: 'Переключите v1 и v2: таблица не меняется. Затем сломайте payload.',
    story: [
      'Транспортные DTO, доменная модель и представление — разные типы.',
      'Смена контракта затрагивает парсер и адаптер; смена смысла в адаптер уже не помещается.',
    ],
    sources: [ADAPTER_SOURCE],
  },
  en: {
    title: 'API Adapter Studio',
    task: 'Switch v1 and v2: the table stays the same. Then break the payload.',
    story: [
      'Transport DTOs, the domain model and the view are separate types.',
      'A contract change touches the parser and the adapter; a change of meaning does not fit there.',
    ],
    sources: [ADAPTER_SOURCE],
  },
};
