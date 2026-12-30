export type HudRowChipProps = {
  label: string;
  /** Отметка следующей точки маршрута («Дальше · 1/3»): чип в цвете выбора. */
  tag?: string | undefined;
  /** Выбранный чип — оранжевая рамка. */
  selected?: boolean;
  /** Посещённый объект — циановая точка, непосещённый — тусклая. */
  visited?: boolean;
};

export type HudRowChipEmits = { select: [] };
