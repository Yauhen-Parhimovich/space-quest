import type { FocusFraming, FramePoint } from '@modules/renderer-three';

import CoreRuleTiers from './CoreRuleTiers.vue';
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
 * Реестр голо-ядер по id кейса (доска 23:390). Остальные 9 ядер — шаг 9.R8b; кейс без ядра
 * показывает нарисованное ядро фона.
 */
export const MISSION_CORES: MissionCoreRegistry = {
  'G-02': CoreRuleTiers,
};
