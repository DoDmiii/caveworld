import { describe, expect, it } from 'vitest';
import { terrainAt, TERRAIN_BLOCKS, type TerrainBlock } from '@/game/world-terrain';
import { MAP, LEGACY_MAP, CAMP_POS, riverX, isFord, biomeAt, STREAMS } from '@/game/biomes';
import { heightAt, TERRACES, cliffPoints, CLIFF_H } from '@/game/terrain';
import { ARUUN_LAKES, LAKE_DEEP, lakeNorm } from '@/game/aruun';
import { canDrinkAt } from '@/game/desert';
import { coastKind, onLand } from '@/game/coast';

// Independent copies of pre-Phase-0 collider construction serve as the compatibility oracle.
const legacyEdge = (x: number) => {
  const base = 440 + 55 * Math.sin(x / 150) + 30 * Math.sin(x / 57 + 2) + 18 * Math.sin(x / 23);
  const w = Math.exp(-(((x - 1000) / 200) ** 2));
  const spur = 110 * Math.exp(-(((Math.abs(x - 1000) - 210) / 55) ** 2));
  return base * (1 - w) + 560 * w + spur;
};
const oldRivers: TerrainBlock[] = [];
for (let y = MAP.y; y < MAP.y + MAP.h; y += 24) {
  if (y >= 0 && y <= 2048 && y < legacyEdge(riverX(y))) continue;
  if (!isFord(y)) oldRivers.push({ x: riverX(y), y, w: 115, h: 30 });
}
const oldMassif: TerrainBlock[] = [];
for (let x = 0; x < 2048; x += 16) {
  const e = legacyEdge(x + 8);
  oldMassif.push({ x: x + 8, y: (e - 4) / 2, w: 16, h: e - 4 });
}
const oldLakes: TerrainBlock[] = [];
for (const l of ARUUN_LAKES) for (let gy = -l.ry; gy <= l.ry; gy += 20) for (let gx = -l.rx; gx <= l.rx; gx += 20) {
  if (lakeNorm(l, l.x + gx, l.y + gy) >= LAKE_DEEP) continue;
  oldLakes.push({ x: l.x + gx, y: l.y + gy, w: 20, h: 20 });
}
const oldCliffs: TerrainBlock[] = [];
for (const t of TERRACES) for (const pt of cliffPoints(t, 14)) {
  if (pt.open) continue;
  oldCliffs.push({ x: pt.x, y: pt.y + (pt.ny > 0.25 ? CLIFF_H * Math.min(1, pt.ny * 1.3) / 2 : 0), w: 18, h: pt.ny > 0.25 ? CLIFF_H : 18 });
}
const landRivers = oldRivers.filter(b => onLand(b.x, b.y, -40));
const oldBlocks = [...landRivers, ...oldMassif, ...oldLakes, ...oldCliffs];

describe('Phase 0 terrain compatibility', () => {
  it('preserves each legacy river-bank rectangle and ford gap', () => expect(TERRAIN_BLOCKS.rivers).toEqual(landRivers));
  it('keeps every legacy river block on the original land', () => { for (const b of oldRivers) if (b.y >= LEGACY_MAP.y && b.y <= LEGACY_MAP.y + LEGACY_MAP.h) expect(TERRAIN_BLOCKS.rivers).toContainEqual(b); });
  it('adds no river blocks out at sea', () => { for (const b of TERRAIN_BLOCKS.rivers) expect(onLand(b.x, b.y, -40)).toBe(true); });
  it('preserves each legacy start-massif rectangle', () => expect(TERRAIN_BLOCKS.massif).toEqual(oldMassif));
  it('preserves the pixel-grid lake blockers rather than replacing them with analytic ellipses', () => expect(TERRAIN_BLOCKS.lakes).toEqual(oldLakes));
  it('preserves each legacy cliff rectangle, including southern offsets and open passes', () => expect(TERRAIN_BLOCKS.cliffs).toEqual(oldCliffs));
  it('matches old biome, height, drinking and point collision across the existing map', () => {
    for (let y = MAP.y; y <= MAP.y + MAP.h; y += 173) for (let x = MAP.x; x <= MAP.x + MAP.w; x += 137) {
      if (coastKind(x, y) !== 'land') continue; // shore and sea are covered by coast.test.ts
      const t = terrainAt(x, y);
      expect(t.biome).toBe(biomeAt(x, y));
      expect(t.height).toBe(heightAt(x, y));
      expect(t.drinkable).toBe(canDrinkAt(x, y));
      const blocked = oldBlocks.some(b => x >= b.x - b.w / 2 && x <= b.x + b.w / 2 && y >= b.y - b.h / 2 && y <= b.y + b.h / 2);
      expect(t.walkable).toBe(!blocked);
    }
  });
  it('keeps camp, all three fords and the existing oasis walkable', () => {
    expect(terrainAt(CAMP_POS.x, CAMP_POS.y).walkable).toBe(true);
    for (const y of [-760, 1080, 2780]) {
      expect(terrainAt(riverX(y), y)).toMatchObject({ water: 'river', depth: 'shallow', walkable: true, drinkable: true });
    }
    expect(terrainAt(420, 2980)).toMatchObject({ biome: 'dry', water: 'waterhole', walkable: true, drinkable: true });
  });
  it('keeps Aruun lake cores blocked but their fishing rims open', () => {
    for (const l of ARUUN_LAKES) {
      expect(terrainAt(l.x, l.y)).toMatchObject({ water: 'lake', depth: 'deep', walkable: false });
      expect(terrainAt(l.x + l.rx * 0.92, l.y)).toMatchObject({ water: 'lake', depth: 'shallow', walkable: true, drinkable: true });
    }
  });
  it('keeps mountain streams shallow and dragon plateau height at two', () => {
    expect(terrainAt(2330, -720).height).toBe(2);
    expect(terrainAt(3060, -380)).toMatchObject({ water: 'stream', depth: 'shallow', walkable: true });
    for (const stream of STREAMS) for (const [x, y] of stream) expect(terrainAt(x, y).drinkable).toBe(true);
  });
  it('keeps the world bounds closed and calls the ocean beyond the shore sea', () => {
    expect(terrainAt(MAP.x - 1, 640).walkable).toBe(false);
    expect(terrainAt(MAP.x + MAP.w + 1, 640).walkable).toBe(false);
    expect(terrainAt(MAP.x + 300, 640)).toMatchObject({ water: 'sea', depth: 'deep', walkable: false, drinkable: false });
  });
});