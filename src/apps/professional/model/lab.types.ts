import type { LabDemo } from '@modules/lab-demos';

import type { LabEntryStatus, LabFilter } from './lab.enums.ts';

/**
 * Запись каталога лаборатории: песочница инженерного кейса (`G-xx`) или эксперимент
 * Engineering Lab (`Lxx`).
 */
export type LabEntry = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: LabEntryStatus;
  /** Есть только у записей со статусом `demo`. */
  demo?: LabDemo;
  /** Slug кейса, который иллюстрирует песочница; у экспериментов Engineering Lab его нет. */
  caseSlug?: string;
};

/** Состояние каталога, живущее в query URL. */
export type LabCatalogueState = { filter: LabFilter };
