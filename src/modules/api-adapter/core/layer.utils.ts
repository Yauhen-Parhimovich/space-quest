import { ADAPTER_LAYERS, AdapterLayer, AdapterStage, ApiContract, LayerState } from '../model';
import type { AdapterResult, LayerStatus } from '../model';

type LayerStates = Readonly<Record<AdapterLayer, LayerState>>;

function getChangeState(contract: ApiContract): LayerState {
  return contract === ApiContract.V1 ? LayerState.STABLE : LayerState.CHANGED;
}

function getStates(source: ApiContract, target: ApiContract, result: AdapterResult): LayerStates {
  const transport = getChangeState(source);
  if (result.ok) {
    return {
      [AdapterLayer.TRANSPORT]: transport,
      [AdapterLayer.PARSER]: transport,
      [AdapterLayer.ADAPTER]: transport,
      [AdapterLayer.DOMAIN]: LayerState.STABLE,
      [AdapterLayer.VIEW]: LayerState.STABLE,
      [AdapterLayer.REQUEST]: getChangeState(target),
    };
  }
  if (result.failure.stage === AdapterStage.PARSE) {
    return {
      [AdapterLayer.TRANSPORT]: transport,
      [AdapterLayer.PARSER]: LayerState.FAILED,
      [AdapterLayer.ADAPTER]: LayerState.SKIPPED,
      [AdapterLayer.DOMAIN]: LayerState.SKIPPED,
      [AdapterLayer.VIEW]: LayerState.SKIPPED,
      [AdapterLayer.REQUEST]: LayerState.SKIPPED,
    };
  }
  return {
    [AdapterLayer.TRANSPORT]: transport,
    [AdapterLayer.PARSER]: transport,
    [AdapterLayer.ADAPTER]: LayerState.FAILED,
    [AdapterLayer.DOMAIN]: LayerState.REVISE,
    [AdapterLayer.VIEW]: LayerState.REVISE,
    [AdapterLayer.REQUEST]: LayerState.SKIPPED,
  };
}

/**
 * Какие слои затронуты относительно базового контракта v1. Смена формы транспорта меняет
 * только парсер и адаптер; смена семантики требует пересмотра доменной модели и UI.
 */
export function buildLayers(
  source: ApiContract,
  target: ApiContract,
  result: AdapterResult,
): LayerStatus[] {
  const states = getStates(source, target, result);
  return ADAPTER_LAYERS.map((layer) => ({ layer, state: states[layer] }));
}
