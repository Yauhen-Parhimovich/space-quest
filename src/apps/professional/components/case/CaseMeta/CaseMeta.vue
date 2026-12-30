<template>
  <aside class="case-meta" :aria-labelledby="headingId">
    <app-card tag="section">
      <template #header>
        <h2 :id="headingId" class="dq-eyebrow">{{ labels.title }}</h2>
      </template>
      <dl class="case-meta__list">
        <div v-for="row in rows" :key="row.id" class="case-meta__row">
          <dt>{{ row.term }}</dt>
          <dd v-if="row.hasLinks" class="case-meta__links">
            <text-link v-for="link in row.links" :key="link.id" standalone :to="link.to">
              {{ link.label }}
            </text-link>
          </dd>
          <dd v-else>{{ row.value }}</dd>
        </div>
        <div v-if="hasStack" class="case-meta__stack">
          <dt>{{ labels.stack }}</dt>
          <dd>
            <app-tag v-for="tech in item.stack" :key="tech">{{ tech }}</app-tag>
          </dd>
        </div>
      </dl>
      <template v-if="missionUrl" #footer>
        <app-button
          class="case-meta__space"
          :href="missionUrl"
          :variant="ButtonVariant.SECONDARY"
          :size="ButtonSize.SM"
        >
          {{ labels.spaceCta }} <span aria-hidden="true">↗</span>
        </app-button>
      </template>
    </app-card>
    <p class="case-meta__notice dq-body-sm">{{ labels.notice }}</p>
  </aside>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';
import { getCaseStatus, getLabPath } from '~/model';
import { computed, useId } from 'vue';

import { AppButton, AppCard, AppTag, ButtonSize, ButtonVariant } from '@shared/ui';
import { DemoKind } from '@modules/content';

import type { CaseMetaLink, CaseMetaProps, CaseMetaRow } from './CaseMeta.types.ts';

/**
 * Боковая панель кейса: тип, статус, демонстрация (ссылки на работающие песочницы
 * кейса, иначе вид демо), стек, примечание и единственный на странице мост в Dev Quest Space.
 */
const { item, sandboxes, missionUrl } = defineProps<CaseMetaProps>();

const { t } = useI18n();
const localePath = useLocalePath();
const headingId = useId();

const labels = computed(() => ({
  title: t('case.meta.title'),
  stack: t('case.meta.stack'),
  spaceCta: t(`case.meta.spaceCta.${item.kind}`),
  notice: t(`case.meta.notice.${item.kind}`),
}));
/** Пустой стек — не подтверждён (личные проекты), строки нет. */
const hasStack = computed(() => item.stack.length > 0);
const demoValue = computed(() =>
  item.publication.demo === DemoKind.NONE
    ? t('case.meta.demoNone')
    : t(`projects.demo.${item.publication.demo}.label`),
);
const sandboxLinks = computed<CaseMetaLink[]>(() =>
  sandboxes.map(({ id, slug, title }) => ({
    id,
    label: t('case.meta.sandbox', { title }),
    to: localePath(getLabPath(slug)),
  })),
);
const rows = computed<CaseMetaRow[]>(() => [
  toRow('kind', t('case.meta.kind'), t(`projects.kind.${item.kind}`)),
  toRow('status', t('case.meta.status'), t(`projects.status.${getCaseStatus(item)}.label`)),
  toRow('demo', t('case.meta.demo'), demoValue.value, sandboxLinks.value),
]);

function toRow(id: string, term: string, value: string, links: CaseMetaLink[] = []): CaseMetaRow {
  return { id, term, value, links, hasLinks: links.length > 0 };
}
</script>

<style scoped src="./CaseMeta.css" />
