import type { LabEntry } from '~/model';

export type CaseExploreProps = {
  /** Работающие песочницы кейса — тот же список, что в боковой панели. */
  sandboxes: LabEntry[];
  /** Локализованный путь раздела лаборатории. */
  labsTo: string;
};
