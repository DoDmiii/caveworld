// Read-only facade over existing geography. No dynamic obstacles, weather, artwork or save data.
import { MAP, START_REGION, biomeAt, riverX, isFord, streamDist, STREAM_HALF, massifEdge, type Biome } from './biomes';
import { ARUUN_LAKES, LAKE_DEEP, lakeNorm, aruunRiverDist, ARUUN_RIVER_HALF, aruunLakeAt } from './aruun';
import { WATERHOLES, canDrinkAt } from './desert';
import { TERRACES, cliffPoints, heightAt, CLIFF_H } from './terrain';

export type TerrainBlock = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type TerrainWater = 'none' | 'river' | 'stream' | 'lake' | 'waterhole';
export type TerrainInfo = {
  biome: Biome;
  ground: 'grass' | 'snow' | 'rock' | 'sand' | 'water';
  height: number;
  water: TerrainWater;
  depth: 'none' | 'shallow' | 'deep';
  drinkable: boolean;
  /** Point query against static terrain only; actors must still collide with all real obstacles. */
  walkable: boolean;
};

// The small existing collider lists, not a new map-sized raster. Renderers use these same rectangles.
const rivers: TerrainBlock[] = [];
for (let y = MAP.y; y < MAP.y + MAP.h; y += 24) {
  if (y >= 0 && y <= START_REGION && y < massifEdge(riverX(y))) continue;
  if (!isFord(y)) rivers.push({ x: riverX(y), y, w: 115, h: 30 });
}
const massif: TerrainBlock[] = [];
for (let x = 0; x < START_REGION; x += 16) {
  const edge = massifEdge(x + 8);
  massif.push({ x: x + 8, y: (edge - 4) / 2, w: 16, h: edge - 4 });
}
const lakes: TerrainBlock[] = [];
for (const l of ARUUN_LAKES) for (let gy = -l.ry; gy <= l.ry; gy += 20) for (let gx = -l.rx; gx <= l.rx; gx += 20) {
  if (lakeNorm(l, l.x + gx, l.y + gy) < LAKE_DEEP) lakes.push({ x: l.x + gx, y: l.y + gy, w: 20, h: 20 });
}
const cliffs: TerrainBlock[] = [];
for (const t of TERRACES) for (const pt of cliffPoints(t, 14)) {
  if (pt.open) continue;
  cliffs.push({ x: pt.x, y: pt.y + (pt.ny > 0.25 ? CLIFF_H * Math.min(1, pt.ny * 1.3) / 2 : 0), w: 18, h: pt.ny > 0.25 ? CLIFF_H : 18 });
}
export const TERRAIN_BLOCKS: Readonly<Record<'rivers' | 'massif' | 'lakes' | 'cliffs', readonly TerrainBlock[]>> = { rivers, massif, lakes, cliffs };
const blocks = [...rivers, ...massif, ...lakes, ...cliffs];
// Include shared edges: a zero-width query must not invent a path between touching lake tiles.
export const containsTerrainPoint = (b: TerrainBlock, x: number, y: number) => x >= b.x - b.w / 2 && x <= b.x + b.w / 2 && y >= b.y - b.h / 2 && y <= b.y + b.h / 2;

export function terrainAt(x: number, y: number): TerrainInfo {
  const biome = biomeAt(x, y);
  const mainRiver = Math.abs(x - riverX(y)) < 66;
  const lake = aruunLakeAt(x, y);
  const stream = streamDist(x, y) < STREAM_HALF || aruunRiverDist(x, y) < ARUUN_RIVER_HALF;
  const waterhole = WATERHOLES.some(w => Math.hypot(x - w.x, y - w.y) < w.r);
  const water: TerrainWater = mainRiver ? 'river' : lake ? 'lake' : stream ? 'stream' : waterhole ? 'waterhole' : 'none';
  const deep = water === 'river' ? !isFord(y) : water === 'lake' && !!lake && lakeNorm(lake, x, y) < LAKE_DEEP;
  const inBounds = x >= MAP.x && x <= MAP.x + MAP.w && y >= MAP.y && y <= MAP.y + MAP.h;
  return {
    biome,
    ground: water !== 'none' ? 'water' : biome === 'nordics' ? 'snow' : biome === 'dragon' ? 'rock' : biome === 'dry' ? 'sand' : 'grass',
    height: heightAt(x, y),
    water,
    depth: water === 'none' ? 'none' : deep ? 'deep' : 'shallow',
    drinkable: canDrinkAt(x, y),
    walkable: inBounds && !blocks.some(b => containsTerrainPoint(b, x, y)),
  };
}