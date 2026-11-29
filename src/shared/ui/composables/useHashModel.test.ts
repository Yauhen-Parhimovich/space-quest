import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, nextTick } from 'vue';

import { useHashModel } from './useHashModel.ts';

const layers = ['brief', 'engineering', 'explore'] as const;

function mountHost() {
  let model: ReturnType<typeof useHashModel<(typeof layers)[number]>> | undefined;
  const wrapper = mount(
    defineComponent({
      setup() {
        model = useHashModel(layers, 'brief');
        return {};
      },
      template: '<div />',
    }),
  );
  if (!model) {
    throw new Error('useHashModel was not called');
  }
  return { wrapper, model };
}

afterEach(() => {
  history.replaceState(null, '', '/');
});

describe('useHashModel', () => {
  it('reads an allowed id from the hash on mount', () => {
    history.replaceState(null, '', '/case#engineering');
    expect(mountHost().model.value).toBe('engineering');
  });

  it('falls back for unknown or missing hashes', () => {
    history.replaceState(null, '', '/case#unknown');
    expect(mountHost().model.value).toBe('brief');
  });

  it('writes the selection to the hash, clearing it for the fallback', async () => {
    history.replaceState(null, '', '/case?x=1');
    const { model } = mountHost();

    model.value = 'explore';
    await nextTick();
    expect(location.hash).toBe('#explore');
    expect(location.search).toBe('?x=1');

    model.value = 'brief';
    await nextTick();
    expect(location.hash).toBe('');
  });

  it('follows hash changes and stops after unmount', () => {
    const { wrapper, model } = mountHost();

    location.hash = 'explore';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(model.value).toBe('explore');

    wrapper.unmount();
    location.hash = 'engineering';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(model.value).toBe('explore');
  });
});
