import { describe, expect, it } from 'vitest';
import { hitDrops, MAX_HIT_DROPS, sprayDir } from '@/game/blood';

describe('blood splatter on living hits', () => {
  it('sprays on every damaging hit and never without damage', () => {
    expect(hitDrops(0)).toBe(0);
    expect(hitDrops(-3)).toBe(0);
    for (const k of ['blunt', 'weapon', 'bite'] as const) expect(hitDrops(1, k)).toBeGreaterThan(0);
  });
  it('sprays more for harder hits, capped', () => {
    expect(hitDrops(24)).toBeGreaterThan(hitDrops(10));
    expect(hitDrops(999)).toBe(MAX_HIT_DROPS);
  });
  it('fists spray less than weapons, bites the most', () => {
    expect(hitDrops(10, 'blunt')).toBeLessThan(hitDrops(10, 'weapon'));
    expect(hitDrops(10, 'bite')).toBeGreaterThan(hitDrops(10, 'weapon'));
  });
  it('normalises the spray direction and falls back to downwards', () => {
    const d = sprayDir(30, 40);
    expect(d.x).toBeCloseTo(0.6); expect(d.y).toBeCloseTo(0.8);
    expect(sprayDir(0, 0)).toEqual({ x: 0, y: 1 });
  });
});
