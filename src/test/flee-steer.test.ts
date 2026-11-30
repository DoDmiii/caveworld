import { describe, expect, it } from 'vitest';
import { openEscape, steerAround } from '@/game/flee-steer';
import { CAMP_YARD } from '@/game/tribe';

const o = { x: CAMP_YARD.cx, y: CAMP_YARD.cy };
// A long fence wall directly east of the runner.
const fence = [{ x: o.x + 14, y: o.y - 200, width: 8, height: 400 }];

describe('flee steering', () => {
  it('keeps the wished direction on open ground', () => {
    const r = steerAround(o, { x: 1, y: 0 }, []);
    expect(r.x).toBeCloseTo(1); expect(r.y).toBeCloseTo(0);
  });
  it('slides along a fence instead of running into it', () => {
    const r = steerAround(o, { x: 1, y: 0.1 }, fence, 1);
    expect(r.x).toBeLessThan(0.6); expect(Math.abs(r.y)).toBeGreaterThan(0.7);
  });
  it('keeps the preferred side so corners do not cause jitter', () => {
    expect(Math.sign(steerAround(o, { x: 1, y: 0 }, fence, 1).y)).toBe(1);
    expect(Math.sign(steerAround(o, { x: 1, y: 0 }, fence, -1).y)).toBe(-1);
  });
  it('flees into open ground rather than into a fence corner', () => {
    const d = openEscape(o, { x: o.x - 40, y: o.y }, fence);
    expect(d.x).toBeLessThan(0.7);
  });
});
