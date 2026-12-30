<template>
  <div class="architecture-screen">
    <screen-header class="architecture-screen__heading" v-bind="header" />
    <section class="architecture-screen__schema" aria-labelledby="arch-schema-title">
      <div class="architecture-screen__bar">
        <h2 id="arch-schema-title" class="architecture-screen__code dq-mono">
          {{ labels.schemaLabel }}
        </h2>
        <p class="architecture-screen__legend">
          <span class="architecture-screen__chip architecture-screen__chip--on">
            {{ labels.live }}
          </span>
          <span class="architecture-screen__chip">{{ labels.planned }}</span>
        </p>
      </div>
      <div class="architecture-screen__field" role="group" :aria-label="labels.schemaLabel">
        <div
          v-for="band in bands"
          :key="band.layer"
          class="architecture-screen__band"
          :style="band.style"
          aria-hidden="true"
        >
          <span class="architecture-screen__code architecture-screen__code--muted dq-mono">
            {{ band.title }}
          </span>
        </div>
        <svg
          class="architecture-screen__edges"
          :viewBox="viewBox"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path v-for="edge in edges" :key="edge.id" :d="edge.path" :class="edge.className" />
        </svg>
        <section
          v-for="group in layers"
          :key="group.layer"
          class="architecture-screen__layer"
          :aria-labelledby="group.titleId"
        >
          <h3 :id="group.titleId" class="architecture-screen__layer-title dq-mono">
            {{ group.title }}
          </h3>
          <ul class="architecture-screen__nodes">
            <li
              v-for="node in group.nodes"
              :key="node.id"
              class="architecture-screen__slot"
              :style="node.style"
            >
              <button
                type="button"
                :class="node.className"
                :aria-pressed="node.pressed"
                @click="handleSelect(node.id)"
              >
                <span class="architecture-screen__name">{{ node.name }}</span>
                <span class="architecture-screen__sub dq-mono"
                  ><template v-for="part in node.sub" :key="part">{{ part }}<wbr /></template
                ></span>
                <span :class="node.chipClass">{{ node.status }}</span>
              </button>
            </li>
          </ul>
        </section>
      </div>
      <p class="architecture-screen__note">{{ labels.note }} {{ labels.hint }}</p>
    </section>
    <section class="architecture-screen__detail" aria-labelledby="arch-detail-title">
      <p class="architecture-screen__code dq-mono">{{ labels.selected }}</p>
      <div class="architecture-screen__title-row">
        <h2 id="arch-detail-title" class="architecture-screen__title">{{ detail.name }}</h2>
        <span :class="detail.chipClass">{{ detail.status }}</span>
      </div>
      <p class="architecture-screen__sub dq-mono">
        <template v-for="part in detail.sub" :key="part">{{ part }}<wbr /></template>
      </p>
      <p class="architecture-screen__text">{{ detail.text }}</p>
      <dl class="architecture-screen__facts">
        <div class="architecture-screen__fact">
          <dt>{{ labels.path }}</dt>
          <dd class="architecture-screen__paths">
            <code v-for="path in detail.paths" :key="path.id"
              ><template v-for="part in path.parts" :key="part">{{ part }}<wbr /></template
            ></code>
          </dd>
        </div>
        <div
          v-for="relation in detail.relations"
          :key="relation.id"
          class="architecture-screen__fact"
        >
          <dt>{{ relation.title }}</dt>
          <dd class="architecture-screen__links">
            <button
              v-for="link in relation.links"
              :key="link.id"
              class="architecture-screen__link dq-touch-target dq-mono"
              type="button"
              @click="handleSelect(link.id)"
            >
              {{ link.name }}
            </button>
            <span v-if="relation.isEmpty" class="architecture-screen__none">{{ labels.none }}</span>
          </dd>
        </div>
      </dl>
      <div class="architecture-screen__renderer" role="group" aria-labelledby="arch-renderer-title">
        <h2 id="arch-renderer-title" class="architecture-screen__code dq-mono">
          {{ labels.rendererTitle }}
        </h2>
        <p class="architecture-screen__lead">{{ labels.rendererLead }}</p>
        <ul class="architecture-screen__modes">
          <li v-for="mode in modes" :key="mode.id" :class="mode.className">
            {{ mode.name }}
          </li>
        </ul>
        <p class="architecture-screen__contract">{{ labels.contract }}</p>
        <pre class="architecture-screen__code-block dq-mono">{{ contract }}</pre>
      </div>
      <p class="architecture-screen__notice">{{ labels.notice }}</p>
    </section>
    <scene-backdrop class="architecture-screen__scene" :painted="painted" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

import { RenderMode } from '@modules/renderer';
import { VistaBackdrop } from '@modules/space-assets';

