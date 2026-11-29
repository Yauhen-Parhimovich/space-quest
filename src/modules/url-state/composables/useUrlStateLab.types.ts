import type { Ref } from 'vue';

import type { ExperimentController } from '@modules/lab';

import type { HistoryState, ListState, QueryProblem, UrlStateOutput } from '../model';

/** Песочница URL State: эксперимент плюс навигация, которую ведёт браузер. */
export type UrlStateLab = {
  experiment: ExperimentController<ListState, UrlStateOutput>;
  history: Readonly<Ref<HistoryState>>;
  /** Проблемы разбора последней открытой ссылки. */
  problems: Readonly<Ref<readonly QueryProblem[]>>;
  handleControlChange: (id: string, value: unknown) => void;
  handleFixtureSelect: (id: string) => void;
  handleReset: () => void;
  handleBack: () => void;
  handleForward: () => void;
  handleOpenLink: (link: string) => void;
};
