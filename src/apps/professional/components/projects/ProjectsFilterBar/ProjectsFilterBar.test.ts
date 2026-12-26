import { mount } from '@vue/test-utils';
import { CaseFilter } from '~/model';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProjectsFilterBar from './ProjectsFilterBar.vue';

describe('ProjectsFilterBar', () => {
  beforeEach(() => {
    // Глобальный composable Nuxt: в unit-тесте ключ перевода и есть подпись.
    vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }));
  });

  it('renders the filters and a labelled search field', () => {
    const wrapper = mount(ProjectsFilterBar, {
      props: { filter: CaseFilter.INDEPENDENT, search: 'webgl' },
    });
    const buttons = wrapper.findAll('button');
    expect(buttons.map((button) => button.attributes('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ]);
    const input = wrapper.get('input');
    expect(input.element.value).toBe('webgl');
    expect(input.attributes('placeholder')).toBe('projects.search.placeholder');
    expect(wrapper.get('.dq-visually-hidden').text()).toBe('projects.search.label');
  });

  it('emits the chosen filter and the typed query', async () => {
    const wrapper = mount(ProjectsFilterBar, { props: { filter: CaseFilter.ALL, search: '' } });
    await wrapper.findAll('button')[1]?.trigger('click');
    await wrapper.get('input').setValue('vue');
    expect(wrapper.emitted('update:filter')).toEqual([[CaseFilter.ENGINEERING]]);
    expect(wrapper.emitted('update:search')).toEqual([['vue']]);
  });

  it('does not reload the page on submit', async () => {
    const wrapper = mount(ProjectsFilterBar, { props: { filter: CaseFilter.ALL, search: '' } });
    const event = new Event('submit', { cancelable: true });
    wrapper.get('form').element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('disables the controls while the catalog is unavailable', () => {
    const wrapper = mount(ProjectsFilterBar, {
      props: { filter: CaseFilter.ALL, search: '', disabled: true },
    });
    expect(wrapper.get('input').attributes('disabled')).toBe('');
    expect(wrapper.findAll('button').every((button) => button.attributes('disabled') === '')).toBe(
      true,
    );
  });
});
