import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { createApiAdapterPreviewLabels, createApiAdapterTexts } from '@modules/api-adapter/testing';
import { createExperimentSession } from '@modules/lab';

import { createApiAdapterExperiment } from '../experiment';
import { AdapterFixture } from '../model';
import ApiAdapterPreview from './ApiAdapterPreview.vue';

function mountPreview(fixture: AdapterFixture) {
  const texts = createApiAdapterTexts();
  const session = createExperimentSession(createApiAdapterExperiment(texts));
  session.loadFixture(fixture);
  return mount(ApiAdapterPreview, {
    props: {
      output: session.getSnapshot().output,
      texts,
      labels: createApiAdapterPreviewLabels(),
    },
  });
}

describe('ApiAdapterPreview', () => {
  it('renders the table and the request for a valid payload', () => {
    const wrapper = mountPreview(AdapterFixture.V2);
    expect(wrapper.get('[role="status"]').text()).toBe('The domain model is the same');
    expect(wrapper.findAll('tbody tr').map((row) => row.text())).toEqual(['A5', 'B12']);
    expect(wrapper.text()).toContain('Request · API v2');
  });

  it('marks the edited row', () => {
    const wrapper = mountPreview(AdapterFixture.EDIT);
    const edited = wrapper.findAll('tbody tr').at(-1);
    expect(edited?.classes()).toContain('api-adapter-preview__row--edited');
    expect(edited?.text()).toContain('edited');
  });

  it('shows the failure instead of rendering a damaged payload', () => {
    const wrapper = mountPreview(AdapterFixture.DAMAGED);
    expect(wrapper.get('[role="status"]').text()).toBe('Invalid payload: nothing is rendered');
    expect(wrapper.find('table').exists()).toBe(false);
    expect(wrapper.text()).toContain('No domain model');
    expect(wrapper.find('.api-adapter-preview__layer--failed').text()).toContain('Parser');
  });

  it('flags layers to revise when semantics changed', () => {
    const wrapper = mountPreview(AdapterFixture.SEMANTIC_DRIFT);
    expect(
      wrapper.findAll('.api-adapter-preview__layer--revise').map((layer) => layer.text()),
    ).toEqual(['DomainNeeds revision', 'ViewNeeds revision']);
  });
});
