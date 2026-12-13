import { MISSION_LAB_ROOM, MISSION_ROOMS } from './mission.constants.ts';
import type { MissionRoom } from './mission.types.ts';

/** Комната миссии кейса: своя из реестра, иначе общая лаборатория. */
export function getMissionRoom(caseId: string): MissionRoom {
  return MISSION_ROOMS[caseId] ?? MISSION_LAB_ROOM;
}
