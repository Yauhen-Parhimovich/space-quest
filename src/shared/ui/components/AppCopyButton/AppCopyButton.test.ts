import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AppCopyButton from './AppCopyButton.vue';

const writeText = vi.fn<(text: string) => Promise<void>>();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('navigator', { clipboard: { writeText } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  writeText.mockReset();
});

function mountCopy() {
  return mount(AppCopyButton, {
    props: { value: 'hello@example.com', label: 'Copy', copiedLabel: 'Copied', resetAfter: 1000 },
  });
}

describe('AppCopyButton', () => {
  it('copies the value, announces success and resets', async () => {
    writeText.mockResolvedValue();
    const wrapper = mountCopy();

    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(writeText).toHaveBeenCalledWith('hello@example.com');
    expect(wrapper.emitted('copied')).toHaveLength(1);
    expect(wrapper.get('[role="status"]').text()).toBe('Copied');
    expect(wrapper.get('button').text()).toContain('Copied');

    vi.advanceTimersByTime(1000);
    await flushPromises();
    expect(wrapper.get('[role="status"]').text()).toBe('');
    expect(wrapper.get('button').text()).toContain('Copy');
  });

  it('announces a failure when the clipboard is unavailable', async () => {
    const error = new Error('denied');
    writeText.mockRejectedValue(error);
    const wrapper = mount(AppCopyButton, { props: { value: 'x', failedLabel: 'Failed' } });

    await wrapper.get('button').trigger('click');
    await flushPromises();
    expect(wrapper.emitted('failed')?.[0]).toEqual([error]);
    expect(wrapper.get('[role="status"]').text()).toBe('Failed');
  });
});
