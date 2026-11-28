import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import AppTooltip from './AppTooltip.vue';

function mountTooltip() {
  return mount(AppTooltip, {
    props: { text: 'Hint' },
    slots: {
      default: `<template #default="{ describedBy }">
        <button type="button" :aria-describedby="describedBy">Trigger</button>
      </template>`,
    },
  });
}

describe('AppTooltip', () => {
  it('describes the trigger', () => {
    const wrapper = mountTooltip();
    const tooltip = wrapper.get('[role="tooltip"]');
    expect(wrapper.get('button').attributes('aria-describedby')).toBe(tooltip.attributes('id'));
    expect(tooltip.text()).toBe('Hint');
  });

  it('shows on focus and hover, hides on blur, leave and Escape', async () => {
    const wrapper = mountTooltip();
    const tooltip = wrapper.get('[role="tooltip"]');

    await wrapper.trigger('focusin');
    expect(tooltip.attributes('data-visible')).toBe('true');
    await wrapper.trigger('keydown', { key: 'Escape' });
    expect(tooltip.attributes('data-visible')).toBe('false');

    await wrapper.trigger('mouseenter');
    expect(tooltip.attributes('data-visible')).toBe('true');
    await wrapper.trigger('mouseleave');
    expect(tooltip.attributes('data-visible')).toBe('false');

    await wrapper.trigger('focusin');
    await wrapper.trigger('focusout');
    expect(tooltip.attributes('data-visible')).toBe('false');
  });
});
