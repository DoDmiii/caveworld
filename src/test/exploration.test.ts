import { describe, expect, it } from 'vitest';
import { MAP, CAMP_POS } from '@/game/biomes';
import { cellAt, cellCenter, initialExploration, revealAround, resourcePatches, EXPLORE_RADIUS } from '@/game/exploration';
import { boundCamera, overviewCamera, wheelMap, zoomMap } from '@/game/map-camera';

describe('position-based map discovery', () => {
  it('starts with camp, home cave and green valley, not foreign settlements', () => {
    const cells = initialExploration();
    expect(cells).toContain(cellAt(CAMP_POS.x, CAMP_POS.y));
    expect(cells).toContain(cellAt(1000, 560));
    expect(cells).toContain(cellAt(1000, 1500));
    for (const [x, y] of [[-1750, -950], [420, 2960], [2450, -720], [2450, 3000]]) expect(cells).not.toContain(cellAt(x!, y!));
  });
  it('reveals only around the player and permanently retains earlier travel', () => {
    const start = initialExploration(), next = revealAround(start, -1750, -950);
    expect(next).toContain(cellAt(-1750, -950));
    expect(next).toContain(cellAt(CAMP_POS.x, CAMP_POS.y));
    expect(next).not.toContain(cellAt(420, 2960));
    for (const id of next.filter(id => !start.includes(id))) { const p = cellCenter(id); expect(Math.hypot(p.x + 1750, p.y + 950)).toBeLessThanOrEqual(EXPLORE_RADIUS); }
    expect(revealAround(next, -1750, -950)).toBe(next);
    expect(revealAround(next, 420, 2960)).toContain(cellAt(-1750, -950));
  });
  it('does not reveal outdoor terrain from indoor coordinates or beyond map bounds', () => {
    const cells = initialExploration();
    expect(revealAround(cells, 320, 558, false)).toBe(cells);
    expect(revealAround(cells, MAP.x - 1, MAP.y)).toBe(cells);
  });
  it('uses actual resource positions while merging crowded patches', () => {
    expect(resourcePatches([{ x: 10, y: 10, kind: 'wood' }, { x: 20, y: 20, kind: 'wood' }, { x: 20, y: 20, kind: 'berries' }])).toEqual([{ x: 10, y: 10, kind: 'wood' }, { x: 20, y: 20, kind: 'berries' }]);
  });
});

describe('map camera', () => {
  it('wheel uses delta magnitude, not a fixed step per event', () => {
    const c = { x: -200, y: -200, zoom: 2 };
    const one = wheelMap(c, -100, 0, 250, 250, 500, 500);
    let many = c;
    for (let i = 0; i < 10; i++) many = wheelMap(many, -10, 0, 250, 250, 500, 500);
    expect(many.zoom).toBeCloseTo(one.zoom, 10);
    expect(many.x).toBeCloseTo(one.x, 10);
  });
  it('keeps the point under cursor fixed when zooming', () => {
    const c = { x: -200, y: -150, zoom: 2 }, next = zoomMap(c, 3, 160, 200, 500, 500);
    expect((160 - next.x) / next.zoom).toBe((160 - c.x) / c.zoom);
    expect((200 - next.y) / next.zoom).toBe((200 - c.y) / c.zoom);
  });
  it('limits zoom and pan and returns to a full overview', () => {
    expect(boundCamera({ zoom: 9, x: -10000, y: 30 }, 500, 400)).toEqual({ zoom: 5, x: -2000, y: 0 });
    expect(zoomMap({ zoom: 3, x: -100, y: -200 }, .1, 10, 10, 500, 400)).toEqual(overviewCamera());
  });
});