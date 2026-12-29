import type { NebulaOutput } from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type NebulaPreviewLabels = {
  /** Описание картинки для скринридера. */
  canvas: string;
  samples: string;
  /** Система просит меньше движения: кадр неподвижен при любой скорости. */
  reducedMotion: string;
  unsupported: string;
};

export type NebulaPreviewProps = {
  output: NebulaOutput;
  labels: NebulaPreviewLabels;
};
