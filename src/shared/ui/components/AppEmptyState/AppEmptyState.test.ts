import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import AppErrorState from '../AppErrorState/AppErrorState.vue';
import AppEmptyState from './AppEmptyState.vue';

describe('AppEmptyState', () => {
  it('renders title, description and action', () => {
    const wrapper = mount(AppEmptyState, {
      props: { title: 'Nothing found', description: 'Reset filters' },
      slots: { action: '<button type="button">Reset</button>', icon: '∅' },
    });
    expect(wrapper.text()).toContain('Nothing found');
    expect(wrapper.text()).toContain('Reset filters');
    expect(wrapper.get('.app-empty-state__icon').attributes('aria-hidden')).toBe('true');
    expect(wrapper.get('button').text()).toBe('Reset');
  });
});

describe('AppErrorState', () => {
  it('is announced as an alert without a retry by default', () => {
    const wrapper = mount(AppErrorState, { props: { title: 'Broken' } });
    expect(wrapper.attributes('role')).toBe('alert');
    expect(wrapper.find('button').exists()).toBe(false);
  });

  it('emits retry', async () => {
    const wrapper = mount(AppErrorState, { props: { retryable: true, retryLabel: 'Again' } });
    await wrapper.get('button').trigger('click');
    expect(wrapper.get('button').text()).toBe('Again');
    expect(wrapper.emitted('retry')).toHaveLength(1);
  });
});
