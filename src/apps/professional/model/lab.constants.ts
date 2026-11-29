import { Tone } from '@shared/ui/model';
import { WorkspaceTab } from '@modules/lab';

import { LabEntryStatus, LabFilter } from './lab.enums.ts';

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
