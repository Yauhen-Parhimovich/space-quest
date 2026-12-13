import { RoomBackdrop } from '@modules/space-assets';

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
import type { MissionCoreRegistry, MissionRoom, MissionRoomRegistry } from './mission.types.ts';

/**
 * Общая лаборатория (концепт G, фон `room-lab`) — комната кейса без своей. Нарисованное ядро
 * в её стеклянном цилиндре гасится затемнением `glass`, как «пустой цилиндр» на доске 23:390;
 * поле ядра — внутри цилиндра с отступами доски. Мобильный кадр (макет 1:51): цилиндр по центру
 * между шапкой и нижней панелью слоя, фокус — центр ядра.
 */
export const MISSION_LAB_ROOM: MissionRoom = {
  backdrop: RoomBackdrop.LAB,
  core: { from: { u: 0.4, v: 0.072 }, to: { u: 0.604, v: 0.545 } },
  glass: { from: { u: 0.388, v: 0.05 }, to: { u: 0.616, v: 0.56 } },
  focus: { u: 0.5, v: 0.3 },
  portraitFraming: { at: { u: 0.5, v: 0.4 }, zoom: 1 },
};

/**
 * Свои лаборатории кейсов (9.R15, `space-prompts.md` §4): фон, поле ядра над эмиттером комнаты
 * и кадр. Заполняется по мере готовности картинок; остальные кейсы — в общей лаборатории.
 */
export const MISSION_ROOMS: MissionRoomRegistry = {};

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
