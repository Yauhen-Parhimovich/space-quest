import type { Ref } from 'vue';

import type { ExperimentDefinition, ExperimentInput, ExperimentSnapshot } from '../model';

/** Реактивная обёртка над сессией эксперимента. */
export type ExperimentController<TInput extends ExperimentInput, TOutput> = {
  definition: ExperimentDefinition<TInput, TOutput>;
  /** Текущий неизменяемый снимок; меняется целиком на каждое действие. */
  snapshot: Readonly<Ref<ExperimentSnapshot<TInput, TOutput>>>;
  setControl: (id: string, value: unknown) => boolean;
  loadFixture: (id: string) => boolean;
  reset: () => void;
};
