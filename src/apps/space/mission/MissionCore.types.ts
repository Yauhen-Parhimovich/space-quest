import type { ProjectPoint } from '../components';
import type { MissionLayer } from './mission.enums.ts';
import type { MissionRoom } from './mission.types.ts';

export type MissionCoreProps = {
  /** id кейса: по нему реестр выбирает ядро. */
  caseId: string;
  /** Комната миссии: где на фоне поле ядра, затемнение цилиндра и тень. */
  room: MissionRoom;
  layer: MissionLayer;
  /** Перевод точки кадра в пиксели области фона (слот `overlay` нарисованного фона). */
  project: ProjectPoint;
  /** Живое ядро; без анимации (2D, low, reduced motion) — статичный кадр. */
  animated: boolean;
};
