<template>
  <div class="case-brief">
    <section v-for="block in blocks" :key="block.id" class="case-brief__block">
      <h2 class="dq-eyebrow">{{ block.title }}</h2>
      <p class="case-brief__text dq-lead">{{ block.text }}</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { CaseStudy } from '@modules/content';

/** Brief layer (30–60 s): the problem, the approach and the outcome. */
const { brief } = defineProps<{ brief: CaseStudy['brief'] }>();

const { t } = useI18n();

const blocks = computed(() => [
  { id: 'problem', title: t('case.brief.problem'), text: brief.problem },
  { id: 'decision', title: t('case.brief.decision'), text: brief.decision },
  { id: 'outcome', title: t('case.brief.outcome'), text: brief.outcome },
]);
</script>

<style scoped>
.case-brief {
  display: grid;
  gap: var(--dq-space-6);
}

.case-brief__block {
  display: grid;
  gap: var(--dq-space-2);
}

.case-brief__text {
  max-width: 68ch;
}
</style>
