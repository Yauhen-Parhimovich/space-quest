import type { QualityPreset } from '@modules/renderer';

import type { ProjectPoint } from '../components';
import type { CaseHologram } from './hologram';
import type { MissionLayer } from './mission.enums.ts';
import type { CoreFrame } from './mission.types.ts';

export type MissionHologramProps = {
  hologram: CaseHologram;
  /** Кадр голограммы на комнате (`getHologramFrame`). */
  frame: CoreFrame;
  /** Выбранный слой: его узел светится. */
  layer: MissionLayer;
  /** Перевод точки кадра в пиксели области фона (слот `overlay` нарисованного фона). */
  project: ProjectPoint;
  /** Живая голограмма; без анимации (2D, low, reduced motion) — статичный кадр. */
  animated: boolean;
  /** Набор качества: на `low` — лёгкий файл. */
  quality: QualityPreset;
  /** Доступное имя картинки. */
  alt: string;
  /** id строки «что вы видите» в шапке миссии — описание картинки. */
  describedBy?: string | undefined;
};
