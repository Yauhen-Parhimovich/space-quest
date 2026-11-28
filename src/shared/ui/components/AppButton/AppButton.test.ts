import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { ButtonType, ButtonVariant } from '@shared/ui/model';

import AppButton from './AppButton.vue';

describe('AppButton', () => {
  it('renders a non-submitting button by default', () => {
    const wrapper = mount(AppButton, { slots: { default: 'Go' } });
    const button = wrapper.get('button');
    expect(button.attributes('type')).toBe(ButtonType.BUTTON);
    expect(button.classes()).toContain(`app-button--${ButtonVariant.PRIMARY}`);
    expect(button.text()).toBe('Go');
  });

  it('emits native clicks and blocks them when disabled or loading', async () => {
    const wrapper = mount(AppButton, { slots: { default: 'Go' } });
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('click')).toHaveLength(1);

    await wrapper.setProps({ loading: true });
    const button = wrapper.get('button');
    expect(button.attributes('disabled')).toBeDefined();
    expect(button.attributes('aria-busy')).toBe('true');
  });

  it('renders a link when href is set and drops href when disabled', async () => {
    const wrapper = mount(AppButton, { props: { href: '/projects' }, slots: { default: 'Go' } });
    expect(wrapper.get('a').attributes('href')).toBe('/projects');

    await wrapper.setProps({ disabled: true });
    const link = wrapper.get('a');
    expect(link.attributes('href')).toBeUndefined();
    expect(link.attributes('aria-disabled')).toBe('true');
  });
});
