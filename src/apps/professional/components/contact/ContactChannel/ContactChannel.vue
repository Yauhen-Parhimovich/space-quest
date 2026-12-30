<template>
  <app-card tag="article" :aria-labelledby="headingId">
    <div class="contact-channel">
      <p class="dq-eyebrow">{{ eyebrow }}</p>
      <h2 :id="headingId" class="dq-heading-sm">{{ title }}</h2>
      <p class="contact-channel__value">{{ value }}</p>
      <p class="contact-channel__note dq-body-sm">{{ note }}</p>
      <div class="contact-channel__actions">
        <app-button :href="href" v-bind="linkAttrs">
          {{ actionLabel }}
          <span v-if="newTab" class="dq-visually-hidden">({{ newTabLabel }})</span>
        </app-button>
        <app-copy-button
          :value="value"
          :label="copyLabel"
          :copied-label="copiedLabel"
          :failed-label="copyFailedLabel"
        />
      </div>
    </div>
  </app-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { AppButton, AppCard, AppCopyButton } from '@shared/ui';

import type { ContactChannelProps } from './ContactChannel.types.ts';

/** Один способ связаться с автором: адрес, ссылка для его открытия и кнопка копирования. */
const { href, newTab = false } = defineProps<ContactChannelProps>();

const linkAttrs = computed(() => (newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}));
</script>

<style scoped src="./ContactChannel.css" />
