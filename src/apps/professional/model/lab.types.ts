import type { LabDemo } from '@modules/lab-demos';

import type { LabEntryStatus } from './lab.enums.ts';

/**
 * Запись каталога лаборатории — работающая песочница инженерного кейса (`G-xx`) или эксперимента
 * Engineering Lab (`Lxx`).
 */
export type LabEntry = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  status: LabEntryStatus;
  demo: LabDemo;
  /** Slug кейса, который иллюстрирует песочница; у экспериментов Engineering Lab его нет. */
  caseSlug?: string;
};
