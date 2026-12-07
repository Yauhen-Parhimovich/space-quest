import type { FocusFraming, FramePoint } from '@modules/renderer-three';

import {
  buildClientPathCore,
  buildGenerationsCore,
  buildIterationSpiralCore,
  buildMetadataInterpreterCore,
  buildMigrationFrontCore,
  buildModelGatewayCore,
  buildReuseNetworkCore,
  buildRuleTiersCore,
  buildScreenTimeClockCore,
  buildSingleSourceCore,
} from './cores';
import type { CoreFrame, MissionCoreRegistry } from './mission.types.ts';

/**
 * Стеклянный цилиндр лаборатории на фоне `room-lab` (концепт G). Пока нет `lab-empty.png`, его
 * нарисованное ядро гасится затемнением, как «пустой цилиндр» на доске 23:390; с пустым фоном
 * затемнение можно снять.
 */
export const MISSION_CYLINDER_FRAME: CoreFrame = {
  from: { u: 0.388, v: 0.05 },
  to: { u: 0.616, v: 0.56 },
};

/** Поле голо-ядра (300×400) внутри цилиндра: отступы как на доске 23:390. */
export const MISSION_CORE_FRAME: CoreFrame = {
  from: { u: 0.4, v: 0.072 },
  to: { u: 0.604, v: 0.545 },
};

/** Мобильный кадр (макет 1:51): цилиндр по центру между шапкой и нижней панелью слоя. */
export const MISSION_PORTRAIT_FRAMING: FocusFraming = { at: { u: 0.5, v: 0.4 }, zoom: 1 };

/** Центр ядра — точка фокуса мобильного кадра. */
export const MISSION_CORE_FOCUS: FramePoint = { u: 0.5, v: 0.3 };

/** Время статичного кадра ядра (2D, low, reduced motion), с. */
export const CORE_STATIC_TIME = 0;

/**
 * Реестр голо-ядер по id кейса (доска 23:390): у каждого кейса своя метафора его сути. Кейс без
 * ядра показывает нарисованное ядро фона.
 */
export const MISSION_CORES: MissionCoreRegistry = {
  'G-01': buildModelGatewayCore,
  'G-02': buildRuleTiersCore,
  'G-03': buildMetadataInterpreterCore,
  'G-04': buildMigrationFrontCore,
  'G-05': buildReuseNetworkCore,
  'G-06': buildGenerationsCore,
  'H-01': buildIterationSpiralCore,
  'H-02': buildClientPathCore,
  'H-03': buildScreenTimeClockCore,
  'H-04': buildSingleSourceCore,
};
