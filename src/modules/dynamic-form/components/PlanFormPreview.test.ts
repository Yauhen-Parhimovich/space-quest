import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { createPlanFormPreviewLabels, createPlanFormTexts } from '@modules/dynamic-form/testing';
import { createExperimentSession } from '@modules/lab';

import { createPlanFormExperiment } from '../experiment';
import { PlanFixture } from '../model';
import PlanFormPreview from './PlanFormPreview.vue';

function mountPreview(fixture: PlanFixture) {
  const texts = createPlanFormTexts();
  const session = createExperimentSession(createPlanFormExperiment(texts));
  session.loadFixture(fixture);
  return mount(PlanFormPreview, {
    props: {
      output: session.getSnapshot().output,
      texts,
      labels: createPlanFormPreviewLabels(),
    },
  });
}

describe('PlanFormPreview', () => {
  it('marks the current step and shows a ready status', () => {
    const wrapper = mountPreview(PlanFixture.COPY_ACTIVE);
    const steps = wrapper.findAll('li');
    expect(steps.map((step) => step.attributes('aria-current'))).toEqual([
      undefined,
      undefined,
      'step',
    ]);
    expect(wrapper.get('[role="status"]').text()).toBe('Ready to save');
  });

  it('shows the copy as a new draft record', () => {
    const text = mountPreview(PlanFixture.COPY_ACTIVE).get('dl').text();
    expect(text).toContain('new');
    expect(text).toContain('Draft');
    expect(text).toContain('Team space (copy)');
  });

  it('reports a blocked transition and flags the invalid step', () => {
    const wrapper = mountPreview(PlanFixture.OVER_LIMIT);
    expect(wrapper.get('[role="status"]').text()).toBe('Fix the errors before moving on');
    expect(wrapper.findAll('li')[1]?.classes()).toContain('plan-form-preview__step--invalid');
    expect(wrapper.get('dl').text()).toContain('25 / 20');
  });

  it('asks to complete remaining steps before the review', () => {
    expect(mountPreview(PlanFixture.CREATE).get('[role="status"]').text()).toBe(
      'Complete the remaining steps',
    );
  });
});
