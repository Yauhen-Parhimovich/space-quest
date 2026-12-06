export type HudRowChipProps = {
  label: string;
  /** Выбранный чип — оранжевая рамка. */
  selected?: boolean;
  /** Посещённый объект — циановая точка, непосещённый — тусклая. */
  visited?: boolean;
};

export type HudRowChipEmits = { select: [] };
