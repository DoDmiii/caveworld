// Engine-free coastline: one closed land outline with beaches, cliffs and sea depth around it.
// Everything built before the ocean (start region, villages, river) lies inside the outline.
// Depths are px: positive inland from the shore, negative out to sea.
import { MAP } from "./biomes";

/** Control points clockwise from the north-west tip: x, y and whether the edge towards the next point is a cliff coast. */
export const COAST_POINTS: readonly (readonly [number, number, boolean])[] = [
  // Nordwesten: Tundra-Halbinsel mit Kliffküste und einer Bucht.
  [-2380, -1000, true],
  [-2240, -1700, true],
  [-1700, -2080, true],
  [-1330, -1800, true],
  [-900, -2080, true],
  [-300, -1960, true],
  [200, -2060, true],
  [700, -1900, true],
  // Nordküste: Flussmündung als Fjord.
  [1150, -1850, true],
  [1380, -1640, true],
  [1590, -1620, true],
  [1780, -1840, true],
  [2100, -2050, true],
  [2650, -2000, true],
  [3060, -1700, true],
  [3380, -1250, true],
  // Ostküste mit Sandstrand, Bucht und Landzunge.
  [3470, -700, false],
  [3260, -60, false],
  [3420, 420, false],
  [3300, 1000, false],
  [3250, 1520, false],
  [3320, 2100, false],
  [3000, 2500, false],
  [2750, 2900, false],
  [2900, 3350, false],
  [3280, 3520, false],
  // Süden: Golf an der Flussmündung.
  [3000, 3860, false],
  [2500, 3980, false],
  [2200, 3800, false],
  [1900, 3650, false],
  [1600, 3560, false],
  [1300, 3650, false],
  [1000, 3850, false],
  [600, 3980, false],
  [200, 3870, false],
  // Südwesten: Landzunge und Buchten.
  [-300, 3980, false],
  [-800, 3760, false],
  [-1050, 3300, false],
  [-900, 2800, false],
  [-800, 2200, false],
  [-1200, 1700, false],
  [-1500, 1250, false],
  [-1750, 800, true],
  [-2100, 520, true],
  [-2420, 230, true],
  [-2600, -380, true],
];

/** Sea depth bands, in px from the shore. */
export const BEACH_WIDTH = 44;
export const CLIFF_WIDTH = 30;
export const SHALLOW_SEA = 96;
/** Nearest cliff-coast land closer than this to the water is the drop-off itself and cannot be entered. */
export const CLIFF_EDGE = 10;

const SUB = 8;
const catmull = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 *
  (2 * b +
    (-a + c) * t +
    (2 * a - 5 * b + 4 * c - d) * t * t +
    (-a + 3 * b - 3 * c + d) * t * t * t);
const wobble = (x: number, y: number): [number, number] => [
  26 * Math.sin(x / 71 + y / 113) + 12 * Math.sin(y / 37 + 1.3),
  26 * Math.cos(y / 83 - x / 127) + 12 * Math.sin(x / 41 + 0.4),
];

type Seg = { ax: number; ay: number; bx: number; by: number; cliff: boolean };
function buildOutline(): Seg[] {
  const n = COAST_POINTS.length,
    pts: { x: number; y: number; cliff: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = COAST_POINTS[(i + n - 1) % n]!,
      p1 = COAST_POINTS[i]!,
      p2 = COAST_POINTS[(i + 1) % n]!,
      p3 = COAST_POINTS[(i + 2) % n]!;
    for (let k = 0; k < SUB; k++) {
      const t = k / SUB,
        x = catmull(p0[0], p1[0], p2[0], p3[0], t),
        y = catmull(p0[1], p1[1], p2[1], p3[1], t);
      const [dx, dy] = wobble(x, y);
      pts.push({ x: x + dx, y: y + dy, cliff: p1[2] });
    }
  }
  return pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length]!;
    return { ax: p.x, ay: p.y, bx: q.x, by: q.y, cliff: p.cliff };
  });
}

export type CoastBounds = { x: number; y: number; w: number; h: number };
const CELL = 48;
let grid:
  | { x0: number; y0: number; nx: number; ny: number; d: Float32Array; cliff: Uint8Array }
  | undefined;
let outline: Seg[] | undefined;
export const coastOutline = () => (outline ??= buildOutline());

