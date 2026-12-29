import { ControlKind } from '@modules/lab';
import type { ExperimentDefinition, ExperimentFixture } from '@modules/lab';

import { buildNebulaOutput } from '../core';
import { NEBULA_FIELDS, NEBULA_LIMITS, NebulaFixture } from '../model';
import type { NebulaInput, NebulaOutput, NebulaTexts } from '../model';

const calmInput: NebulaInput = { scale: 2.5, octaves: 5, hue: 215, speed: 0.4 };

/**
 * Эксперимент «Шейдер-туманность»: ползунки масштаба, детализации, оттенка и скорости. Вывод —
 * значения uniform и цена кадра; рисует их `NebulaPreview`. Нарушить здесь нечего — проблем нет.
 */
export function createNebulaExperiment(
  texts: NebulaTexts,
): ExperimentDefinition<NebulaInput, NebulaOutput> {
  function build(id: NebulaFixture, input: Partial<NebulaInput>): ExperimentFixture<NebulaInput> {
    return { id, ...texts.fixtures[id], input: { ...calmInput, ...input } };
  }
  return {
    id: 'shader-nebula',
    controls: NEBULA_FIELDS.map((id) => {
      const { label, hint } = texts.fields[id];
      const { min, max, step } = NEBULA_LIMITS[id];
      return { kind: ControlKind.NUMBER, id, label, hint, min, max, step, slider: true };
    }),
    fixtures: [
      build(NebulaFixture.CALM, {}),
      build(NebulaFixture.STORM, { scale: 5, octaves: 6, hue: 275, speed: 1.6 }),
      build(NebulaFixture.EMBER, { scale: 3.5, octaves: 4, hue: 15, speed: 0.7 }),
      build(NebulaFixture.STILL, { speed: 0 }),
    ],
    evaluate: (input) => ({ output: buildNebulaOutput(input), issues: [] }),
  };
}
