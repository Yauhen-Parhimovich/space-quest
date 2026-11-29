import type { ExperimentPresentation } from '@modules/lab';

import type { PlanFormPreviewLabels } from '../components';
import type { PlanFormTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createPlanFormTexts(): PlanFormTexts {
  return {
    fields: {
      mode: { label: 'Scenario' },
      status: { label: 'Source status' },
      step: { label: 'Requested step' },
      name: { label: 'Name' },
      plan: { label: 'Plan' },
      resources: { label: 'Resources' },
      limit: { label: 'Plan limit', hint: 'Standard ≤ 20, Premium ≤ 50' },
    },
    modes: { create: 'Create', edit: 'Edit', copy: 'Copy' },
    statuses: { draft: 'Draft', active: 'Active', archived: 'Archived' },
    steps: { parameters: 'Parameters', limits: 'Limits', review: 'Review' },
    plans: { standard: 'Standard', premium: 'Premium' },
    fixtures: {
      create: { label: 'Create a configuration' },
      'edit-active': { label: 'Edit an active configuration' },
      'copy-active': {
        label: 'Copy an active configuration',
        description: 'The copy becomes a new draft.',
      },
      'over-limit': {
        label: 'Over the limit',
        description: 'The standard plan caps the limit at 20.',
      },
      archived: {
        label: 'Edit an archived configuration',
        description: 'Archived records are read-only.',
      },
    },
    issues: {
      'name-required': 'Name is required.',
      'archived-readonly': 'An archived configuration cannot be edited. Copy it instead.',
      'limit-over-cap': 'The limit exceeds the cap of the selected plan.',
      'resources-over-limit': 'Resources exceed the plan limit.',
      'usage-high': 'Usage is above 90% of the limit.',
    },
    copySuffix: ' (copy)',
  };
}

export function createPlanFormPreviewLabels(): PlanFormPreviewLabels {
  return {
    progress: 'Form steps',
    record: 'Record to save',
    id: 'ID',
    newRecord: 'new',
    usage: 'Usage',
    states: { done: 'Done', current: 'Current', locked: 'Locked' },
    ready: 'Ready to save',
    blocked: 'Fix the errors before moving on',
    pending: 'Complete the remaining steps',
  };
}

export function createPlanFormPresentation(): ExperimentPresentation {
  return {
    title: 'Dynamic Form Engine',
    task: 'Exceed the plan limit, then fix it and reach the review step.',
    story: [
      'Steps, dependent rules and copy semantics are declared in a schema.',
      'Cross-field invariants are checked before every step transition.',
    ],
    sources: [
      {
        id: 'rule',
        label: 'planForm.utils.ts',
        code: [
          '{',
          '  code: PlanIssueCode.RESOURCES_OVER_LIMIT,',
          '  step: PlanFormStep.LIMITS,',
          "  field: 'resources',",
          '  severity: IssueSeverity.ERROR,',
          '  test: (values) => values.resources > values.limit,',
          '}',
        ].join('\n'),
      },
    ],
  };
}
