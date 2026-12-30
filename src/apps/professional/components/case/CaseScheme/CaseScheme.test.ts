import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import CaseScheme from './CaseScheme.vue';

const steps = [
  { name: 'API', note: 'Contract' },
  { name: 'DTO', note: 'Transport model' },
  { name: 'UI', note: 'Screens' },
];

describe('CaseScheme', () => {
  it('lists the steps in order inside a region named by its title', () => {
    const wrapper = mount(CaseScheme, { props: { title: 'Scheme', note: 'Generalized', steps } });

    const heading = wrapper.get('h2');
    expect(heading.text()).toBe('Scheme');
    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(heading.attributes('id'));
    expect(wrapper.findAll('ol > li').map((step) => step.text())).toEqual([
      'APIContract',
      'DTOTransport model',
      'UIScreens',
    ]);
    expect(wrapper.text()).toContain('Generalized');
  });
});
