<template>
  <span :class="classes"><slot /></span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import { Tone } from '@shared/ui/model';

/** Short label for technologies and topics. For publication status use `AppStatusBadge`. */
const { tone = Tone.NEUTRAL } = defineProps<{ tone?: Tone }>();

defineSlots<{ default(): unknown }>();

const classes = computed(() => ['app-tag', `app-tag--${tone}`]);
</script>

<style scoped src="./AppTag.css"></style>
