import type { ProjectPoint } from '../components';
import type { MissionLayer } from './mission.enums.ts';

export type MissionCoreProps = {
  /** id кейса: по нему реестр выбирает ядро. */
  caseId: string;
  layer: MissionLayer;
  /** Перевод точки кадра в пиксели области фона (слот `overlay` нарисованного фона). */
  project: ProjectPoint;
  /** Живое ядро; без анимации (2D, low, reduced motion) — статичный кадр. */
  animated: boolean;
};
