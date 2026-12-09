import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';

import { SceneNotice } from './scene.enums.ts';
import { useSceneNoticeStore } from './useSceneNoticeStore.ts';

describe('useSceneNoticeStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('shows one notice at a time and dismisses it', () => {
    const store = useSceneNoticeStore();
    store.show(SceneNotice.BACKDROP_FAILED);
    expect(store.notice).toBe(SceneNotice.BACKDROP_FAILED);

    store.dismiss();
    expect(store.notice).toBeUndefined();
  });

  it('turns a retry into a request and closes the notice', () => {
    const store = useSceneNoticeStore();
    store.show(SceneNotice.BACKDROP_FAILED);
    store.requestRetry();
    expect(store.retryRequest).toBe(1);
    expect(store.notice).toBeUndefined();
  });

  it('drops the backdrop notice when a backdrop leaves', () => {
    const store = useSceneNoticeStore();
    store.show(SceneNotice.BACKDROP_FAILED);
    store.dismissBackdrop();
    expect(store.notice).toBeUndefined();
  });
});
