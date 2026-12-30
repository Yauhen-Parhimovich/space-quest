import type { Locale } from '@modules/content';
import type { LabDemo } from '@modules/lab-demos';

export type LabDemoMetaProps = {
  demo: LabDemo;
  locale: Locale;
};

/** Подписи блока «О песочнице». */
export type LabDemoMetaLabels = {
  title: string;
  stack: string;
  contribution: string;
  contributionText: string;
  links: string;
  source: string;
  tests: string;
  newTab: string;
};