import {
  ARCH_SCHEMA_BANDS,
  ARCH_SCHEMA_SIZE,
  ArchNodeId,
  ArchStatus,
  buildArchEdges,
  buildArchLayers,
  checkLinked,
  DEFAULT_ARCH_NODE,
  getArchNode,
  getDependencies,
  getDependents,
  getNodeBox,
  RENDER_MODE_STATUSES,
  SCENE_CONTRACT_SNIPPET,
  splitPath,
  toSchemaPercent,
} from '../architecture';
import { SceneBackdrop, ScreenHeader } from '../components';
import { useSpaceContext } from '../composables';
import { useRenderSettings } from '../scene';
import type { ArchNode, SchemaBox } from '../architecture';

/**
 * Architecture Explorer (макеты 1:73–1:75): планета на туманности в расфокусе фоном; слева на
 * стекле схема в три полосы (приложения, модули, общий UI) со связями из графа, связи выбранного
 * узла подсвечены; справа — выбранный модуль и сменный рендерер с контрактом сцены. Схема —
 * реальные границы кода, планируемые узлы помечены. На узком поле (окно уже 1260 px) схема — плитки по слоям.
 */
const { texts } = useSpaceContext();

const settings = useRenderSettings();

const selected = ref<ArchNodeId>(DEFAULT_ARCH_NODE);

const header = computed(() => texts.planned.architecture);

const painted = computed(() => ({
  backdrop: VistaBackdrop.PLANET,
  quality: settings.value.quality,
  blurred: true,
}));

const labels = computed(() => ({
  ...texts.architecture,
  live: texts.architecture.status[ArchStatus.LIVE],
  planned: texts.architecture.status[ArchStatus.PLANNED],
}));

const viewBox = `0 0 ${ARCH_SCHEMA_SIZE.width} ${ARCH_SCHEMA_SIZE.height}`;

const contract = SCENE_CONTRACT_SNIPPET.join('\n');

const bands = computed(() =>
  buildArchLayers().map((group) => ({
    layer: group.layer,
    title: texts.architecture.layers[group.layer],
    style: toSlotStyle(ARCH_SCHEMA_BANDS[group.layer]),
  })),
);

const edges = computed(() =>
  buildArchEdges(selected.value).map((edge) => ({
    id: edge.id,
    path: edge.path,
    className: getEdgeClass(edge.hot),
  })),
);

const layers = computed(() =>
  buildArchLayers().map((group) => ({
    layer: group.layer,
    titleId: `arch-layer-${group.layer}`,
    title: texts.architecture.layers[group.layer],
    nodes: group.nodes.map((node) => ({
      id: node.id,
      name: texts.architecture.nodes[node.id].name,
      sub: splitPath(texts.architecture.nodes[node.id].sub),
      status: texts.architecture.status[node.status],
      chipClass: getChipClass(node.status),
      pressed: node.id === selected.value,
      className: getNodeClass(node.id),
      style: toSlotStyle(getNodeBox(node.id)),
    })),
  })),
);

const detail = computed(() => {
  const id = selected.value;
  const node = texts.architecture.nodes[id];
  const status = getArchNode(id)?.status ?? ArchStatus.PLANNED;
  return {
    name: node.name,
    sub: splitPath(node.sub),
    text: node.text,
    status: texts.architecture.status[status],
    chipClass: getChipClass(status),
    paths: (getArchNode(id)?.paths ?? []).map((path) => ({ id: path, parts: splitPath(path) })),
    relations: [
      buildRelation('depends-on', texts.architecture.dependsOn, getDependencies(id)),
      buildRelation('used-by', texts.architecture.usedBy, getDependents(id)),
    ],
  };
});

/** Режимы рендерера: текущий режим сцены подсвечен. */
const modes = computed(() =>
  RENDER_MODE_STATUSES.map((item) => ({
    id: item.mode,
    name: texts.architecture.modes[item.mode],
    className: getModeClass(item.mode),
  })),
);

/** Место на поле схемы — CSS-переменными: стили решают, применять ли их (на мобильном — нет). */
function toSlotStyle(box: SchemaBox): Record<string, string> {
  const { left, top, width, height } = toSchemaPercent(box);
  return { '--slot-left': left, '--slot-top': top, '--slot-width': width, '--slot-height': height };
}

function getEdgeClass(hot: boolean): string[] {
  const base = 'architecture-screen__edge';
  return hot ? [base, `${base}--hot`] : [base];
}

function getChipClass(status: ArchStatus): string[] {
  const base = 'architecture-screen__chip';
  return status === ArchStatus.LIVE ? [base, `${base}--on`] : [base];
}

function getModeClass(mode: RenderMode): string[] {
  const base = 'architecture-screen__chip';
  return mode === settings.value.mode ? [base, `${base}--on`] : [base];
}

function getNodeClass(id: ArchNodeId): string[] {
  const base = 'architecture-screen__node';
  const node = getArchNode(id);
  const inner = node?.id === ArchNodeId.PROGRESS ? [`${base}--inner`] : [];
  if (id === selected.value) {
    return [base, `${base}--selected`, ...inner];
  }
  if (checkLinked(selected.value, id)) {
    return [base, `${base}--linked`, ...inner];
  }
  return [base, `${base}--dimmed`, ...inner];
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
