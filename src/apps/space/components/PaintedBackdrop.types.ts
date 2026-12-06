import type { QualityPreset } from '@modules/renderer';
import type { FramePoint } from '@modules/renderer-three';

/** Метка на фоне: id содержимого и точка кадра из карты точек. */
export type BackdropAnchor = { id: string; point: FramePoint };

export type PaintedBackdropProps = {
  /** id фона в реестре (`StationBackdrop`). */
  backdrop: string;
  quality: QualityPreset;
  anchors?: readonly BackdropAnchor[];
  /** Фокус-кадр: точка, которую держать ближе к центру (мобильный — выбранная метка). */
  focus?: FramePoint;
  /** Расфокус под HUD-экранами: фон приглушён, метки не показываются. */
  blurred?: boolean;
};

export type PaintedBackdropEmits = { failed: [] };

export type PaintedBackdropSlots = { anchor(props: { anchor: BackdropAnchor }): unknown };
