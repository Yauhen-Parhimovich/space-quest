import type { SkeletonShape } from '@shared/ui/model';

export type AppSkeletonProps = {
  shape?: SkeletonShape;
  /** Number of text lines; the last one is shorter. Ignored for other shapes. */
  lines?: number;
  /** Any CSS length, e.g. `240px` or `60%`. */
  width?: string;
  height?: string;
};
