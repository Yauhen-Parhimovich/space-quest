import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { CardVariant } from '@shared/ui/model';

import AppCard from './AppCard.vue';

describe('AppCard', () => {
  it('renders an article with only the slots it receives', () => {
    const wrapper = mount(AppCard, { slots: { default: 'Body' } });
    expect(wrapper.find('article.app-card').exists()).toBe(true);
    expect(wrapper.classes()).toContain(`app-card--${CardVariant.COMPACT}`);
    expect(wrapper.find('header').exists()).toBe(false);
    expect(wrapper.find('footer').exists()).toBe(false);
  });

  it('renders header, footer and a custom tag', () => {
    const wrapper = mount(AppCard, {
      props: { tag: 'li', variant: CardVariant.FEATURED, interactive: true },
      slots: { header: 'Head', default: 'Body', footer: 'Foot' },
    });
    expect(wrapper.find('li.app-card').exists()).toBe(true);
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['app-card--featured', 'app-card--interactive']),
    );
    expect(wrapper.get('header').text()).toBe('Head');
    expect(wrapper.get('footer').text()).toBe('Foot');
  });
});
