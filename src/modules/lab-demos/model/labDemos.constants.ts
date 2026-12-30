import { LabDemo } from './labDemos.enums.ts';

/**
 * Реализованные песочницы в порядке показа: сначала кейсы, как избранные (G-02, G-01), затем
 * эксперименты Engineering Lab и творческого отсека.
 */
export const LAB_DEMOS: readonly LabDemo[] = [
  LabDemo.PLAN_FORM,
  LabDemo.API_ADAPTER,
  LabDemo.CONTRACT_DRIFT,
  LabDemo.ASYNC_RACE,
  LabDemo.MAPPER,
  LabDemo.WIDGET,
  LabDemo.URL_STATE,
  LabDemo.MATRIX,
  LabDemo.NEBULA,
];

/**
 * Запись контента, которую показывает песочница: кейс (KB G-01/G-02, раздел «Песочница») или
 * эксперимент Engineering Lab (KB G.7) либо творческого отсека (L13, решение автора 29.12.2026).
 */
export const LAB_DEMO_SOURCES: Readonly<Record<LabDemo, string>> = {
  [LabDemo.PLAN_FORM]: 'G-02',
  [LabDemo.API_ADAPTER]: 'G-01',
  [LabDemo.CONTRACT_DRIFT]: 'L01',
  [LabDemo.ASYNC_RACE]: 'L02',
  [LabDemo.MAPPER]: 'L03',
  [LabDemo.WIDGET]: 'L06',
  [LabDemo.URL_STATE]: 'L04',
  [LabDemo.MATRIX]: 'L09',
  [LabDemo.NEBULA]: 'L13',
};
