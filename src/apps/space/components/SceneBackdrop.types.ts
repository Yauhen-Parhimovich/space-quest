import type {
  BackdropAnchor,
  PaintedBackdropProps,
  ProjectPoint,
} from './PaintedBackdrop.types.ts';

export type SceneBackdropProps = {
  /** Нарисованный фон под живой сценой (этап 9.R); без него — только сцена слота. */
  painted?: PaintedBackdropProps;
};

export type SceneBackdropEmits = { 'painted-failed': [] };

export type SceneBackdropSlots = {
  default(): unknown;
  anchor(props: { anchor: BackdropAnchor }): unknown;
  overlay(props: { project: ProjectPoint }): unknown;
};
