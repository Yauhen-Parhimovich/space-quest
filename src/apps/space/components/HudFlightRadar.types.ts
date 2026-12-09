/** Точка на радаре в долях карты полёта. */
type RadarPoint = { x: number; y: number };

/** Система на радаре: позывной и место на карте. */
type RadarSystem = { id: string; name: string; position: RadarPoint };

export type HudFlightRadarProps = {
  title: string;
  /** Что видно на радаре словами — для скринридера (картинка радара от него скрыта). */
  summary: string;
  systems: readonly RadarSystem[];
  ship: { position: RadarPoint; heading: number };
  /** Радиус скана в долях карты. */
  scanRadius: number;
  /** Цель автопилота: пунктир курса и оранжевая точка. */
  courseId?: string;
};
