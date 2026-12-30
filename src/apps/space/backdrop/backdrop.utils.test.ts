import { describe, expect, it } from 'vitest';

import { LiveMode } from '@modules/live-backdrop';
import {
  findBackdrop,
  getBackdropView,
  SPACE_BACKDROPS,
  StationBackdrop,
} from '@modules/space-assets';

import {
  buildImageStyle,
  buildLabelStyle,
  getBackdropLiveMode,
  placeAnchors,
} from './backdrop.utils.ts';

const forge = findBackdrop(SPACE_BACKDROPS, StationBackdrop.FORGE);
const area = { width: 1672, height: 941 };

describe('getBackdropLiveMode', () => {
  const layered = { hasMask: true, isLiveScene: false, blurred: false };

  it('keeps the requested mode for a layered backdrop and is off by default', () => {
    expect(getBackdropLiveMode({ ...layered, requested: LiveMode.FULL })).toBe(LiveMode.FULL);
    expect(getBackdropLiveMode({ ...layered, requested: LiveMode.LITE })).toBe(LiveMode.LITE);
    expect(getBackdropLiveMode({ ...layered, requested: undefined })).toBe(LiveMode.OFF);
  });

  it('turns off a backdrop without a live scene', () => {
    expect(getBackdropLiveMode({ ...layered, hasMask: false, requested: LiveMode.FULL })).toBe(
      LiveMode.OFF,
    );
  });

  it('caps a blurred backdrop and a live scene without a mask at lite', () => {
    expect(getBackdropLiveMode({ ...layered, blurred: true, requested: LiveMode.FULL })).toBe(
      LiveMode.LITE,
    );
    expect(
      getBackdropLiveMode({
        hasMask: false,
        isLiveScene: true,
        blurred: false,
        requested: LiveMode.FULL,
      }),
    ).toBe(LiveMode.LITE);
  });
});

describe('buildImageStyle', () => {
  it('sizes and shifts the picture by the view and is empty without one', () => {
    expect(buildImageStyle(forge, { scale: 0.5, offsetX: -10, offsetY: 4 })).toEqual({
      width: '836px',
      height: `${(forge?.size.height ?? 0) * 0.5}px`,
      transform: 'translate(-10px, 4px)',
    });
    expect(buildImageStyle(forge)).toEqual({});
    expect(buildImageStyle(undefined, { scale: 1, offsetX: 0, offsetY: 0 })).toEqual({});
  });
});

describe('placeAnchors', () => {
  const anchors = [
    { id: 'G-01', point: { u: 0.5, v: 0.5 } },
    { id: 'edge', point: { u: 0.001, v: 0.5 } },
  ];

  it('places anchors by frame points and drops those at the edge', () => {
    const view = forge && getBackdropView(forge, area);
    expect(placeAnchors(forge, view, area, anchors)).toEqual([
      { anchor: anchors[0], style: { left: '836px', top: '470.5px' } },
    ]);
  });

  it('places nothing before measuring', () => {
    const view = forge && getBackdropView(forge, { width: 0, height: 0 });
    expect(placeAnchors(forge, view, area, anchors)).toEqual([]);
    expect(placeAnchors(undefined, undefined, area, anchors)).toEqual([]);
  });
});

describe('buildLabelStyle', () => {
  it('passes the shift and visibility as variables', () => {
    expect(buildLabelStyle({ x: 4, y: -6, hidden: true })).toEqual({
      '--label-shift-x': '4px',
      '--label-shift-y': '-6px',
      '--label-visibility': 'hidden',
    });
    expect(buildLabelStyle()).toEqual({});
  });
});
