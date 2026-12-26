import { CoreStyle, CoreTone, MissionLayer } from '../mission.enums.ts';
import {
  buildCircle,
  buildEllipse,
  buildPolyline,
  buildPulse,
  toPathData,
} from './coreShape.utils.ts';
import type { CoreShape } from '../mission.types.ts';
import type { CorePoint } from './coreShape.utils.ts';

const hub: CorePoint = { x: 150, y: 185 };

/** Приложения вокруг общего модуля. */
const apps: readonly CorePoint[] = [
  { x: 85, y: 105 },
  { x: 215, y: 105 },
  { x: 85, y: 265 },
  { x: 215, y: 265 },
];

/** Орбита ревью: полуоси, скорость отметок, рад/с. */
const orbit = { x: 100, y: 120, speed: 0.25 };

/** Импульсы по связям, долей длины в секунду; такт пульса плиты шаблона, рад/с. */
const pulseSpeed = 0.5;
const beat = 2;

/** Шестигранник с центром `at` и радиусом `r`. */
function getHexagon(at: CorePoint, r: number): CorePoint[] {
  return Array.from({ length: 6 }, (_, corner) => {
    const angle = Math.PI / 6 + (corner * Math.PI) / 3;
    return { x: at.x + r * Math.cos(angle), y: at.y + r * Math.sin(angle) };
  });
}

/** Отметка ревью на орбите: угол растёт по часовой, отметки разнесены на четверть круга. */
export function getReviewMark(index: number, time: number): CorePoint {
  const angle = orbit.speed * time + (index * Math.PI) / 2 - Math.PI / 4;
  return { x: hub.x + orbit.x * Math.cos(angle), y: hub.y + orbit.y * Math.sin(angle) };
}

/**
 * Ядро G-05 «Сеть переиспользования» (доска 23:390): в центре общий модуль, его копии светятся
 * внутри приложений вокруг, связи — потоки с импульсами от центра. Орбита ревью с отметками
 * обходит всю сеть, внизу пульсирует плита стартового шаблона. На слое 2 подсвечены связи.
 */
export function buildReuseNetworkCore(time: number): CoreShape[] {
  const links = apps.flatMap((app, index) => {
    const d = toPathData([hub, app]);
    return [
      buildPolyline(`link-${index}`, [hub, app], {
        styles: [CoreStyle.DOTTED],
        lit: MissionLayer.ENGINEERING,
      }),
      buildPulse(`link-${index}-pulse`, d, time * pulseSpeed + index / apps.length),
    ];
  });
  const appShapes = apps.flatMap((app, index) => [
    buildPolyline(`app-${index}`, getHexagon(app, 18), { styles: [CoreStyle.FILLED] }, true),
    buildPolyline(
      `app-${index}-copy`,
      getHexagon(app, 7),
      {
        styles: [CoreStyle.SOLID, CoreStyle.GLOW],
      },
      true,
    ),
  ]);
  const core = [
    buildPolyline(
      'module',
      getHexagon(hub, 30),
      {
        styles: [CoreStyle.FILLED, CoreStyle.GLOW, CoreStyle.THICK],
      },
      true,
    ),
    buildPolyline(
      'module-core',
      getHexagon(hub, 13),
      {
        styles: [CoreStyle.SOLID, CoreStyle.GLOW],
      },
      true,
    ),
  ];
  const review = [
    buildEllipse('review', hub, orbit, { tone: CoreTone.RULE, styles: [CoreStyle.DASHED] }),
    ...apps.map((_, index) =>
      buildCircle(`review-mark-${index}`, getReviewMark(index, time), 4, {
        tone: CoreTone.RULE,
        styles: [CoreStyle.SOLID, CoreStyle.GLOW],
      }),
    ),
  ];
  const template = buildEllipse(
    'template',
    { x: 150, y: 350 },
    { x: 75 + 4 * Math.sin(beat * time), y: 10 },
    { styles: [CoreStyle.FILLED, CoreStyle.GLOW] },
  );
  return [...review, ...links, ...appShapes, ...core, template];
}
