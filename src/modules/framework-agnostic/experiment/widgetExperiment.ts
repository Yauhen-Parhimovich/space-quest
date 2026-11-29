import { ControlKind, IssueSeverity } from '@modules/lab';
import type { ExperimentDefinition, ExperimentFixture, ExperimentIssue } from '@modules/lab';

import { HostKind, LIVE_WIDGETS, RATING_MAX, WIDGET_CYCLES, WidgetFixture } from '../model';
import type { WidgetInput, WidgetOutput, WidgetTexts } from '../model';

function buildFixtures(
  texts: WidgetTexts,
): ExperimentDefinition<WidgetInput, WidgetOutput>['fixtures'] {
  const base: WidgetInput = { host: HostKind.VUE, value: 3, cycles: 3, cleanup: true };
  function build(id: WidgetFixture, input: Partial<WidgetInput>): ExperimentFixture<WidgetInput> {
    return { id, ...texts.fixtures[id], input: { ...base, ...input } };
  }
  return [
    build(WidgetFixture.CLEAN, {}),
    build(WidgetFixture.LEAK, { cleanup: false }),
    build(WidgetFixture.VANILLA_LEAK, { host: HostKind.VANILLA, cleanup: false, cycles: 5 }),
  ];
}

/**
 * Эксперимент Framework-agnostic UI: один custom element `<dq-rating>` живёт в Vue-хосте и в хосте
 * без фреймворка. Выбранный хост монтирует и размонтирует виджет `cycles` раз; без очистки
 * в `disconnectedCallback` каждая итерация оставляет глобальный обработчик. Модель предсказывает
 * число подписок, превью измеряет его на настоящих элементах. Тексты приходят локализованными.
 */
export function createWidgetExperiment(
  texts: WidgetTexts,
): ExperimentDefinition<WidgetInput, WidgetOutput> {
  return {
    id: 'framework-agnostic-ui',
    controls: [
      {
        kind: ControlKind.SELECT,
        id: 'host',
        ...texts.fields.host,
        options: Object.values(HostKind).map((value) => ({ value, label: texts.hosts[value] })),
      },
      { kind: ControlKind.NUMBER, id: 'value', ...texts.fields.value, min: 0, max: RATING_MAX },
      {
        kind: ControlKind.NUMBER,
        id: 'cycles',
        ...texts.fields.cycles,
        min: WIDGET_CYCLES.MIN,
        max: WIDGET_CYCLES.MAX,
      },
      { kind: ControlKind.TOGGLE, id: 'cleanup', ...texts.fields.cleanup },
    ],
    fixtures: buildFixtures(texts),
    evaluate(input) {
      const leaked = input.cleanup ? 0 : input.cycles;
      const issues: ExperimentIssue[] =
        leaked === 0
          ? []
          : [
              {
                code: 'leak',
                severity: IssueSeverity.ERROR,
                message: `${texts.issues.leak} (${leaked})`,
                controlId: 'cleanup',
              },
            ];
      return {
        output: { ...input, leaked, expectedListeners: LIVE_WIDGETS + leaked },
        issues,
      };
    },
  };
}
