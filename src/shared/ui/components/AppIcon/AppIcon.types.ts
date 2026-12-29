import type { IconName } from '@shared/ui/model';

export type AppIconProps = {
  name: IconName;
  /** Сторона квадрата в px; сетка рисунка всегда 24×24. */
  size?: number;
};
