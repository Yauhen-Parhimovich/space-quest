import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import {
  createContractDriftPreviewLabels,
  createContractDriftTexts,
} from '@modules/contract-drift/testing';
import { createExperimentSession } from '@modules/lab';

import { createContractDriftExperiment } from '../experiment';
import { DriftFixture } from '../model';
import ContractDriftPreview from './ContractDriftPreview.vue';

function mountPreview(fixture: DriftFixture) {
  const session = createExperimentSession(
    createContractDriftExperiment(createContractDriftTexts()),
  );
  session.loadFixture(fixture);
  return mount(ContractDriftPreview, {
    props: { output: session.getSnapshot().output, labels: createContractDriftPreviewLabels() },
  });
}

describe('ContractDriftPreview', () => {
  it('renders the whole card for a valid response', () => {
    const wrapper = mountPreview(DriftFixture.VALID);
    expect(wrapper.get('[role="status"]').text()).toContain('Accepted');
    expect(wrapper.findAll('dt').map((term) => term.text())).toEqual([
      'ID',
      'Title',
      'Status',
      'Priority',
      'Created',
    ]);
    expect(wrapper.text()).toContain('No violations.');
  });

  it('renders nothing from a blocked response but reports the violation', () => {
    const wrapper = mountPreview(DriftFixture.BLOCKED);
    expect(wrapper.get('[role="status"]').text()).toContain('Blocked');
    expect(wrapper.find('dl').exists()).toBe(false);
    expect(wrapper.findAll('tbody tr').map((row) => row.get('th').text())).toEqual(['priority']);
  });

  it('shows a fallback for the invalid field in diagnostic mode', () => {
    const wrapper = mountPreview(DriftFixture.DIAGNOSTIC);
    expect(wrapper.get('[role="status"]').text()).toContain('Degraded');
    const fallback = wrapper.get('.contract-drift-preview__row--fallback');
    expect(fallback.text()).toBe('Statusunavailable');
  });
});
