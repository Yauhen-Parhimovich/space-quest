<template>
  <section class="home-highlights" :aria-label="labels.label">
    <dl class="home-highlights__list">
      <div class="home-highlights__item">
        <dt class="home-highlights__caption">{{ labels.yearsCaption }}</dt>
        <dd class="home-highlights__value dq-heading-sm">{{ years }}</dd>
      </div>
      <div class="home-highlights__item">
        <dt class="home-highlights__caption">{{ labels.stackCaption }}</dt>
        <dd class="home-highlights__value dq-heading-sm">{{ labels.stackValue }}</dd>
      </div>
      <div class="home-highlights__item">
        <dt class="home-highlights__caption">{{ labels.casesCaption }}</dt>
        <dd class="home-highlights__value dq-heading-sm">{{ caseCount }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';

/** Quick strip under the hero: numbers a recruiter scans first. Values come from content. */
const { years, caseCount } = defineProps<{ years: number; caseCount: number }>();

const { t } = useI18n();

const labels = computed(() => ({
  label: t('home.highlights.label'),
  yearsCaption: t('home.highlights.yearsCaption'),
  stackCaption: t('home.highlights.stackCaption'),
  stackValue: t('home.highlights.stackValue'),
  casesCaption: t('home.highlights.casesCaption'),
}));
</script>

<style scoped>
.home-highlights__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  overflow: hidden;
  background: var(--dq-color-surface-card);
  border: 1px solid var(--dq-color-line-base);
  border-radius: var(--dq-radius-xl);
}

.home-highlights__item {
  display: flex;
  flex-direction: column-reverse;
  gap: var(--dq-space-2);
  justify-content: flex-end;
  padding: var(--dq-space-5) var(--dq-space-6);
}

.home-highlights__item + .home-highlights__item {
  border-left: 1px solid var(--dq-color-line-base);
}

.home-highlights__caption {
  font-size: var(--dq-font-size-md);
  color: var(--dq-color-text-muted);
}

@media (width <= 780px) {
  .home-highlights__list {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-highlights__item + .home-highlights__item {
    border-top: 1px solid var(--dq-color-line-base);
    border-left: 0;
  }
}
</style>
