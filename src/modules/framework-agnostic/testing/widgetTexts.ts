import type { ExperimentPresentation } from '@modules/lab';

import type { WidgetPreviewLabels } from '../components';
import type { WidgetTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createWidgetTexts(): WidgetTexts {
  return {
    fields: {
      host: { label: 'Cycled host' },
      value: { label: 'Rating' },
      cycles: { label: 'Mount / unmount cycles' },
      cleanup: { label: 'Cleanup on disconnect', hint: 'Remove the global listener' },
    },
    hosts: { vue: 'Vue host', vanilla: 'Vanilla host' },
    fixtures: {
      clean: { label: 'Clean lifecycle' },
      leak: { label: 'Leak in Vue', description: 'Every cycle leaves a resize listener.' },
      'vanilla-leak': {
        label: 'Leak in vanilla',
        description: 'The host does not matter: the element must clean up.',
      },
    },
    issues: { leak: 'Global listeners outlive their widgets' },
  };
}

export function createWidgetPreviewLabels(): WidgetPreviewLabels {
  return {
    clean: 'Clean: one listener per live widget',
    leak: 'Leak: listeners outlive their widgets',
    expected: 'Expected listeners',
    measured: 'Measured listeners',
    leaked: 'Leaked',
    hosts: { vue: 'Vue host', vanilla: 'Vanilla host' },
    widget: 'Rating',
    events: 'Last event',
    noEvents: 'Pick a rating in either host.',
  };
}

export function createWidgetPresentation(): ExperimentPresentation {
  return {
    title: 'Framework-agnostic UI',
    task: 'Turn off cleanup and count the listeners left behind.',
    story: [
      'One custom element, two hosts: the contract is attributes, properties and events.',
      'Lifecycle is the element’s job: disconnectedCallback must undo connectedCallback.',
    ],
    sources: [
      {
        id: 'element',
        label: 'ratingElement.ts',
        code: [
          'connectedCallback() { this.#release = scope.listen(window, "resize", …); }',
          'disconnectedCallback() { this.#release?.(); }',
        ].join('\n'),
      },
    ],
  };
}
