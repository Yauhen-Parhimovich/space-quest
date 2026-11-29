import { onScopeDispose, shallowReadonly, shallowRef } from 'vue';

import { createExperimentSession } from '../core';
import type { ExperimentDefinition, ExperimentInput } from '../model';
import type { ExperimentController } from './useExperiment.types.ts';

/**
 * Связывает фреймворк-независимую сессию с Vue: снимок лежит в `shallowRef` и заменяется на
 * каждое действие, подписка снимается вместе с областью эффектов (компонентом).
 */
export function useExperiment<TInput extends ExperimentInput, TOutput>(
  definition: ExperimentDefinition<TInput, TOutput>,
): ExperimentController<TInput, TOutput> {
  const session = createExperimentSession(definition);
  const snapshot = shallowRef(session.getSnapshot());
  const unsubscribe = session.subscribe((next) => {
    snapshot.value = next;
  });

  onScopeDispose(unsubscribe);

  return {
    definition,
    snapshot: shallowReadonly(snapshot),
    setControl: session.setControl,
    loadFixture: session.loadFixture,
    reset: session.reset,
  };
}
