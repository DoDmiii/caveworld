// Engine-free map discovery. Pocket-room coordinates never reveal outdoor land.
import { MAP, CAMP_POS, biomeAt } from './biomes';

export const EXPLORE_CELL = 80;
export const EXPLORE_RADIUS = 280;
export const EXPLORE_COLS = Math.ceil(MAP.w / EXPLORE_CELL);
export const EXPLORE_ROWS = Math.ceil(MAP.h / EXPLORE_CELL);
export const EXPLORE_COUNT = EXPLORE_COLS * EXPLORE_ROWS;
export type Exploration = readonly number[];
export function cellCenter(id: number) {
  return { x: MAP.x + (id % EXPLORE_COLS + .5) * EXPLORE_CELL, y: MAP.y + (Math.floor(id / EXPLORE_COLS) + .5) * EXPLORE_CELL };
}
export function cellAt(x: number, y: number) {
  if (x < MAP.x || y < MAP.y || x >= MAP.x + MAP.w || y >= MAP.y + MAP.h) return -1;
  return Math.floor((y - MAP.y) / EXPLORE_CELL) * EXPLORE_COLS + Math.floor((x - MAP.x) / EXPLORE_CELL);
}
/** Every cell known, as the `karte` cheat sets it. */
export const fullExploration = (): number[] => Array.from({ length: EXPLORE_COUNT }, (_, i) => i);
export function initialExploration(): number[] {
  const cells: number[] = [];
  for (let id = 0; id < EXPLORE_COUNT; id++) {
    const p = cellCenter(id);
    const home = Math.hypot(p.x - CAMP_POS.x, p.y - CAMP_POS.y) < 260;
    const valley = ((p.x - 1000) / 440) ** 2 + ((p.y - 1230) / 660) ** 2 < 1 && biomeAt(p.x, p.y) === 'wenjaWest';
    if (home || valley) cells.push(id);
  }
  return cells;
}
export function revealAround(cells: Exploration, x: number, y: number, outdoors = true): Exploration {
  if (!outdoors || cellAt(x, y) < 0) return cells;
  const known = new Set(cells);
  const left = Math.max(0, Math.floor((x - EXPLORE_RADIUS - MAP.x) / EXPLORE_CELL));
  const right = Math.min(EXPLORE_COLS - 1, Math.floor((x + EXPLORE_RADIUS - MAP.x) / EXPLORE_CELL));
  const top = Math.max(0, Math.floor((y - EXPLORE_RADIUS - MAP.y) / EXPLORE_CELL));
  const bottom = Math.min(EXPLORE_ROWS - 1, Math.floor((y + EXPLORE_RADIUS - MAP.y) / EXPLORE_CELL));
  for (let row = top; row <= bottom; row++) for (let col = left; col <= right; col++) {
    const id = row * EXPLORE_COLS + col, p = cellCenter(id);
    if (Math.hypot(p.x - x, p.y - y) <= EXPLORE_RADIUS) known.add(id);
  }
  return known.size === cells.length ? cells : [...known].sort((a, b) => a - b);
}
export type MapResource = { x: number; y: number; kind: 'wood' | 'stone' | 'berries' };
/** One symbol per occupied patch, from real generated objects, not invented deposits. */
export function resourcePatches(points: readonly MapResource[]): MapResource[] {
  const patches = new Map<string, MapResource>();
  for (const p of points) {
    const key = `${p.kind}:${Math.floor(p.x / 160)}:${Math.floor(p.y / 160)}`;
    if (!patches.has(key)) patches.set(key, { ...p });
  }
  return [...patches.values()];
}