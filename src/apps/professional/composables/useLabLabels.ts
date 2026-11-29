import { computed } from 'vue';
import type { ComputedRef } from 'vue';

import type { LabLabels } from '@modules/lab';

/** Локализованные подписи воркспейса лаборатории — общие для всех песочниц. */
export function useLabLabels(): ComputedRef<LabLabels> {
  const { t } = useI18n();

  return computed(() => ({
    tabs: {
      demo: t('lab.workspace.tabs.demo'),
      code: t('lab.workspace.tabs.code'),
      story: t('lab.workspace.tabs.story'),
    },
    tabList: t('lab.workspace.tabList'),
    task: t('lab.workspace.task'),
    synthetic: t('lab.workspace.synthetic'),
    fixture: t('lab.workspace.fixture'),
    reset: t('lab.workspace.reset'),
    controls: t('lab.workspace.controls'),
    visual: t('lab.workspace.visual'),
    inspector: t('lab.workspace.inspector'),
    valid: t('lab.workspace.valid'),
    invalid: t('lab.workspace.invalid'),
    dirty: t('lab.workspace.dirty'),
    state: t('lab.workspace.state'),
    issues: t('lab.workspace.issues'),
    log: t('lab.workspace.log'),
    emptyLog: t('lab.workspace.emptyLog'),
    actions: {
      control: t('lab.workspace.actions.control'),
      fixture: t('lab.workspace.actions.fixture'),
      reset: t('lab.workspace.actions.reset'),
    },
  }));
}
