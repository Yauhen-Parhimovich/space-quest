import { describe, expect, it } from 'vitest';

import {
  ADAPTER_PAYLOADS,
  AdapterLayer,
  AdapterStage,
  ApiContract,
  LayerState,
  PayloadVariant,
} from '../model';
import { adaptPayload, normalizeLimits, setLimit, toRequest } from './adapter.utils.ts';
import { buildLayers } from './layer.utils.ts';
import type { AdapterResult, Allocation } from '../model';

const expected: Allocation = {
  id: 'DEMO-01',
  title: 'North hub',
  validFrom: '2026-01-01',
  limits: [
    { category: 'A', quantity: 5 },
    { category: 'B', quantity: 12 },
  ],
};

function getAllocation(result: AdapterResult): Allocation {
  if (!result.ok) {
    throw new Error('Expected a domain model');
  }
  return result.allocation;
}

describe('adaptPayload', () => {
  it('maps v1 and v2 to the same domain model', () => {
    expect(adaptPayload(ApiContract.V1, ADAPTER_PAYLOADS[PayloadVariant.V1])).toEqual({
      ok: true,
      allocation: expected,
    });
    expect(adaptPayload(ApiContract.V2, ADAPTER_PAYLOADS[PayloadVariant.V2])).toEqual({
      ok: true,
      allocation: expected,
    });
  });

  it('rejects a damaged payload with field paths instead of throwing', () => {
    const result = adaptPayload(ApiContract.V2, ADAPTER_PAYLOADS[PayloadVariant.DAMAGED]);
    expect(result).toMatchObject({
      ok: false,
      failure: {
        stage: AdapterStage.PARSE,
        problems: [{ path: 'reference' }, { path: 'validFrom' }, { path: 'groups' }],
      },
    });
  });

  it('rejects a payload of the wrong contract', () => {
    const result = adaptPayload(ApiContract.V1, ADAPTER_PAYLOADS[PayloadVariant.V2]);
    expect(result).toMatchObject({ ok: false, failure: { stage: AdapterStage.PARSE } });
  });

  it('stops at the semantics stage when the meaning of quantity changed', () => {
    const result = adaptPayload(ApiContract.V2, ADAPTER_PAYLOADS[PayloadVariant.V2_DAILY]);
    expect(result).toEqual({
      ok: false,
      failure: {
        stage: AdapterStage.SEMANTICS,
        problems: [{ path: 'period', expected: 'total', received: 'daily' }],
      },
    });
  });
});

describe('round trip', () => {
  it.each([ApiContract.V1, ApiContract.V2])(
    'domain → %s request → domain is lossless',
    (contract) => {
      const { body } = toRequest(contract, expected);
      expect(getAllocation(adaptPayload(contract, body))).toEqual(expected);
    },
  );

  it('normalizes the v2 time of day away', () => {
    const allocation = getAllocation(
      adaptPayload(ApiContract.V2, ADAPTER_PAYLOADS[PayloadVariant.V2]),
    );
    expect(toRequest(ApiContract.V2, allocation).body).toMatchObject({
      validFrom: '2026-01-01T00:00:00Z',
    });
  });

  it('translates v2 into a v1 request', () => {
    expect(toRequest(ApiContract.V1, expected)).toEqual({
      contract: ApiContract.V1,
      body: ADAPTER_PAYLOADS[PayloadVariant.V1],
    });
  });
});

describe('normalizeLimits / setLimit', () => {
  it('sums duplicates, drops zeros and sorts', () => {
    expect(
      normalizeLimits([
        { category: 'B', quantity: 1 },
        { category: 'A', quantity: 2 },
        { category: 'B', quantity: 3 },
        { category: 'C', quantity: 0 },
      ]),
    ).toEqual([
      { category: 'A', quantity: 2 },
      { category: 'B', quantity: 4 },
    ]);
  });

  it('adds, replaces and removes a limit', () => {
    expect(setLimit(expected, 'C', 7).limits.map((limit) => limit.category)).toEqual([
      'A',
      'B',
      'C',
    ]);
    expect(setLimit(expected, 'A', 9).limits[0]).toEqual({ category: 'A', quantity: 9 });
    expect(setLimit(expected, 'A', 0).limits).toEqual([{ category: 'B', quantity: 12 }]);
  });
});

function getStates(source: ApiContract, target: ApiContract, variant: PayloadVariant) {
  const result = adaptPayload(source, ADAPTER_PAYLOADS[variant]);
  return Object.fromEntries(
    buildLayers(source, target, result).map(({ layer, state }) => [layer, state]),
  );
}

describe('buildLayers', () => {
  it('keeps every layer stable for the v1 baseline', () => {
    expect(
      new Set(Object.values(getStates(ApiContract.V1, ApiContract.V1, PayloadVariant.V1))),
    ).toEqual(new Set([LayerState.STABLE]));
  });

  it('confines a shape change to transport, parser and adapter', () => {
    expect(getStates(ApiContract.V2, ApiContract.V1, PayloadVariant.V2)).toEqual({
      [AdapterLayer.TRANSPORT]: LayerState.CHANGED,
      [AdapterLayer.PARSER]: LayerState.CHANGED,
      [AdapterLayer.ADAPTER]: LayerState.CHANGED,
      [AdapterLayer.DOMAIN]: LayerState.STABLE,
      [AdapterLayer.VIEW]: LayerState.STABLE,
      [AdapterLayer.REQUEST]: LayerState.STABLE,
    });
  });

  it('asks to revise the domain and the view after a change of meaning', () => {
    expect(getStates(ApiContract.V2, ApiContract.V2, PayloadVariant.V2_DAILY)).toMatchObject({
      [AdapterLayer.ADAPTER]: LayerState.FAILED,
      [AdapterLayer.DOMAIN]: LayerState.REVISE,
      [AdapterLayer.VIEW]: LayerState.REVISE,
      [AdapterLayer.REQUEST]: LayerState.SKIPPED,
    });
  });

  it('skips everything after a failed parser', () => {
    expect(getStates(ApiContract.V2, ApiContract.V2, PayloadVariant.DAMAGED)).toMatchObject({
      [AdapterLayer.PARSER]: LayerState.FAILED,
      [AdapterLayer.ADAPTER]: LayerState.SKIPPED,
      [AdapterLayer.VIEW]: LayerState.SKIPPED,
    });
  });
});
