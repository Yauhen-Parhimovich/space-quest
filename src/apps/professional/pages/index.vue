<template>
  <section v-if="profile" class="home-intro" aria-labelledby="home-title">
    <p class="dq-eyebrow">{{ profile.name }} / {{ profile.role }}</p>
    <h1 id="home-title" class="dq-display">{{ profile.headline }}</h1>
    <p class="home-intro__summary dq-lead">{{ profile.summary }}</p>
    <div class="home-intro__actions">
      <ButtonLink :to="getLocalizedPath(Section.PROJECTS)">{{ t('nav.projects') }}</ButtonLink>
      <ButtonLink :to="getLocalizedPath(Section.RESUME)" :variant="ButtonVariant.SECONDARY">
        {{ t('nav.resume') }}
      </ButtonLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ButtonLink } from '~/components';
import { useContentBundle, usePageSeo, useShellNav } from '~/composables';
import { Section } from '~/model';
import { computed } from 'vue';

import { ButtonVariant } from '@shared/ui';

const { t } = useI18n();
const { getLocalizedPath } = useShellNav();
const { data: content } = await useContentBundle();

const profile = computed(() => content.value?.profile);

usePageSeo(
  () => (profile.value ? `${profile.value.name} — ${profile.value.role}` : ''),
  () => profile.value?.headline ?? '',
);
</script>

<style scoped>
.home-intro {
  display: grid;
  gap: var(--dq-space-5);
  max-width: 900px;
  padding-block: var(--dq-space-10);
}

.home-intro__summary {
  max-width: 680px;
  color: var(--dq-color-text-muted);
}

.home-intro__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dq-space-3);
}
</style>
