import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import AppLink from './AppLink.vue';

describe('AppLink', () => {
  it('keeps internal links in the same tab', () => {
    const link = mount(AppLink, { props: { href: '/about' }, slots: { default: 'About' } }).get(
      'a',
    );
    expect(link.attributes('target')).toBeUndefined();
    expect(link.text()).toBe('About');
  });

  it('opens absolute URLs in a new tab and says so to screen readers', () => {
    const wrapper = mount(AppLink, {
      props: { href: 'https://example.com', externalLabel: 'new tab' },
      slots: { default: 'Site' },
    });
    const link = wrapper.get('a');
    expect(link.attributes('target')).toBe('_blank');
    expect(link.attributes('rel')).toBe('noopener noreferrer');
    expect(wrapper.get('.dq-visually-hidden').text()).toBe('(new tab)');
  });

  it('lets the external flag override detection', () => {
    const link = mount(AppLink, { props: { href: '/cv.pdf', external: true } }).get('a');
    expect(link.attributes('target')).toBe('_blank');
  });
});
