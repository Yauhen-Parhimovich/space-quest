import { inject } from 'vue';
import type { InjectionKey } from 'vue';

import type { SpaceContext } from '../model';

export const spaceContextKey: InjectionKey<SpaceContext> = Symbol('space-context');

/** Контекст приложения, переданный в `main.ts` через `app.provide`. */
export function useSpaceContext(): SpaceContext {
  const context = inject(spaceContextKey);
  if (context === undefined) {
    throw new Error('Space context is not provided');
  }
  return context;
}
