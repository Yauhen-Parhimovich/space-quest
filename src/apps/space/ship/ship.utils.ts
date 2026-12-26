import { buildChaseSystems } from '../chase';
import { ScanTargetKind } from '../flight';
import { buildProfessionalUrl, findSector, getProfessionalPath, RouteName } from '../model';
import { buildFlightScene, getSectorPath } from '../scene';
import type { FlightSystem, FlightVector, ScanTarget } from '../flight';
import type { SpaceContext } from '../model';
import type { ShipReadout, ShipSystems } from './ship.types.ts';

/** Имя системы на карте; неизвестный id — как есть. */
function getSystemName(context: SpaceContext, id: string): string {
  return findSector(context.content, id)?.name ?? id;
}

/** Системы полёта — узлы карты галактики; для камеры и радара — с именами секторов. */
export function buildShipSystems(context: SpaceContext): ShipSystems {
  const scene = buildFlightScene(context.content.sectors);
  const flight: FlightSystem[] = scene.nodes.map((node) => ({
    id: node.id,
    position: { x: node.position.x, y: node.position.y },
  }));
  const chase = buildChaseSystems(flight, (id) => getSystemName(context, id));
  return { flight, chase };
}

/**
 * Строка для скринридера и HUD: куда летим, у какой системы стоим, иначе подсказка стыковки с
 * системой рядом; иначе пусто.
 */
export function getShipStatus(
  context: SpaceContext,
  courseId?: string,
  arrivedId?: string,
  dockId?: string,
): string {
  const { content, texts } = context;
  const course = courseId === undefined ? undefined : findSector(content, courseId);
  if (course !== undefined) {
    return `${texts.ship.courseActive} ${course.name}`;
  }
  const arrived = arrivedId === undefined ? undefined : findSector(content, arrivedId);
  if (arrived !== undefined) {
    return `${texts.ship.arrived} ${arrived.name}`;
  }
  const dock = dockId === undefined ? undefined : findSector(content, dockId);
  return dock === undefined ? '' : `${texts.ship.dockReady} ${dock.name}`;
}

/** Строка метки корабля: курс с расстоянием, иначе статус или «Свободный полёт». */
export function getShipTag(
  context: SpaceContext,
  position: FlightVector,
  target: FlightSystem | undefined,
  status: string,
): string {
  const { texts } = context;
  if (target === undefined) {
    return status === '' ? texts.ship.freeFlight : status;
  }
  const distance = Math.hypot(target.position.x - position.x, target.position.y - position.y);
  const name = getSystemName(context, target.id);
  return `${texts.ship.tagCourse} ${name} · ${(distance * 10).toFixed(1)} ${texts.ship.distanceUnit}`;
}

/** Сводка «Радара»: статус, иначе ближайшая система. */
export function getRadarSummary(context: SpaceContext, status: string, nearestId?: string): string {
  if (status !== '' || nearestId === undefined) {
    return status;
  }
  return `${context.texts.ship.nearest} ${getSystemName(context, nearestId)}`;
}

/** «Данные сканера»: до скана — подсказка, после — система со ссылками, глубокий космос или пусто. */
export function buildShipReadout(context: SpaceContext, target?: ScanTarget): ShipReadout {
  const { content, texts, locale, professionalUrl } = context;
  const { scan: scanTexts } = texts.ship;
  const eyebrow = scanTexts.eyebrow;
  const empty = { path: undefined, professionalHref: undefined };
  if (target === undefined) {
    return { info: { eyebrow, title: scanTexts.idleTitle, lead: scanTexts.idleText }, ...empty };
  }
  if (target.kind === ScanTargetKind.DEEP_SPACE) {
    const info = { eyebrow, title: scanTexts.deepSpaceTitle, lead: scanTexts.deepSpaceText };
    return { info, ...empty };
  }
  const sector = target.kind === ScanTargetKind.SYSTEM ? findSector(content, target.id) : undefined;
  if (sector === undefined) {
    return { info: { eyebrow, title: scanTexts.emptyTitle, lead: scanTexts.emptyText }, ...empty };
  }
  const professionalPath = getProfessionalPath({ name: RouteName.SECTOR, id: sector.id }, content);
  return {
    info: {
      eyebrow: `${eyebrow} / ${sector.topic}`,
      title: sector.name,
      lead: sector.summary,
      status: scanTexts.inRange,
    },
    path: getSectorPath(sector.id),
    professionalHref:
      sector.professionalSection === undefined
        ? undefined
        : buildProfessionalUrl(professionalUrl, locale, professionalPath),
  };
}
