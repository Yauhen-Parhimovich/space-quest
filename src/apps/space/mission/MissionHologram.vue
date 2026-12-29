<template>
  <div v-if="isShown" :class="classes" :style="rootStyle">
    <span class="mission-hologram__cone" :style="styles.cone" aria-hidden="true" />
    <span class="mission-hologram__pool" :style="styles.pool" aria-hidden="true" />
    <div class="mission-hologram__body" :style="styles.body">
      <img
        class="mission-hologram__image"
        :src="src"
        :alt="alt"
        :aria-describedby="describedBy"
        decoding="async"
        @error="handleError"
      />
      <span class="mission-hologram__scan" aria-hidden="true" />
      <span class="mission-hologram__band" aria-hidden="true" />
      <span v-if="glowStyle" class="mission-hologram__glow" :style="glowStyle" aria-hidden="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from 'vue';

import { QualityPreset } from '@modules/renderer';
import { AssetTier, findAsset, getAssetUrl, SPACE_ASSETS } from '@modules/space-assets';

import { getHologramLayout, HologramMount } from './hologram';
import type { PixelBox } from './hologram';
import type { MissionHologramProps } from './MissionHologram.types.ts';

/**
 * Нарисованная голограмма кейса (10.S8, макет 10.D8): картинка на чёрном поверх комнаты, весь
 * слой ложится на фон экраном (`screen`, флаг фона `lightOverlay`) — чёрное прозрачно. Остриё
 * стоит на проекторе комнаты, под ним конус и свечение; голограмма в рамке (G-03) — без конуса,
 * светится поле вокруг неё; кристалл (H-04) стоит на кристалле комнаты, свечение под ним слабее.
 * Живая — проявляется снизу вверх, медленно покачивается, мерцает, по ней бегут сканлинии и светлая полоса, конус пульсирует, узел
 * выбранного слоя светится; без анимации — статичный кадр. Комната не двигается (живой фон без
 * параллакса), поэтому голограмма и метки на её узлах стоят вместе с ней.
 */
const props = defineProps<MissionHologramProps>();

const isFailed = shallowRef(false);

const src = computed(() => {
  const asset = findAsset(SPACE_ASSETS, props.hologram.asset);
  const tier = props.quality === QualityPreset.LOW ? AssetTier.LIGHT : AssetTier.FULL;
  return asset ? getAssetUrl(asset, tier, import.meta.env.BASE_URL) : '';
});

const isShown = computed(() => Boolean(src.value) && !isFailed.value);

const classes = computed(() => ({
  'mission-hologram': true,
  'mission-hologram--animated': props.animated,
  'mission-hologram--framed': props.hologram.mount === HologramMount.FRAME,
  'mission-hologram--crystal': props.hologram.mount === HologramMount.CRYSTAL,
}));

const rootStyle = computed(() => ({ '--hologram-tone': props.hologram.tone }));

const styles = computed(() => {
  const from = props.project(props.frame.from);
  const to = props.project(props.frame.to);
  const base = props.project(props.hologram.base);
  if (!from || !to || !base) {
    const hidden = { display: 'none' };
    return { body: hidden, cone: hidden, pool: hidden };
  }
  const layout = getHologramLayout(from, to, base, props.hologram.mount);
  return {
    body: toStyle(layout.body),
    cone: layout.cone ? toStyle(layout.cone) : { display: 'none' },
    pool: toStyle(layout.pool),
  };
});

/** Свечение узла выбранного слоя — в долях картинки, покачивается вместе с ней. */
const glowStyle = computed(() => {
  const node = props.hologram.nodes[props.layer];
  return node ? { left: `${node.at.u * 100}%`, top: `${node.at.v * 100}%` } : undefined;
});

function toStyle(box: PixelBox): Record<string, string> {
  return {
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  };
}

/** Картинка не загрузилась — голограммы нет, комната остаётся; без «битой» картинки с alt. */
function handleError(): void {
  isFailed.value = true;
}
</script>

<style scoped src="./MissionHologram.css" />
