import { ControlKind, IssueSeverity } from '../model';
import type {
  ExperimentDefinition,
  ExperimentIssue,
  ExperimentPresentation,
  LabLabels,
} from '../model';

/** Синтетический вход демо-эксперимента: план, число ресурсов и лимит плана. */
export type DemoInput = {
  plan: string;
  resources: number;
  limit: number;
  notify: boolean;
  note: string;
};

export type DemoOutput = {
  plan: string;
  usage: number;
};

function getDemoIssues(input: DemoInput): ExperimentIssue[] {
  const issues: ExperimentIssue[] = [];
  if (input.resources > input.limit) {
    issues.push({
      code: 'resources-over-limit',
      message: 'Resources exceed the plan limit.',
      severity: IssueSeverity.ERROR,
      controlId: 'resources',
    });
  }
  if (input.note === '') {
    issues.push({ code: 'empty-note', message: 'Note is empty.', severity: IssueSeverity.WARNING });
  }
  return issues;
}

/**
 * Демонстрационный эксперимент для тестов и Storybook: межполевой инвариант
 * «ресурсы ≤ лимит плана» на синтетических данных.
 */
export function createDemoExperiment(): ExperimentDefinition<DemoInput, DemoOutput> {
  return {
    id: 'demo',
    controls: [
      {
        kind: ControlKind.SELECT,
        id: 'plan',
        label: 'Plan',
        options: [
          { value: 'standard', label: 'Standard' },
          { value: 'premium', label: 'Premium' },
        ],
      },
      { kind: ControlKind.NUMBER, id: 'resources', label: 'Resources', min: 1, max: 50 },
      { kind: ControlKind.NUMBER, id: 'limit', label: 'Plan limit', min: 1, max: 50, hint: '1–50' },
      { kind: ControlKind.TOGGLE, id: 'notify', label: 'Notify on change' },
      { kind: ControlKind.TEXT, id: 'note', label: 'Note', maxLength: 12 },
    ],
    fixtures: [
      {
        id: 'valid',
        label: 'Within limit',
        input: { plan: 'standard', resources: 12, limit: 15, notify: false, note: 'baseline' },
      },
      {
        id: 'over-limit',
        label: 'Over limit',
        description: 'Resources exceed the plan limit.',
        input: { plan: 'premium', resources: 30, limit: 20, notify: true, note: 'stress' },
      },
    ],
    evaluate(input) {
      return {
        output: { plan: input.plan, usage: Math.round((input.resources / input.limit) * 100) },
        issues: getDemoIssues(input),
      };
    },
  };
}

export function createDemoPresentation(): ExperimentPresentation {
  return {
    title: 'Plan limits',
    task: 'Change resources and the plan limit to break the invariant.',
    story: ['The form model checks cross-field invariants before moving to the next step.'],
    sources: [
      {
        id: 'invariant',
        label: 'invariant.ts',
        code: 'export function checkLimit(input: DemoInput): boolean {\n  return input.resources <= input.limit;\n}',
      },
    ],
  };
}

export function createDemoLabels(): LabLabels {
  return {
    tabs: { demo: 'Sandbox', code: 'Code', story: 'Story' },
    tabList: 'Experiment views',
    task: 'Current task',
    synthetic: 'DEMO / SYNTHETIC',
    fixture: 'Fixture',
    reset: 'Reset',
    controls: 'Controls',
    visual: 'Visualization',
    inspector: 'State inspector',
    valid: 'Valid',
    invalid: 'Invariant violated',
    dirty: 'Edited',
    state: 'State',
    issues: 'Issues',
    log: 'Action log',
    emptyLog: 'No actions yet.',
    actions: { control: 'Control', fixture: 'Fixture', reset: 'Reset' },
  };
}
