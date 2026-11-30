<template>
  <div class="architecture-screen">
    <screen-header v-bind="header" />
    <p class="architecture-screen__note dq-body-sm">{{ labels.note }}</p>
    <div class="architecture-screen__schema" role="group" :aria-label="labels.schemaLabel">
      <section
        v-for="group in layers"
        :key="group.layer"
        class="architecture-screen__layer"
        :aria-labelledby="group.titleId"
      >
        <h2 :id="group.titleId" class="dq-eyebrow">{{ group.title }}</h2>
        <ul class="architecture-screen__nodes">
          <li v-for="node in group.nodes" :key="node.id">
            <button
              type="button"
              :class="node.className"
              :aria-pressed="node.pressed"
              @click="handleSelect(node.id)"
            >
              <span class="architecture-screen__label">{{ node.name }}</span>
              <span class="architecture-screen__sub dq-body-sm">{{ node.sub }}</span>
              <app-status-badge :tone="node.tone">{{ node.status }}</app-status-badge>
            </button>
          </li>
        </ul>
      </section>
    </div>
    <app-card class="architecture-screen__detail" tag="section" aria-labelledby="arch-detail-title">
      <p class="dq-eyebrow">{{ detail.eyebrow }}</p>
      <h2 id="arch-detail-title" class="dq-heading-md">{{ detail.name }}</h2>
      <p class="architecture-screen__text dq-body">{{ detail.text }}</p>
      <dl class="architecture-screen__facts">
        <div class="architecture-screen__fact">
          <dt class="dq-eyebrow">{{ labels.path }}</dt>
          <dd class="architecture-screen__paths">
            <code v-for="path in detail.paths" :key="path" class="dq-body-sm">{{ path }}</code>
          </dd>
        </div>
        <div
          v-for="relation in detail.relations"
          :key="relation.id"
          class="architecture-screen__fact"
        >
          <dt class="dq-eyebrow">{{ relation.title }}</dt>
          <dd class="architecture-screen__links">
            <app-button
              v-for="link in relation.links"
              :key="link.id"
              :variant="ButtonVariant.QUIET"
              :size="ButtonSize.SM"
              @click="handleSelect(link.id)"
            >
              {{ link.name }}
            </app-button>
            <span v-if="relation.isEmpty" class="dq-body-sm">{{ labels.none }}</span>
          </dd>
        </div>
      </dl>
    </app-card>
    <section class="architecture-screen__renderer" aria-labelledby="arch-renderer-title">
      <h2 id="arch-renderer-title" class="dq-heading-md">{{ labels.rendererTitle }}</h2>
      <p class="architecture-screen__text dq-body">{{ labels.rendererLead }}</p>
      <ol class="architecture-screen__flow">
        <li class="architecture-screen__step">
          <span class="architecture-screen__label">{{ flow.app }}</span>
        </li>
        <li class="architecture-screen__step">
          <span class="architecture-screen__label">{{ labels.contract }}</span>
          <code class="dq-body-sm">{{ flow.contract }}</code>
        </li>
        <li class="architecture-screen__step">
          <ul class="architecture-screen__modes">
            <li v-for="mode in modes" :key="mode.id" class="architecture-screen__mode">
              <span class="architecture-screen__label">{{ mode.name }}</span>
              <app-status-badge :tone="mode.tone">{{ mode.status }}</app-status-badge>
            </li>
          </ul>
        </li>
      </ol>
      <p class="architecture-screen__notice dq-body-sm">{{ labels.notice }}</p>
    </section>
    <screen-actions :professional-label="labels.professional" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { AppButton, AppCard, AppStatusBadge, ButtonSize, ButtonVariant, Tone } from '@shared/ui';

import {
  ArchNodeId,
  ArchStatus,
  buildArchLayers,
  checkLinked,
  DEFAULT_ARCH_NODE,
  getArchNode,
  getDependencies,
  getDependents,
  RENDER_MODE_STATUSES,
} from '../architecture';
import { ScreenActions, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import type { ArchNode } from '../architecture';

/**
 * Architecture Explorer: слои репозитория, связи выбранного узла и сменный рендерер. Схема —
 * реальные границы кода, планируемые узлы помечены.
 */
const { texts } = useSpaceContext();

const selected = ref<ArchNodeId>(DEFAULT_ARCH_NODE);

const header = computed(() => texts.planned.architecture);

const labels = computed(() => ({ ...texts.architecture, professional: texts.professional }));

const layers = computed(() =>
  buildArchLayers().map((group) => ({
    layer: group.layer,
    titleId: `arch-layer-${group.layer}`,
    title: texts.architecture.layers[group.layer],
    nodes: group.nodes.map((node) => ({
      id: node.id,
      name: texts.architecture.nodes[node.id].name,
      sub: texts.architecture.nodes[node.id].sub,
      status: texts.architecture.status[node.status],
      tone: getTone(node.status),
      pressed: node.id === selected.value,
      className: getNodeClass(node.id),
    })),
  })),
);

const detail = computed(() => {
  const id = selected.value;
  const node = texts.architecture.nodes[id];
  return {
    eyebrow: `${texts.architecture.selected} / ${id}`,
    name: node.name,
    text: node.text,
    paths: getArchNode(id)?.paths ?? [],
    relations: [
      buildRelation('depends-on', texts.architecture.dependsOn, getDependencies(id)),
      buildRelation('used-by', texts.architecture.usedBy, getDependents(id)),
    ],
  };
});

const flow = computed(() => ({
  app: texts.architecture.nodes[ArchNodeId.SPACE].name,
  contract: texts.architecture.nodes[ArchNodeId.RENDERER].sub,
}));

const modes = computed(() =>
  RENDER_MODE_STATUSES.map((item) => ({
    id: item.mode,
    name: texts.architecture.modes[item.mode],
    status: texts.architecture.status[item.status],
    tone: getTone(item.status),
  })),
);

function getTone(status: ArchStatus): Tone {
  return status === ArchStatus.LIVE ? Tone.SUCCESS : Tone.PLANNED;
}

function getNodeClass(id: ArchNodeId): string[] {
  const base = 'architecture-screen__node';
  if (id === selected.value) {
    return [base, `${base}--selected`];
  }
  if (checkLinked(selected.value, id)) {
    return [base, `${base}--linked`];
  }
  return [base, `${base}--dimmed`];
}

/** Список связей выбранного узла; пустой список показывается словом «нет». */
function buildRelation(id: string, title: string, nodes: readonly ArchNode[]) {
  const links = nodes.map((node) => ({
    id: node.id,
    name: texts.architecture.nodes[node.id].name,
  }));
  return { id, title, links, isEmpty: links.length === 0 };
}

function handleSelect(id: ArchNodeId): void {
  selected.value = id;
}
</script>

<style scoped src="./ArchitectureScreen.css" />
