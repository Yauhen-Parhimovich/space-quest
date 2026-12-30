import type { LabTrack } from '@modules/content';

export type StationBayScreenProps = { track: LabTrack };

/** Карточка эксперимента отсека: id, название, кратко и переход в песочницу. */
export type BayCardView = {
  id: string;
  title: string;
  summary: string;
  path: string;
};
