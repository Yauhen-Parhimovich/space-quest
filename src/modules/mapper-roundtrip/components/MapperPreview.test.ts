import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { createExperimentSession } from '@modules/lab';
import { createMapperPreviewLabels, createMapperTexts } from '@modules/mapper-roundtrip/testing';

import { createMapperExperiment } from '../experiment';
import { MapperFixture } from '../model';
import MapperPreview from './MapperPreview.vue';

function mountPreview(fixture: MapperFixture) {
  const session = createExperimentSession(createMapperExperiment(createMapperTexts()));
  session.loadFixture(fixture);
  return mount(MapperPreview, {
    props: { output: session.getSnapshot().output, labels: createMapperPreviewLabels() },
  });
}

describe('MapperPreview', () => {
  it('shows passing checks and an unchanged DTO for the canonical payload', () => {
    const wrapper = mountPreview(MapperFixture.CANONICAL);
    expect(wrapper.get('[role="status"]').text()).toBe('Tests pass');
    expect(wrapper.findAll('.mapper-preview__check-name').map((name) => name.text())).toEqual([
      'Matches the fixture pass',
      'DTO → form → DTO pass',
    ]);
    expect(wrapper.text()).toContain('The DTO came back unchanged.');
  });

  it('lists the diff of a failing check', () => {
    const wrapper = mountPreview(MapperFixture.YEN);
    expect(wrapper.get('[role="status"]').text()).toBe('Tests fail');
    const failing = wrapper.findAll('.mapper-preview__check')[0];
    expect(failing?.find('tbody').text()).toBe('price.amount150015');
  });

  it('shows the mapping error instead of a form', () => {
    const wrapper = mountPreview(MapperFixture.UNKNOWN_STATUS);
    const panes = wrapper.findAll('pre').map((pane) => pane.text());
    expect(panes.slice(1)).toEqual([
      'Mapping error: status = "ARCHIVED"',
      'Nothing to send: mapping failed.',
    ]);
  });
});
