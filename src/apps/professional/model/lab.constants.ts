import { Tone } from '@shared/ui/model';
import { WorkspaceTab } from '@modules/lab';

import { LabDemo, LabEntryStatus, LabFilter } from './lab.enums.ts';

/** Реализованные песочницы в порядке показа — как избранные кейсы: G-02, затем G-01. */
export const LAB_DEMOS: readonly LabDemo[] = [LabDemo.PLAN_FORM, LabDemo.API_ADAPTER];

/** Кейсы, которые иллюстрируют песочницы (KB G-01/G-02, раздел «Песочница»). */
export const LAB_DEMO_CASES: Readonly<Record<LabDemo, string>> = {
  [LabDemo.PLAN_FORM]: 'G-02',
  [LabDemo.API_ADAPTER]: 'G-01',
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
