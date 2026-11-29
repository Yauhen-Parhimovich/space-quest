import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import AppSectionHeader from './AppSectionHeader.vue';

describe('AppSectionHeader', () => {
  it('renders an h2 with optional parts omitted', () => {
    const wrapper = mount(AppSectionHeader, { props: { title: 'Projects' } });
    expect(wrapper.get('h2').text()).toBe('Projects');
    expect(wrapper.findAll('p')).toHaveLength(0);
    expect(wrapper.find('.app-section-header__action').exists()).toBe(false);
  });

  it('follows the requested level and exposes the heading id', () => {
    const wrapper = mount(AppSectionHeader, {
      props: { title: 'Cases', eyebrow: 'Work', lead: 'Selected', level: 3, headingId: 'cases' },
      slots: { action: '<a href="/all">All</a>' },
    });
    expect(wrapper.get('h3').attributes('id')).toBe('cases');
    expect(wrapper.text()).toContain('Work');
    expect(wrapper.text()).toContain('Selected');
    expect(wrapper.get('.app-section-header__action a').text()).toBe('All');
  });
});
