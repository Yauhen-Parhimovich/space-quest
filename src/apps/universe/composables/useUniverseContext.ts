import { inject } from 'vue';
import type { InjectionKey } from 'vue';

import type { UniverseContext } from '../model';

export const universeContextKey: InjectionKey<UniverseContext> = Symbol('universe-context');

/** Контекст приложения, переданный в `main.ts` через `app.provide`. */
export function useUniverseContext(): UniverseContext {
  const context = inject(universeContextKey);
  if (context === undefined) {
    throw new Error('Universe context is not provided');
  }
  return context;
}
