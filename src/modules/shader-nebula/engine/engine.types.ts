import type { NebulaFrame } from '../model';

export type NebulaRenderer = {
  draw: (frame: NebulaFrame) => void;
  /** Освобождает контекст: браузер держит ограниченное число живых. */
  dispose: () => void;
};
