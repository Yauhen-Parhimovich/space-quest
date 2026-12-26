import { getPublishedLabs } from '@modules/content';
import type { CaseStudy } from '@modules/content';

import { findSector } from '../model';
import { getSectorPath } from '../scene';
import { LAYER_KEYS, MISSION_LAB_ROOM, MISSION_ROOMS } from './mission.constants.ts';
import { MissionLayer } from './mission.enums.ts';
import type { SpaceContext, SpaceTexts } from '../model';
import type { MissionLayerView, MissionRoom, MissionView } from './mission.types.ts';

/** Комната миссии кейса: своя из реестра, иначе общая лаборатория. */
export function getMissionRoom(caseId: string): MissionRoom {
  return MISSION_ROOMS[caseId] ?? MISSION_LAB_ROOM;
}

/** Слой по порядковому номеру в ряду: «Слой 2 · Инженерная глубина»; челлендж — «⚑ Челлендж». */
export function buildMissionLayer(
  texts: SpaceTexts,
  layerId: MissionLayer,
  index: number,
): MissionLayerView {
  const name = texts.mission.layers[layerId];
  if (layerId === MissionLayer.CHALLENGE) {
    return {
      id: layerId,
      tag: name,
      name: texts.mission.challengeHint,
      subtitle: texts.mission.challengeHint,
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
    brief: [
      { id: 'problem', label: texts.mission.problem, text: brief.problem },
      { id: 'decision', label: texts.mission.decision, text: brief.decision },
      { id: 'outcome', label: texts.mission.outcome, text: brief.outcome },
    ],
    context: engineering.context,
    stack: source.stack,
    tradeoffs: engineering.tradeoffs,
    claims: engineering.claims.map((claim, index) => ({
      id: `${index}`,
      statement: claim.statement,
      note: claim.note,
      status: texts.mission.status[claim.status],
    })),
    sector: {
      title: sectorTitle,
      back: `${texts.mission.toSystem} ${sectorTitle}`,
      path: getSectorPath(explore.sectorId),
    },
    // Запланированные эксперименты публично не показываются — в списке только опубликованные.
    labs: explore.labIds.flatMap((labId) => {
      const lab = getPublishedLabs(content.labs).find((item) => item.id === labId);
      return lab ? [{ id: lab.id, title: lab.title }] : [];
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
