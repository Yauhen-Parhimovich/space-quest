import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { SkeletonShape } from '@shared/ui/model';

import AppSkeleton from './AppSkeleton.vue';

describe('AppSkeleton', () => {
  it('is hidden from assistive tech', () => {
    expect(mount(AppSkeleton).attributes('aria-hidden')).toBe('true');
  });

  it('renders text lines with a shorter last line', () => {
    const items = mount(AppSkeleton, { props: { lines: 3 } }).findAll('.app-skeleton__item');
    expect(items).toHaveLength(3);
    expect(items[2]?.attributes('style')).toContain('width: 60%');
    expect(items[0]?.attributes('style') ?? '').not.toContain('width');
  });

  it('renders a single sized item for other shapes', () => {
    const items = mount(AppSkeleton, {
      props: { shape: SkeletonShape.BLOCK, lines: 4, width: '240px', height: '80px' },
    }).findAll('.app-skeleton__item');
    expect(items).toHaveLength(1);
    expect(items[0]?.attributes('style')).toContain('width: 240px');
    expect(items[0]?.attributes('style')).toContain('height: 80px');
  });
});
