// Read-only facade over existing geography. No dynamic obstacles, weather, artwork or save data.
import { MAP, START_REGION, biomeAt, riverX, isFord, streamDist, STREAM_HALF, massifEdge, type Biome } from './biomes';
import { ARUUN_LAKES, LAKE_DEEP, lakeNorm, aruunRiverDist, ARUUN_RIVER_HALF, aruunLakeAt } from './aruun';
import { WATERHOLES, canDrinkAt } from './desert';
import { TERRACES, cliffPoints, heightAt, CLIFF_H } from './terrain';
import { coastKind, coastWalkable, onLand } from './coast';

export type TerrainBlock = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type TerrainWater = 'none' | 'river' | 'stream' | 'lake' | 'waterhole' | 'sea';
export type TerrainInfo = {
  biome: Biome;
  ground: 'grass' | 'snow' | 'rock' | 'sand' | 'water';
  /** Shore classification from coast.ts; 'land' away from the coast. */
  coast: ReturnType<typeof coastKind>;
  height: number;
  water: TerrainWater;
  depth: 'none' | 'shallow' | 'deep';
  drinkable: boolean;
  /** Point query against static terrain only; actors must still collide with all real obstacles. */
  walkable: boolean;
};

// The small existing collider lists, not a new map-sized raster. Renderers use these same rectangles.
const SEA_RIVER_MARGIN = 40;
const rivers: TerrainBlock[] = [];
for (let y = MAP.y; y < MAP.y + MAP.h; y += 24) {
  if (y >= 0 && y <= START_REGION && y < massifEdge(riverX(y))) continue;
  // The river ends at the coast; no invisible river blocks out at sea.
  if (!isFord(y) && onLand(riverX(y), y, -SEA_RIVER_MARGIN)) rivers.push({ x: riverX(y), y, w: 115, h: 30 });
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
// Invisible wall along the shore: ungridded cells that cannot be entered and lie within two cells of walkable ground, merged per row.
const SEA_CELL = 32;
const sea: TerrainBlock[] = [];
{
  const nx = Math.ceil(MAP.w / SEA_CELL), ny = Math.ceil(MAP.h / SEA_CELL);
  const free = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) free[j * nx + i] = coastWalkable(MAP.x + (i + 0.5) * SEA_CELL, MAP.y + (j + 0.5) * SEA_CELL) ? 1 : 0;
  const near = (i: number, j: number) => {
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const a = i + di, b = j + dj;
      if (a >= 0 && b >= 0 && a < nx && b < ny && free[b * nx + a]) return true;
    }
    return false;
  };
  for (let j = 0; j < ny; j++) {
    let start = -1;
    for (let i = 0; i <= nx; i++) {
      const wall = i < nx && !free[j * nx + i] && near(i, j);
      if (wall && start < 0) start = i;
      if (!wall && start >= 0) {
        const w = (i - start) * SEA_CELL;
        sea.push({ x: MAP.x + start * SEA_CELL + w / 2, y: MAP.y + (j + 0.5) * SEA_CELL, w, h: SEA_CELL });
        start = -1;
      }
    }
  }
}
// Stack equal row runs vertically so the physics world holds far fewer static bodies.
{
  const key = (b: TerrainBlock) => `${b.x}|${b.w}`;
  const open = new Map<string, TerrainBlock>(), merged: TerrainBlock[] = [];
  for (const b of sea) {
    const k = key(b), top = open.get(k);
    if (top && Math.abs(top.y + top.h / 2 - (b.y - b.h / 2)) < 0.01) open.set(k, { x: b.x, y: top.y + b.h / 2, w: b.w, h: top.h + b.h });
    else { if (top) merged.push(top); open.set(k, b); }
  }
  merged.push(...open.values());
  sea.length = 0; sea.push(...merged);
}
export const TERRAIN_BLOCKS: Readonly<Record<'rivers' | 'massif' | 'lakes' | 'cliffs' | 'sea', readonly TerrainBlock[]>> = { rivers, massif, lakes, cliffs, sea };
const blocks = [...rivers, ...massif, ...lakes, ...cliffs];
// Include shared edges: a zero-width query must not invent a path between touching lake tiles.
export const containsTerrainPoint = (b: TerrainBlock, x: number, y: number) => x >= b.x - b.w / 2 && x <= b.x + b.w / 2 && y >= b.y - b.h / 2 && y <= b.y + b.h / 2;

export function terrainAt(x: number, y: number): TerrainInfo {
  const biome = biomeAt(x, y);
  const coast = coastKind(x, y), atSea = coast === 'shallow' || coast === 'deep';
  const mainRiver = !atSea && Math.abs(x - riverX(y)) < 66;
  const lake = aruunLakeAt(x, y);
  const stream = streamDist(x, y) < STREAM_HALF || aruunRiverDist(x, y) < ARUUN_RIVER_HALF;
  const waterhole = WATERHOLES.some(w => Math.hypot(x - w.x, y - w.y) < w.r);
  const water: TerrainWater = atSea ? 'sea' : mainRiver ? 'river' : lake ? 'lake' : stream ? 'stream' : waterhole ? 'waterhole' : 'none';
  const deep = water === 'sea' ? coast === 'deep' : water === 'river' ? !isFord(y) : water === 'lake' && !!lake && lakeNorm(lake, x, y) < LAKE_DEEP;
  const inBounds = x >= MAP.x && x <= MAP.x + MAP.w && y >= MAP.y && y <= MAP.y + MAP.h;
  return {
    biome,
    coast,
    ground: water !== 'none' ? 'water' : coast === 'beach' ? 'sand' : coast === 'cliff' || coast === 'dropoff' ? 'rock' : biome === 'nordics' ? 'snow' : biome === 'dragon' ? 'rock' : biome === 'dry' ? 'sand' : 'grass',
    height: heightAt(x, y),
    water,
    depth: water === 'none' ? 'none' : deep ? 'deep' : 'shallow',
    drinkable: water !== 'sea' && canDrinkAt(x, y),
    walkable: inBounds && coastWalkable(x, y) && !blocks.some(b => containsTerrainPoint(b, x, y)),
  };
}