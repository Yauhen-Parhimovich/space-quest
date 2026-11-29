import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { createExperimentSession } from '@modules/lab';
import { createUrlStatePreviewLabels, createUrlStateTexts } from '@modules/url-state/testing';

import { createUrlStateExperiment } from '../experiment';
import { QueryProblemKind, UrlFixture } from '../model';
import UrlStatePreview from './UrlStatePreview.vue';

function mountPreview() {
  const session = createExperimentSession(createUrlStateExperiment(createUrlStateTexts()));
  session.loadFixture(UrlFixture.DEEP_LINK);
  return mount(UrlStatePreview, {
    props: {
      output: session.getSnapshot().output,
      history: { entries: ['', '?page=2'], index: 1 },
      problems: [{ key: 'utm', raw: 'mail', kind: QueryProblemKind.UNKNOWN }],
      labels: createUrlStatePreviewLabels(),
    },
  });
}

describe('UrlStatePreview', () => {
  it('shows the current URL, the page summary and the link problems', () => {
    const wrapper = mountPreview();
    expect(wrapper.get('input').element.value).toBe(
      '/lab/url-state?status=open&sort=priority&dir=asc&page=2',
    );
    expect(wrapper.get('[role="status"]').text()).toBe('Page 2 of 3 · 13 tasks');
    expect(wrapper.get('[aria-label="Link problems"]').text()).toContain('utm=mail');
    expect(wrapper.get('[aria-current="step"]').text()).toBe('?page=2');
  });

  it('emits navigation and the typed link', async () => {
    const wrapper = mountPreview();
    const [back, forward] = wrapper.findAll('button');
    expect(forward?.attributes('disabled')).toBeDefined();
    await back?.trigger('click');
    await wrapper.get('input').setValue('?page=3');
    await wrapper.get('form').trigger('submit');
    expect(wrapper.emitted('back')).toHaveLength(1);
    expect(wrapper.emitted('open-link')).toEqual([['?page=3']]);
  });
});
