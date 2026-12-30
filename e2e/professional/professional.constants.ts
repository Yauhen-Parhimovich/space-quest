import contentEn from '@modules/content/generated/en.json' with { type: 'json' };
import contentRu from '@modules/content/generated/ru.json' with { type: 'json' };
import { LAB_DEMO_META_LABELS } from '@modules/lab-demo-meta/components/LabDemoMeta.constants.ts';
import {
  ASYNC_RACE_PREVIEW_LABELS,
  ASYNC_RACE_TEXTS,
} from '@modules/lab-demos/components/LabAsyncRaceDemo.constants.ts';
import {
  CONTRACT_DRIFT_PREVIEW_LABELS,
  CONTRACT_DRIFT_TEXTS,
} from '@modules/lab-demos/components/LabContractDriftDemo.constants.ts';
import {
  MAPPER_PREVIEW_LABELS,
  MAPPER_TEXTS,
} from '@modules/lab-demos/components/LabMapperDemo.constants.ts';
import { MATRIX_EDITOR_LABELS } from '@modules/lab-demos/components/LabMatrixDemo.constants.ts';
import {
  NEBULA_PREVIEW_LABELS,
  NEBULA_TEXTS,
} from '@modules/lab-demos/components/LabNebulaDemo.constants.ts';
import { PLAN_FORM_PRESENTATION } from '@modules/lab-demos/components/LabPlanFormDemo.constants.ts';
import { URL_STATE_PREVIEW_LABELS } from '@modules/lab-demos/components/LabUrlStateDemo.constants.ts';
import {
  WIDGET_PREVIEW_LABELS,
  WIDGET_TEXTS,
} from '@modules/lab-demos/components/LabWidgetDemo.constants.ts';
import en from '@apps/professional/i18n/locales/en.json' with { type: 'json' };
import ru from '@apps/professional/i18n/locales/ru.json' with { type: 'json' };

/**
 * Строки Professional для селекторов e2e — из словарей приложения, а не копией: правка текста
 * не ломает тесты. Данные кейсов, опыта и компетенций — из сгенерированного контента; находить
 * записи по id и slug помогают геттеры `professional.utils.ts`.
 */
export const TEXTS = ru;
export const TEXTS_EN = en;
export const CONTENT = contentRu;
export const CONTENT_EN = contentEn;

/**
 * Словари песочниц лаборатории. Файлы берутся напрямую, мимо `index.ts`: публичный API
 * `lab-demos` тянет Vue-компоненты.
 */
export const LAB_TEXTS = {
  asyncRace: { ...ASYNC_RACE_TEXTS.ru, preview: ASYNC_RACE_PREVIEW_LABELS.ru },
  contractDrift: { ...CONTRACT_DRIFT_TEXTS.ru, preview: CONTRACT_DRIFT_PREVIEW_LABELS.ru },
  mapper: { ...MAPPER_TEXTS.ru, preview: MAPPER_PREVIEW_LABELS.ru },
  meta: LAB_DEMO_META_LABELS.ru,
  matrix: MATRIX_EDITOR_LABELS.ru,
  nebula: { ...NEBULA_TEXTS.ru, preview: NEBULA_PREVIEW_LABELS.ru },
  planForm: PLAN_FORM_PRESENTATION.ru,
  urlState: URL_STATE_PREVIEW_LABELS.ru,
  widget: { ...WIDGET_TEXTS.ru, preview: WIDGET_PREVIEW_LABELS.ru },
} as const;
