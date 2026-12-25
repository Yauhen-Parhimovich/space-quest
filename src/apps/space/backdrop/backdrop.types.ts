import type { Ref } from 'vue';

import type { LiveMode } from '@modules/live-backdrop';
import type { FramePoint } from '@modules/space-assets';

/** Стиль, который ставит элемент в пиксели области фона. */
export type PixelStyle = Record<string, string>;

/** Метка, вставшая на фон: исходная метка и её место в области. */
export type PlacedAnchor<T extends { point: FramePoint }> = { anchor: T; style: PixelStyle };

/** Что запрошено у живого фона и что у сцены есть для него. */
export type LiveModeInput = {
  requested: LiveMode | undefined;
  /** У ассета есть маска слоёв. */
  hasMask: boolean;
  /** Фон отмечен живой сценой без маски (`live` в реестре). */
  isLiveScene: boolean;
  blurred: boolean;
};

/** Состояние загрузки картинки фона (9.D3). */
export type BackdropLoading = {
  isLoaded: Readonly<Ref<boolean>>;
  isFailed: Readonly<Ref<boolean>>;
  /** Картинка грузится дольше задержки плашки — плашку пора показать. */
  isSlow: Readonly<Ref<boolean>>;
  /** Номер попытки загрузки: новая попытка — новый `<img>`. */
  attempt: Readonly<Ref<number>>;
  /** Новая загрузка; `isShown = false` (картинки нет) — сразу ошибка. */
  load: (isShown: boolean) => void;
  /** Ещё одна попытка той же картинки. */
  retry: () => void;
  handleLoad: () => void;
  handleError: () => void;
};

/** Roving tabindex меток фона (9.D3). */
export type AnchorRoving = {
  handleKeydown: (event: KeyboardEvent) => void;
};
