import type { CompetencyArea } from '@modules/content';

export type ExpertiseMapProps = {
  areas: readonly CompetencyArea[];
  /** Доступное имя группы. */
  label: string;
  /** Текст в центре орбиты (декоративный). */
  center: string;
};
