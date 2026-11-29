import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { createExperimentSession } from '@modules/lab';
import { createMatrixEditorLabels, createMatrixTexts } from '@modules/matrix-invariants/testing';

import { createMatrixExperiment } from '../experiment';
import { MatrixFixture } from '../model';
import MatrixEditor from './MatrixEditor.vue';

function mountEditor(fixture: MatrixFixture) {
  const session = createExperimentSession(createMatrixExperiment(createMatrixTexts()));
  session.loadFixture(fixture);
  return mount(MatrixEditor, {
    props: { output: session.getSnapshot().output, labels: createMatrixEditorLabels() },
  });
}

describe('MatrixEditor', () => {
  it('marks the duplicated cells and lists the errors with paths', () => {
    const wrapper = mountEditor(MatrixFixture.DUPLICATE);
    expect(wrapper.get('[role="status"]').text()).toBe('Violations: 2');
    expect(
      wrapper.findAll('input[aria-invalid="true"]').map((input) => input.attributes('aria-label')),
    ).toEqual(['Threshold, row 2', 'Threshold, row 3']);
    expect(wrapper.findAll('li').map((item) => item.text())).toEqual([
      'rows[1].threshold — threshold is not unique',
      'rows[2].threshold — threshold is not unique',
    ]);
  });

  it('shows the weight total and emits a cell change', async () => {
    const wrapper = mountEditor(MatrixFixture.WEIGHTS);
    expect(wrapper.get('tfoot').text()).toContain('90 / 100');
    const input = wrapper.get('input[aria-label="Weight, %, row 3"]');
    await input.setValue('30');
    expect(wrapper.emitted('cell-change')).toEqual([['weight2', 30]]);
  });

  it('does not emit an empty value and restores the cell', async () => {
    const wrapper = mountEditor(MatrixFixture.VALID);
    const input = wrapper.get<HTMLInputElement>('input[aria-label="Min, row 1"]');
    await input.setValue('');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('cell-change')).toBeUndefined();
    expect(input.element.value).toBe('1');
  });
});
