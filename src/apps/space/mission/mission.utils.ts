import { getPublishedLabs } from '@modules/content';
import { BackdropSlot } from '@modules/space-assets';
import type { CaseStudy } from '@modules/content';
import type { SpaceBackdrop } from '@modules/space-assets';

import { ChallengeKind } from '../challenge';
import { findSector, getLabPath } from '../model';
import { buildSlotMarks, getSectorPath } from '../scene';
import { findCaseHologram, getHologramFrame, LabelSide, toRoomPoint } from './hologram';
import { LABEL_FLIP_U, LAYER_KEYS, MISSION_LAB_ROOM, MISSION_ROOMS } from './mission.constants.ts';
import { MissionLayer } from './mission.enums.ts';
import type { SpaceContext, SpaceTexts } from '../model';
import type { CaseHologram } from './hologram';
import type { LayerMark, MissionLayerView, MissionRoom, MissionView } from './mission.types.ts';

/** Комната миссии кейса: своя из реестра, иначе общая лаборатория. */
export function getMissionRoom(caseId: string): MissionRoom {
  return MISSION_ROOMS[caseId] ?? MISSION_LAB_ROOM;
}

/**
 * Метки слоёв на сцене: у слоя с узлом голограммы — на узле, подпись с его стороны; иначе — на
 * пульте комнаты (точки `LAYER` фона), подпись слева у правого края кадра (`LABEL_FLIP_U`).
 */
export function buildLayerMarks(
  ids: readonly MissionLayer[],
  backdrop: SpaceBackdrop | undefined,
  hologram?: CaseHologram,
): LayerMark[] {
  const slots = buildSlotMarks(ids, BackdropSlot.LAYER, backdrop);
  const frame = hologram && backdrop ? getHologramFrame(hologram, backdrop.size) : undefined;
  return ids.map((id) => {
    const node = hologram?.nodes[id];
    if (node && frame) {
      const start = node.side === LabelSide.START;
      return { id, point: toRoomPoint(frame, node.at), start, beside: true };
    }
    const point = slots.find((mark) => mark.id === id)?.point;
    const start = Boolean(point && point.u > LABEL_FLIP_U);
    return point ? { id, point, start, beside: false } : { id, start, beside: false };
  });
}

/** Слой по порядковому номеру в ряду: «Слой 2 · Инженерная глубина»; челлендж — «⚑ Челлендж». */
export function buildMissionLayer(
  texts: SpaceTexts,
  layerId: MissionLayer,
  index: number,
  challengeKind: ChallengeKind = ChallengeKind.TRADEOFF,
): MissionLayerView {
  const name = texts.mission.layers[layerId];
  if (layerId === MissionLayer.CHALLENGE) {
    return {
      id: layerId,
      tag: name,
      name: texts.mission.challengeHint[challengeKind],
      subtitle: texts.mission.challengeHint[challengeKind],
      chip: `⚑ ${name}`,
    };
  }
  const number = index + 1;
  return {
    id: layerId,
    tag: `${texts.mission.layerTag} ${number}`,
    name,
    subtitle: name,
    chip: `${number} · ${name}`,
  };
}

/** Вид миссии из кейса: шапка с сектором, бриф, инженерная глубина и лаборатории кейса. */
export function buildMissionView(context: SpaceContext, source: CaseStudy): MissionView {
  const { content, texts } = context;
  const { brief, engineering, explore } = source;
  const sector = findSector(content, explore.sectorId);
  const sectorTitle = sector?.name ?? explore.sectorId;
  const sectorTopic = sector ? ` · ${sector.topic}` : '';
  return {
    id: source.id,
    label: source.label,
    header: {
      eyebrow: `${texts.mission.eyebrow} / ${sectorTitle}${sectorTopic} / ${source.id}`,
      title: source.title,
      lead: source.summary,
    },
    // Строка описывает картинку: у кейса без голограммы её нет.
    hologram: findCaseHologram(source.id) ? (source.hologram ?? '') : '',
    brief: [
      { id: 'problem', label: texts.mission.problem, text: brief.problem },
      { id: 'decision', label: texts.mission.decision, text: brief.decision },
      { id: 'outcome', label: texts.mission.outcome, text: brief.outcome },
    ],
    contribution: [engineering.contribution.role, ...engineering.contribution.boundaries],
    context: engineering.context ?? '',
    stack: source.stack,
    tradeoffs: engineering.tradeoffs,
    claims: engineering.claims.map((claim, index) => ({
      id: `${index}`,
      statement: claim.statement,
      note: claim.note,
    })),
    sector: {
      title: sectorTitle,
      back: `${texts.mission.toSystem} ${sectorTitle}`,
      path: getSectorPath(explore.sectorId),
    },
    // Запланированные эксперименты публично не показываются — в списке только опубликованные.
    labs: explore.labIds.flatMap((labId) => {
      const lab = getPublishedLabs(content.labs).find((item) => item.id === labId);
      return lab ? [{ id: lab.id, title: lab.title, path: getLabPath(lab.id) }] : [];
    }),
  };
}

/** Слой по клавише 1–3; не в полях ввода и не с модификаторами — тогда `undefined`. */
export function getKeyLayer(event: KeyboardEvent): MissionLayer | undefined {
  const target = event.target;
  const isField =
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
  if (isField || event.altKey || event.ctrlKey || event.metaKey) {
    return undefined;
  }
  return LAYER_KEYS[event.key];
}
