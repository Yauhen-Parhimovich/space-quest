/**
 * Закрытые наборы значений каталога проектов в виде const-object enum (`erasableSyntaxOnly`
 * исключает TypeScript `enum`).
 */

import { CaseKind, ProjectStage } from '@modules/content';

type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Фильтр каталога; помимо `all` каждое значение — вид кейса, хранится в query `kind`. */
export const CaseFilter = {
  ALL: 'all',
  ENGINEERING: CaseKind.ENGINEERING,
  INDEPENDENT: CaseKind.INDEPENDENT,
} as const;
export type CaseFilter = ValueOf<typeof CaseFilter>;

/** Публичный статус кейса: коммерческий опыт или стадия личного проекта. */
export const CaseStatus = {
  COMMERCIAL: 'commercial',
  MVP: ProjectStage.MVP,
  PROTOTYPE: ProjectStage.PROTOTYPE,
  IN_PROGRESS: ProjectStage.IN_PROGRESS,
} as const;
export type CaseStatus = ValueOf<typeof CaseStatus>;
