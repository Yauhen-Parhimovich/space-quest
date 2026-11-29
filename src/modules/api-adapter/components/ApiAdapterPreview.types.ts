import type {
  AdapterLayer,
  AdapterStage,
  ApiAdapterOutput,
  ApiAdapterTexts,
  LayerState,
} from '../model';

/** Подписи превью; приложение передаёт их уже локализованными. */
export type ApiAdapterPreviewLabels = {
  /** Доступное имя схемы слоёв. */
  pipeline: string;
  layers: Readonly<Record<AdapterLayer, string>>;
  states: Readonly<Record<LayerState, string>>;
  /** Итог: доменная модель получена. */
  stable: string;
  failures: Readonly<Record<AdapterStage, string>>;
  transport: string;
  domain: string;
  table: string;
  category: string;
  quantity: string;
  edited: string;
  /** Нет доменной модели — таблица и запрос не строятся. */
  noData: string;
  request: string;
};

export type ApiAdapterPreviewProps = {
  output: ApiAdapterOutput;
  texts: ApiAdapterTexts;
  labels: ApiAdapterPreviewLabels;
};
