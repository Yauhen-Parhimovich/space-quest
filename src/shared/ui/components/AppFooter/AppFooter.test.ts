import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import AppFooter from './AppFooter.vue';

describe('AppFooter', () => {
  it('renders the end slot only when provided', () => {
    expect(mount(AppFooter).find('.app-footer__end').exists()).toBe(false);

    const wrapper = mount(AppFooter, { slots: { default: '© 2026', end: 'Links' } });
    expect(wrapper.get('footer .app-footer__start').text()).toBe('© 2026');
    expect(wrapper.get('.app-footer__end').text()).toBe('Links');
  });
});
