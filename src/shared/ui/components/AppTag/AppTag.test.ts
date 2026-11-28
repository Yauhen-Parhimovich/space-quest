import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import { Tone } from '@shared/ui/model';

import AppStatusBadge from '../AppStatusBadge/AppStatusBadge.vue';
import AppTag from './AppTag.vue';

describe('AppTag and AppStatusBadge', () => {
  it('applies the tone modifier', () => {
    const tag = mount(AppTag, { props: { tone: Tone.SUCCESS }, slots: { default: 'Vue' } });
    expect(tag.classes()).toContain('app-tag--success');
    expect(tag.text()).toBe('Vue');
  });

  it('defaults to the neutral tone', () => {
    expect(mount(AppTag).classes()).toContain('app-tag--neutral');
  });

  it('keeps the status text readable and the dot decorative', () => {
    const badge = mount(AppStatusBadge, {
      props: { tone: Tone.PLANNED },
      slots: { default: 'Planned' },
    });
    expect(badge.text()).toBe('Planned');
    expect(badge.get('.app-status-badge__dot').attributes('aria-hidden')).toBe('true');
  });
});
