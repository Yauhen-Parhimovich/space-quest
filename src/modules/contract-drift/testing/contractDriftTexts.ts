import type { ExperimentPresentation } from '@modules/lab';

import type { ContractDriftPreviewLabels } from '../components';
import type { ContractDriftTexts } from '../model';

/** Английские тексты эксперимента для тестов и Storybook. */
export function createContractDriftTexts(): ContractDriftTexts {
  return {
    fields: {
      variant: { label: 'API response' },
      mode: { label: 'Client reaction' },
      strict: { label: 'Strict contract', hint: 'Unknown keys are violations' },
    },
    variants: {
      valid: 'Valid response',
      'missing-field': 'Field removed',
      'wrong-type': 'Type changed',
      'enum-drift': 'New enum value',
      'renamed-field': 'Field renamed',
      'extra-field': 'Key added',
    },
    modes: { blocking: 'Blocking', diagnostic: 'Diagnostic' },
    fixtures: {
      valid: { label: 'Valid response' },
      blocked: { label: 'Blocked', description: 'A number became a string: nothing is shown.' },
      diagnostic: {
        label: 'Diagnostic',
        description: 'A new status: the card works, the field is reported.',
      },
      renamed: { label: 'Renamed field', description: 'One field is missing, one is unknown.' },
      strict: { label: 'Strict contract', description: 'An extra key breaks the contract.' },
    },
    issues: {
      missing: 'Required field is missing',
      invalid: 'Value does not match the contract',
      unknown: 'Key is not in the contract',
    },
  };
}

export function createContractDriftPreviewLabels(): ContractDriftPreviewLabels {
  return {
    decisions: {
      accepted: 'Accepted: the response matches the contract',
      degraded: 'Degraded: valid fields shown, violations reported',
      blocked: 'Blocked: nothing from the response is shown',
    },
    payload: 'Response',
    report: 'Contract report',
    noProblems: 'No violations.',
    path: 'Path',
    kind: 'Violation',
    expected: 'Expected',
    received: 'Received',
    kinds: { missing: 'missing', invalid: 'invalid', unknown: 'unknown key' },
    fatal: 'fatal',
    card: 'Ticket card',
    fields: {
      id: 'ID',
      title: 'Title',
      status: 'Status',
      priority: 'Priority',
      createdAt: 'Created',
    },
    fallback: 'unavailable',
    blocked: 'The card is not rendered: the client does not trust this response.',
  };
}

export function createContractDriftPresentation(): ExperimentPresentation {
  return {
    title: 'Contract Drift',
    task: 'Break the response and compare blocking with diagnostic mode.',
    story: [
      'The type comes from the schema, so the compiler and the runtime check agree.',
      'Blocking protects data; diagnostic keeps the UI alive and makes drift visible.',
    ],
    sources: [
      {
        id: 'schema',
        label: 'ticket.schema.ts',
        code: [
          'export const TicketSchema = v.object({ … });',
          'export type TicketDto = v.InferOutput<typeof TicketSchema>;',
        ].join('\n'),
      },
    ],
  };
}
