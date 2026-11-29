<template>
  <div class="widget-preview">
    <p class="widget-preview__status" role="status">
      <app-status-badge :tone="status.tone">{{ status.label }}</app-status-badge>
    </p>

    <dl class="widget-preview__counts">
      <div v-for="count in counts" :key="count.id" class="widget-preview__count">
        <dt class="widget-preview__term">{{ count.label }}</dt>
        <dd class="widget-preview__value dq-mono">{{ count.value }}</dd>
      </div>
    </dl>

    <div class="widget-preview__hosts">
      <section class="widget-preview__host">
        <h4 class="widget-preview__title dq-caption">{{ labels.hosts.vue }}</h4>
        <rating-vue-host
          v-if="isReady"
          :key="runId"
          :value="output.value"
          :label="labels.widget"
          :leaky="isLeaky"
          :scope="scope"
          @rate="handleVueRate"
        />
      </section>
      <section class="widget-preview__host">
        <h4 class="widget-preview__title dq-caption">{{ labels.hosts.vanilla }}</h4>
        <div ref="vanillaRoot" />
      </section>
    </div>

    <section class="widget-preview__host">
      <h4 class="widget-preview__title dq-caption">{{ labels.events }}</h4>
      <p class="widget-preview__event dq-mono" aria-live="polite">{{ lastEvent }}</p>
    </section>

    <div ref="cycleRoot" hidden />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  createApp,
  nextTick,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue';

import { AppStatusBadge, Tone } from '@shared/ui';

import { createListenerScope } from '../element';
import { mountVanillaHost } from '../hosts';
import { HostKind } from '../model';
import RatingVueHost from './RatingVueHost.vue';
import type { ListenerScope, MountedHost, RatingChangeDetail } from '../model';
import type { WidgetPreviewProps } from './WidgetPreview.types.ts';

/**
 * Два хоста одного custom element. Выбранный хост монтирует и размонтирует виджет `cycles` раз
 * в скрытом контейнере, затем превью считает живые подписки — модель эксперимента предсказывает
 * это число, превью измеряет его на настоящих элементах.
 */
const { output, labels } = defineProps<WidgetPreviewProps>();

const vanillaRoot = useTemplateRef<HTMLElement>('vanillaRoot');
const cycleRoot = useTemplateRef<HTMLElement>('cycleRoot');
const scope = shallowRef<ListenerScope>(createListenerScope());
const isReady = shallowRef(false);
const runId = shallowRef(0);
const measured = shallowRef<number | null>(null);
const lastEvent = shallowRef(labels.noEvents);
let vanillaHost: MountedHost | null = null;

const isLeaky = computed(() => !output.cleanup);

const status = computed(() =>
  output.leaked > 0
    ? { tone: Tone.DANGER, label: labels.leak }
    : { tone: Tone.SUCCESS, label: labels.clean },
);

const counts = computed(() => [
  { id: 'expected', label: labels.expected, value: output.expectedListeners },
  { id: 'measured', label: labels.measured, value: measured.value ?? '…' },
  { id: 'leaked', label: labels.leaked, value: output.leaked },
]);

function describeEvent(host: HostKind, { value, previous }: RatingChangeDetail): string {
  return `${labels.hosts[host]}: dq-rate { value: ${value}, previous: ${previous} }`;
}

function handleVueRate(detail: RatingChangeDetail): void {
  lastEvent.value = describeEvent(HostKind.VUE, detail);
}

function handleVanillaRate(detail: RatingChangeDetail): void {
  lastEvent.value = describeEvent(HostKind.VANILLA, detail);
}

/** Один цикл mount → unmount выбранного хоста. */
function cycleHost(container: HTMLElement, currentScope: ListenerScope): void {
  const options = {
    value: output.value,
    label: labels.widget,
    leaky: isLeaky.value,
    scope: currentScope,
  };
  if (output.host === HostKind.VANILLA) {
    mountVanillaHost(container, { ...options, onRate: handleVanillaRate }).unmount();
    return;
  }
  const target = document.createElement('div');
  container.append(target);
  const app = createApp(RatingVueHost, options);
  app.mount(target);
  app.unmount();
  target.remove();
}

/** Новый прогон: прежние подписки снимаются целиком, как при уходе со страницы. */
async function runCycles(): Promise<void> {
  scope.value.dispose();
  const currentScope = createListenerScope();
  scope.value = currentScope;
  runId.value += 1;
  measured.value = null;
  vanillaHost?.unmount();
  vanillaHost = null;
  if (cycleRoot.value !== null) {
    for (let cycle = 0; cycle < output.cycles; cycle += 1) {
      cycleHost(cycleRoot.value, currentScope);
    }
  }
  if (vanillaRoot.value !== null) {
    vanillaHost = mountVanillaHost(vanillaRoot.value, {
      value: output.value,
      label: labels.widget,
      leaky: isLeaky.value,
      scope: currentScope,
      onRate: handleVanillaRate,
    });
  }
  await nextTick();
  measured.value = currentScope.count();
}

watch(
  () => output,
  async () => {
    await runCycles();
  },
);

onMounted(async () => {
  isReady.value = true;
  await runCycles();
});

onBeforeUnmount(() => {
  vanillaHost?.unmount();
  scope.value.dispose();
});
</script>

<style scoped src="./WidgetPreview.css" />
