import type { SkeletonShape } from '@shared/ui/model';

export type AppSkeletonProps = {
  shape?: SkeletonShape;
  /** Число строк текста; последняя короче. Игнорируется для других форм. */
  lines?: number;
  /** Любая CSS-длина, например `240px` or `60%`. */
  width?: string;
  height?: string;
};
