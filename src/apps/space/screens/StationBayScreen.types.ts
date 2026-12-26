import type { LabTrack } from '@modules/content';

import type { BayFilter } from '../model';

export type StationBayScreenProps = { track: LabTrack };

/** Карточка эксперимента отсека: id, пометка, название, кратко и переход в песочницу. */
export type BayCardView = {
  id: string;
  title: string;
  summary: string;
  path: string;
  hasDemo: boolean;
  tag: string;
};

/** Кнопка фильтра: полная подпись, короткая (мобильный) и число экспериментов. */
export type BayFilterView = {
  id: BayFilter;
  label: string;
  shortLabel: string;
  count: number;
  pressed: boolean;
};
