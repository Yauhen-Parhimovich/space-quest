import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { IconName } from '@shared/ui/model';

import AppNavRail from './AppNavRail.vue';

const items = [
  { id: 'home', label: 'Home', href: '/', icon: IconName.HOME },
  { id: 'projects', label: 'Projects', href: '/projects' },
];

describe('AppNavRail', () => {
  it('marks the current item for assistive tech', () => {
    const wrapper = mount(AppNavRail, { props: { items, currentId: 'projects', label: 'Main' } });
    expect(wrapper.get('nav').attributes('aria-label')).toBe('Main');
    const links = wrapper.findAll('a');
    expect(links[0]?.attributes('aria-current')).toBeUndefined();
    expect(links[1]?.attributes('aria-current')).toBe('page');
    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true');
  });

  it('keeps labels for screen readers in compact mode', () => {
    const wrapper = mount(AppNavRail, { props: { items, compact: true } });
    const label = wrapper.findAll('a')[0]?.find('.dq-visually-hidden');
    expect(label?.text()).toBe('Home');
    expect(wrapper.findAll('a')[0]?.attributes('title')).toBe('Home');
  });

  it('lets apps render their own links through the link slot', () => {
    const wrapper = mount(AppNavRail, {
      props: { items, currentId: 'home' },
      slots: {
        link: `<template #link="{ item, current, linkClass }">
          <span :class="linkClass" :data-current="current">{{ item.label }}</span>
        </template>`,
      },
    });
    expect(wrapper.find('a').exists()).toBe(false);
    const first = wrapper.get('.app-nav-rail__link');
    expect(first.text()).toBe('Home');
    expect(first.attributes('data-current')).toBe('true');
  });
});
