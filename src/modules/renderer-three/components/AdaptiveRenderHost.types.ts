import type {
  RenderHostEmits,
  RenderHostProps,
  RenderHostSlots,
  RenderMode,
} from '@modules/renderer';

export type AdaptiveRenderHostProps = RenderHostProps & {
  /** Режим, выбранный приложением (`resolveRenderMode`); при сбое 3D компонент уходит на 2D сам. */
  mode: RenderMode;
};

export type AdaptiveRenderHostEmits = RenderHostEmits;

export type AdaptiveRenderHostSlots = RenderHostSlots;
