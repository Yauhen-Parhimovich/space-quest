import type { LiveMode } from '@modules/live-backdrop';
import type { QualityPreset } from '@modules/renderer';
import type { FocusFraming, FramePoint, ScreenPoint } from '@modules/space-assets';

/** Метка на фоне: id содержимого и точка кадра из карты точек. */
export type BackdropAnchor = { id: string; point: FramePoint };

export type PaintedBackdropProps = {
  /** id фона в реестре (`StationBackdrop`). */
  backdrop: string;
  quality: QualityPreset;
  anchors?: readonly BackdropAnchor[];
  /** Фокус-кадр: точка, которую держать ближе к центру (мобильный — выбранная метка). */
  focus?: FramePoint;
  /**
   * Фокус в альбомной области (десктоп) вместо `focus`: кадр не ездит за выбором, а держит
   * точку, при которой метки не уходят под панели HUD.
   */
  landscapeFocus?: FramePoint;
  /**
   * Подача фокуса в портретной области (мобильный): увеличение и место выбранной метки — например,
   * выше нижней карточки. В альбомной области не действует.
   */
  portraitFraming?: FocusFraming;
  /** Расфокус под HUD-экранами: фон приглушён, метки не показываются. */
  blurred?: boolean;
  /** Доступное имя меток: с ним они — список (`list` / `listitem`). */
  anchorsLabel?: string;
  /** Подпись плашки загрузки («Загрузка сцены»); без неё плашки нет. */
  loadingLabel?: string;
  /**
   * Живой фон (9.R16): действует только у фона с живой сценой; под расфокусом и без слоёв — не
   * выше Lite. Без него — статичная картинка.
   */
  live?: LiveMode;
  /**
   * Слой `overlay` — свет (голограммы миссий, 10.S8): ложится на кадр экраном (`screen`), чёрное
   * прозрачно. Без флага — обычное наложение (тени и затемнения слоя работают).
   */
  lightOverlay?: boolean;
};

export type PaintedBackdropEmits = { failed: [] };

/** Перевод точки кадра в пиксели области фона (живой слой поверх картинки). */
export type ProjectPoint = (point: FramePoint) => ScreenPoint | undefined;

export type PaintedBackdropSlots = {
  anchor(props: { anchor: BackdropAnchor }): unknown;
  overlay(props: { project: ProjectPoint }): unknown;
};