/** Builds the signed-distance grid for the whole map once, on first use. */
export function initCoast(bounds: CoastBounds = MAP) {
  const segs = coastOutline(),
    x0 = bounds.x,
    y0 = bounds.y,
    nx = Math.ceil(bounds.w / CELL) + 1,
    ny = Math.ceil(bounds.h / CELL) + 1;
  const d = new Float32Array(nx * ny),
    cliff = new Uint8Array(nx * ny);
  // Segment bounding boxes let the nearest-distance search skip far segments; results stay exact.
  const box = segs.map((s) => ({
    x0: Math.min(s.ax, s.bx),
    x1: Math.max(s.ax, s.bx),
    y0: Math.min(s.ay, s.by),
    y1: Math.max(s.ay, s.by),
  }));
  for (let j = 0; j < ny; j++) {
    const py = y0 + j * CELL;
    let prev = Infinity;
    for (let i = 0; i < nx; i++) {
      const px = x0 + i * CELL;
      let best = prev + CELL,
        bc = false,
        inside = false;
      // Seed from the previous cell, then refine; the seed is an upper bound only.
      let seeded = Number.isFinite(best);
      for (let k = 0; k < segs.length; k++) {
        const s = segs[k]!;
        if (s.ay > py !== s.by > py && px < s.ax + ((py - s.ay) / (s.by - s.ay)) * (s.bx - s.ax))
          inside = !inside;
        const b = box[k]!,
          lx = px < b.x0 ? b.x0 - px : px > b.x1 ? px - b.x1 : 0,
          ly = py < b.y0 ? b.y0 - py : py > b.y1 ? py - b.y1 : 0;
        if (lx > best || ly > best || lx * lx + ly * ly > best * best) continue;
        const dx = s.bx - s.ax,
          dy = s.by - s.ay,
          t = Math.max(
            0,
            Math.min(1, ((px - s.ax) * dx + (py - s.ay) * dy) / (dx * dx + dy * dy || 1)),
          );
        const dist = Math.hypot(px - s.ax - t * dx, py - s.ay - t * dy);
        if (dist < best || (seeded && dist <= best)) {
          best = dist;
          bc = s.cliff;
          seeded = false;
        }
      }
      prev = best;
      d[j * nx + i] = inside ? best : -best;
      cliff[j * nx + i] = bc ? 1 : 0;
    }
  }
  grid = { x0, y0, nx, ny, d, cliff };
}
const g = () => {
  if (!grid) initCoast();
  return grid!;
};

/** Signed distance to the shore: >0 inland, <0 at sea. Outside the grid it counts as open sea. */
export function coastDepth(x: number, y: number) {
  const { x0, y0, nx, ny, d } = g(),
    u = (x - x0) / CELL,
    v = (y - y0) / CELL;
  if (u < 0 || v < 0 || u > nx - 1 || v > ny - 1) return -9999;
  const i = Math.min(nx - 2, Math.floor(u)),
    j = Math.min(ny - 2, Math.floor(v)),
    fu = u - i,
    fv = v - j;
  const a = d[j * nx + i]!,
    b = d[j * nx + i + 1]!,
    c = d[(j + 1) * nx + i]!,
    e = d[(j + 1) * nx + i + 1]!;
  return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + e * fu) * fv;
}
/** True when the nearest shore is a cliff coast. */
export function isCliffCoast(x: number, y: number) {
  const { x0, y0, nx, ny, cliff } = g();
  const i = Math.max(0, Math.min(nx - 1, Math.round((x - x0) / CELL))),
    j = Math.max(0, Math.min(ny - 1, Math.round((y - y0) / CELL)));
  return cliff[j * nx + i] === 1;
}

export type CoastKind = "land" | "beach" | "cliff" | "dropoff" | "shallow" | "deep";
export function coastKind(x: number, y: number): CoastKind {
  const d = coastDepth(x, y),
    cl = isCliffCoast(x, y);
  if (d > 0)
    return cl
      ? d < CLIFF_EDGE
        ? "dropoff"
        : d < CLIFF_WIDTH
          ? "cliff"
          : "land"
      : d < BEACH_WIDTH
        ? "beach"
        : "land";
  return cl || d < -SHALLOW_SEA ? "deep" : "shallow";
}
export const onLand = (x: number, y: number, margin = 0) => coastDepth(x, y) > margin;
/** Static ground walkability: land, beach and the shallow rim of beach coasts; cliff drop-offs and deep sea block. */
export function coastWalkable(x: number, y: number) {
  const k = coastKind(x, y);
  return k !== "deep" && k !== "dropoff";
}

const mix = (a: readonly number[], b: readonly number[], t: number): [number, number, number] => [
  a[0]! + (b[0]! - a[0]!) * t,
  a[1]! + (b[1]! - a[1]!) * t,
  a[2]! + (b[2]! - a[2]!) * t,
];
/** Ground colour for the shore strip and the sea, or undefined inland. `n` is a 0..1 noise value for ragged edges. */
export function coastColor(
  x: number,
  y: number,
  n: number,
  d = coastDepth(x, y),
): [number, number, number] | undefined {
  const cliff = isCliffCoast(x, y);
  if (d < 0) {
    if (d > -8 + n * 5) return [196 + n * 20, 214 + n * 12, 216];
    if (cliff) return mix([32, 66, 98], [20, 44, 74], Math.min(1, -d / 500));
    const t = Math.min(1, -d / SHALLOW_SEA);
    return d > -SHALLOW_SEA
      ? mix([112, 172, 178], [52, 108, 138], t)
      : mix([40, 86, 122], [20, 44, 74], Math.min(1, (-d - SHALLOW_SEA) / 500));
  }
  if (cliff)
    return d < CLIFF_EDGE
      ? [54 + n * 10, 51 + n * 8, 48]
      : d < CLIFF_WIDTH * (0.8 + n * 0.4)
        ? [100 + n * 14, 96 + n * 12, 88 + n * 10]
        : undefined;
  if (d < BEACH_WIDTH * (0.75 + n * 0.5))
    return d < 7 ? [184 + n * 10, 168 + n * 8, 126] : [216 + n * 12, 198 + n * 10, 150 + n * 8];
  return undefined;
}
