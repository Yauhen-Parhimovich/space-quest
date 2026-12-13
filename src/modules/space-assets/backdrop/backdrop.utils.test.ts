import { describe, expect, it } from 'vitest';

import {
  BackdropSlot,
  findAsset,
  GalaxyBackdrop,
  RoomBackdrop,
  SPACE_ASSETS,
  StationBackdrop,
  VistaBackdrop,
} from '../registry';
import { FULL_FRAME, SPACE_BACKDROPS } from './backdrop.constants.ts';
import {
  checkPointInArea,
  findBackdrop,
  getBackdropView,
  getSlotPoints,
  toScreenPoint,
  zoomView,
} from './backdrop.utils.ts';
import type { SpaceBackdrop } from '../registry';

const wide: SpaceBackdrop = {
  id: 'wide',
  size: { width: 1600, height: 900 },
  crop: FULL_FRAME,
  tone: '#000000',
  points: [
    { u: 0.5, v: 0.5, slot: BackdropSlot.MISSION },
    { u: 0.2, v: 0.4, slot: BackdropSlot.SECTION },
    { u: 0.8, v: 0.3, slot: BackdropSlot.MISSION },
  ],
};

describe('backdrop registry', () => {
  it('has a painting asset for every backdrop and a backdrop for every station, galaxy, room and vista', () => {
    for (const backdrop of SPACE_BACKDROPS) {
      expect(findAsset(SPACE_ASSETS, backdrop.id)).toBeDefined();
    }
    expect(SPACE_BACKDROPS.map((backdrop) => backdrop.id)).toEqual([
      ...Object.values(StationBackdrop),
      ...Object.values(GalaxyBackdrop),
      ...Object.values(RoomBackdrop),
      ...Object.values(VistaBackdrop),
    ]);
  });

  it('keeps crops and points inside the picture', () => {
    for (const { crop, points } of SPACE_BACKDROPS) {
      expect(crop.x + crop.width).toBeLessThanOrEqual(1);
      expect(crop.y + crop.height).toBeLessThanOrEqual(1);
      for (const item of points) {
        expect(item.u).toBeGreaterThanOrEqual(crop.x);
        expect(item.u).toBeLessThanOrEqual(crop.x + crop.width);
        expect(item.v).toBeGreaterThanOrEqual(crop.y);
        expect(item.v).toBeLessThanOrEqual(crop.y + crop.height);
      }
    }
  });

  it('has room for the current content of every station', () => {
    const forge = findBackdrop(SPACE_BACKDROPS, StationBackdrop.FORGE);
    const relay = findBackdrop(SPACE_BACKDROPS, StationBackdrop.RELAY);
    const echo = findBackdrop(SPACE_BACKDROPS, StationBackdrop.ECHO);
    expect(forge && getSlotPoints(forge, BackdropSlot.MISSION)).toHaveLength(9);
    expect(relay && getSlotPoints(relay, BackdropSlot.CHANNEL)).toHaveLength(5);
    expect(echo && getSlotPoints(echo, BackdropSlot.FRAGMENT)).toHaveLength(6);
    const galaxy = findBackdrop(SPACE_BACKDROPS, GalaxyBackdrop.SYSTEM);
    expect(galaxy && getSlotPoints(galaxy, BackdropSlot.STATION)).toHaveLength(7);
    expect(findBackdrop(SPACE_BACKDROPS, 'missing')).toBeUndefined();
  });
});

describe('backdrop view', () => {
  it('covers an area of the same aspect without cropping', () => {
    expect(getBackdropView(wide, { width: 800, height: 450 })).toEqual({
      scale: 0.5,
      offsetX: 0,
      offsetY: 0,
    });
  });

  it('crops a narrow area evenly around the center', () => {
    const view = getBackdropView(wide, { width: 390, height: 900 });
    expect(view.scale).toBe(1);
    expect(view.offsetX).toBe(-605);
    expect(view.offsetY).toBe(0);
  });

  it('moves the frame to the focus but never past the picture edge', () => {
    const area = { width: 390, height: 900 };
    expect(getBackdropView(wide, area, { u: 0.8, v: 0.3 }).offsetX).toBe(-1085);
    expect(getBackdropView(wide, area, { u: 0.99, v: 0.3 }).offsetX).toBe(-1210);
    expect(getBackdropView(wide, area, { u: 0.01, v: 0.3 }).offsetX).toBe(0);
  });

  it('zooms the frame and keeps the focus at the given place of the area', () => {
    const area = { width: 400, height: 900 };
    const view = getBackdropView(
      wide,
      area,
      { u: 0.5, v: 0.6 },
      { at: { u: 0.5, v: 0.3 }, zoom: 2 },
    );
    expect(view.scale).toBe(2);
    // 900 · 0.3 − 0.6 · 1800 = −810: точка фокуса встаёт на треть высоты области.
    expect(view.offsetY).toBe(-810);
    expect(view.offsetX).toBe(-1400);
  });

  it('never zooms out below cover', () => {
    const view = getBackdropView(wide, { width: 800, height: 450 }, undefined, {
      at: { u: 0.5, v: 0.5 },
      zoom: 0.5,
    });
    expect(view.scale).toBe(0.5);
  });

  it('shows only the crop of a cropped picture', () => {
    const cropped: SpaceBackdrop = { ...wide, crop: { x: 0, y: 0, width: 0.8, height: 0.9 } };
    const view = getBackdropView(cropped, { width: 1280, height: 720 });
    // Кадр 1280×810 при масштабе 1: высота срезается, правый край кадра — по краю области.
    expect(view.scale).toBe(1);
    expect(view.offsetX).toBe(0);
    expect(view.offsetY).toBe(-45);
  });

  it('returns an empty view for an empty area', () => {
    expect(getBackdropView(wide, { width: 0, height: 600 }).scale).toBe(0);
  });
});

describe('screen points', () => {
  it('maps frame fractions to area pixels', () => {
    const view = getBackdropView(wide, { width: 390, height: 900 });
    expect(toScreenPoint(wide, view, { u: 0.5, v: 0.5 })).toEqual({ x: 195, y: 450 });
  });

  it('checks whether a point is inside the area with an inset', () => {
    const area = { width: 390, height: 900 };
    expect(checkPointInArea({ x: 195, y: 450 }, area)).toBe(true);
    expect(checkPointInArea({ x: -10, y: 450 }, area)).toBe(false);
    expect(checkPointInArea({ x: 385, y: 450 }, area, 16)).toBe(false);
  });

  it('zooms the view around the area center', () => {
    const area = { width: 1600, height: 900 };
    const view = zoomView(getBackdropView(wide, area), area, 1.5);
    expect(view).toEqual({ scale: 1.5, offsetX: -400, offsetY: -225 });
    expect(toScreenPoint(wide, view, { u: 0.5, v: 0.5 })).toEqual({ x: 800, y: 450 });
  });

  it('lists points of one slot in fill order', () => {
    expect(getSlotPoints(wide, BackdropSlot.MISSION).map((item) => item.u)).toEqual([0.5, 0.8]);
  });
});
