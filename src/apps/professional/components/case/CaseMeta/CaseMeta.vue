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
            <text-link v-for="link in row.links" :key="link.id" :to="link.to">
              {{ link.label }}
            </text-link>
          </dd>
          <dd v-else>{{ row.value }}</dd>
        </div>
      </dl>
      <template v-if="missionUrl" #footer>
        <app-button :href="missionUrl" :variant="ButtonVariant.SECONDARY" :size="ButtonSize.SM">
          <span aria-hidden="true">◉</span> {{ labels.missionCta }}
        </app-button>
      </template>
    </app-card>
    <p class="case-meta__notice dq-body-sm">{{ labels.notice }}</p>
  </aside>
</template>

<script setup lang="ts">
import { TextLink } from '~/components/TextLink';
import { getLabPath } from '~/model';
import { computed, useId } from 'vue';

import { AppButton, AppCard, ButtonSize, ButtonVariant } from '@shared/ui';
import { DemoKind } from '@modules/content';

import type { CaseMetaLink, CaseMetaProps, CaseMetaRow } from './CaseMeta.types.ts';

/**
 * Боковая панель кейса: тип, статус публикации, демонстрация (ссылки на работающие песочницы
 * кейса, иначе вид демо), сектор Space и примечание.
 */
const { item, sector, sandboxes, missionUrl } = defineProps<CaseMetaProps>();

const { t } = useI18n();
const localePath = useLocalePath();
const headingId = useId();

const labels = computed(() => ({
  title: t('case.meta.title'),
  missionCta: t('case.explore.missionCta'),
  notice: t(`case.meta.notice.${item.kind}`),
}));
const demoValue = computed(() =>
  item.publication.demo === DemoKind.NONE
    ? t('case.meta.demoNone')
    : t(`projects.demo.${item.publication.demo}.label`),
);
const sandboxLinks = computed<CaseMetaLink[]>(() =>
  sandboxes.map(({ id, slug }) => ({
    id,
    label: t('case.meta.sandbox', { id }),
    to: localePath(getLabPath(slug)),
  })),
);
const rows = computed<CaseMetaRow[]>(() => [
  toRow('kind', t('case.meta.kind'), t(`projects.kind.${item.kind}`)),
  toRow('status', t('case.meta.status'), t(`projects.status.${item.publication.status}.label`)),
  toRow('demo', t('case.meta.demo'), demoValue.value, sandboxLinks.value),
  toRow('sector', t('case.meta.sector'), sector?.name ?? '—'),
]);

function toRow(id: string, term: string, value: string, links: CaseMetaLink[] = []): CaseMetaRow {
  return { id, term, value, links, hasLinks: links.length > 0 };
}
</script>

<style scoped src="./CaseMeta.css" />
