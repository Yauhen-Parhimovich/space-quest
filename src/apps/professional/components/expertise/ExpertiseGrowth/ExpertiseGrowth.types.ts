import type { ExpertiseArea } from '~/model';

export type ExpertiseGrowthProps = {
  areas: readonly ExpertiseArea[];
  /** Направление из глубокой ссылки: блок раскрывается и прокручивается в видимую область. */
  target: string;
};
