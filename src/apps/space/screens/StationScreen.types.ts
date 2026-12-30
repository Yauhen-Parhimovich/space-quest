import type { LabTrack } from '@modules/content';

/** Эксперимент-песочница в панели отсека: id и название. */
type BayExperimentView = { id: string; title: string };

/** Отсек станции: экран отсека, подписи и эксперименты трека с песочницей. */
export type BayView = {
  id: LabTrack;
  path: string;
  code: string;
  title: string;
  lead: string;
  experiments: BayExperimentView[];
};
