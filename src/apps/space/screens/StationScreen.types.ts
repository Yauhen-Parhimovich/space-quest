import type { LabTrack } from '@modules/content';

/** Эксперимент в панели отсека: id, название и пометка «песочница» / «план». */
export type BayExperimentView = { id: string; title: string; tag: string; hasDemo: boolean };

/** Отсек станции: экран отсека, подписи, эксперименты трека и сколько из них с песочницей. */
export type BayView = {
  id: LabTrack;
  path: string;
  code: string;
  title: string;
  lead: string;
  experiments: BayExperimentView[];
  sandboxes: number;
};
