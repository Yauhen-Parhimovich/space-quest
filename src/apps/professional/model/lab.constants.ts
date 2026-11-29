import { Tone } from '@shared/ui/model';
import { WorkspaceTab } from '@modules/lab';

import { LabDemo, LabEntryStatus, LabFilter } from './lab.enums.ts';

/**
 * Реализованные песочницы в порядке показа: сначала кейсы, как избранные (G-02, G-01), затем
 * эксперименты Engineering Lab.
 */
export const LAB_DEMOS: readonly LabDemo[] = [
  LabDemo.PLAN_FORM,
  LabDemo.API_ADAPTER,
  LabDemo.CONTRACT_DRIFT,
  LabDemo.ASYNC_RACE,
  LabDemo.MAPPER,
  LabDemo.WIDGET,
  LabDemo.URL_STATE,
  LabDemo.MATRIX,
];

/**
 * Запись контента, которую показывает песочница: кейс (KB G-01/G-02, раздел «Песочница») или
 * эксперимент Engineering Lab (KB G.7).
 */
export const LAB_DEMO_SOURCES: Readonly<Record<LabDemo, string>> = {
  [LabDemo.PLAN_FORM]: 'G-02',
  [LabDemo.API_ADAPTER]: 'G-01',
  [LabDemo.CONTRACT_DRIFT]: 'L01',
  [LabDemo.ASYNC_RACE]: 'L02',
  [LabDemo.MAPPER]: 'L03',
  [LabDemo.WIDGET]: 'L06',
  [LabDemo.URL_STATE]: 'L04',
  [LabDemo.MATRIX]: 'L09',
};

/** Фильтры в порядке показа. */
export const LAB_FILTERS: readonly LabFilter[] = [LabFilter.ALL, LabFilter.DEMO, LabFilter.PLANNED];

/** Ключ query, хранящий фильтр каталога в URL. */
export const LAB_QUERY = { STATUS: 'status' } as const;

/** Тон бейджа статуса записи; смысл всегда несёт текст бейджа. */
export const LAB_STATUS_TONE: Readonly<Record<LabEntryStatus, Tone>> = {
  [LabEntryStatus.DEMO]: Tone.ACCENT,
  [LabEntryStatus.PLANNED]: Tone.PLANNED,
};

/** Вкладки воркспейса, доступные по hash страницы эксперимента (`/lab/foo#code`). */
export const LAB_WORKSPACE_TABS: readonly WorkspaceTab[] = [
  WorkspaceTab.DEMO,
  WorkspaceTab.CODE,
  WorkspaceTab.STORY,
];
