import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { IconName } from '@shared/ui/model';

import AppIcon from './AppIcon.vue';

describe('AppIcon', () => {
  it('draws every icon of the set and hides it from assistive tech', () => {
    const paths = Object.values(IconName).map((name) => {
      const wrapper = mount(AppIcon, { props: { name } });
      expect(wrapper.attributes('aria-hidden')).toBe('true');
      return wrapper.get('path').attributes('d');
    });
    expect(paths.every(Boolean)).toBe(true);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('takes the size from the prop', () => {
    const wrapper = mount(AppIcon, { props: { name: IconName.HOME, size: 18 } });
    expect(wrapper.attributes('width')).toBe('18');
    expect(wrapper.attributes('height')).toBe('18');
  });
});
