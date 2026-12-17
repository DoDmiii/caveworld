// Engine-free Velka layouts: stable village slots, door lanes and thin palisade footprints.
import { VELKA_VILLAGES, VELKA_OUTPOSTS, velkaSiteAt } from './biomes';
import type { Piece } from './camp';
import a0 from '@/assets/velka/velka-diagonal.png.asset.json';
import a1 from '@/assets/velka/velka-gate-0.png.asset.json';
import a2 from '@/assets/velka/velka-gate-1.png.asset.json';
import a3 from '@/assets/velka/velka-gate-2.png.asset.json';
import a4 from '@/assets/velka/velka-hall-0-ruin.png.asset.json';
import a5 from '@/assets/velka/velka-hall-0.png.asset.json';
import a6 from '@/assets/velka/velka-hall-1-ruin.png.asset.json';
import a7 from '@/assets/velka/velka-hall-1.png.asset.json';
import a8 from '@/assets/velka/velka-hall-2-ruin.png.asset.json';
import a9 from '@/assets/velka/velka-hall-2.png.asset.json';
import a10 from '@/assets/velka/velka-hut-0-ruin.png.asset.json';
import a11 from '@/assets/velka/velka-hut-0.png.asset.json';
import a12 from '@/assets/velka/velka-hut-1-ruin.png.asset.json';
import a13 from '@/assets/velka/velka-hut-1.png.asset.json';
import a14 from '@/assets/velka/velka-idol.png.asset.json';
import a15 from '@/assets/velka/velka-palisade-0.png.asset.json';
import a16 from '@/assets/velka/velka-palisade-1.png.asset.json';
import a17 from '@/assets/velka/velka-palisade-2.png.asset.json';
import a18 from '@/assets/velka/velka-palisade-3.png.asset.json';
import a19 from '@/assets/velka/velka-rack-0.png.asset.json';
import a20 from '@/assets/velka/velka-rack-1.png.asset.json';
import a21 from '@/assets/velka/velka-rack-2.png.asset.json';
import a22 from '@/assets/velka/velka-sled-0.png.asset.json';
import a23 from '@/assets/velka/velka-sled-1.png.asset.json';
import a24 from '@/assets/velka/velka-sled-2.png.asset.json';
import a25 from '@/assets/velka/velka-sled-3.png.asset.json';

export const VELKA_TEXTURES: Record<string, string> = {
  'velka-diagonal': a0.url,
  'velka-gate-0': a1.url,
  'velka-gate-1': a2.url,
  'velka-gate-2': a3.url,
  'velka-hall-0': a5.url,
  'velka-hall-1': a7.url,
  'velka-hall-2': a9.url,
  'velka-hut-0': a11.url,
  'velka-hut-1': a13.url,
  'velka-idol': a14.url,
  'velka-palisade-0': a15.url,
  'velka-palisade-1': a16.url,
  'velka-palisade-2': a17.url,
  'velka-palisade-3': a18.url,
  'velka-rack-0': a19.url,
  'velka-rack-1': a20.url,
  'velka-rack-2': a21.url,
  'velka-sled-0': a22.url,
  'velka-sled-1': a23.url,
  'velka-sled-2': a24.url,
  'velka-sled-3': a25.url,
};
export const VELKA_RUINS: Record<string, string> = {
  'velka-hall-0-ruin': a4.url,
  'velka-hall-1-ruin': a6.url,
  'velka-hall-2-ruin': a8.url,
  'velka-hut-0-ruin': a10.url,
  'velka-hut-1-ruin': a12.url,
};
/** Append only: slots 0–17 belong to the existing peoples. */
export const VELKA_HOME = 18;
export const VELKA_SITES = [...VELKA_VILLAGES, ...VELKA_OUTPOSTS];
export type VelkaHouse = Piece & { id: string; village: number; name: string };
const house = (site: number, i: number, dx: number, dy: number, key: string): VelkaHouse => {
  const v = VELKA_SITES[site]!;
  return { id: `velka:${site}:${i}`, village: VELKA_HOME + site, name: v.name, key, x: v.x + dx, y: v.y + dy, bw: key.includes('hall') ? 50 : 38, bh: 14 };
};
export const VELKA_HOUSES: readonly VelkaHouse[] = [
  house(0, 0, 0, -92, 'velka-hall-0'),
  house(0, 1, -108, -32, 'velka-hut-0'), house(0, 2, 108, -32, 'velka-hut-1'),
  house(0, 3, -86, 64, 'velka-hut-1'), house(0, 4, 86, 64, 'velka-hut-0'),
  house(1, 0, 0, -60, 'velka-hall-1'),
  house(1, 1, -70, 18, 'velka-hut-0'), house(1, 2, 70, 18, 'velka-hut-1'),
  house(2, 0, 0, -58, 'velka-hall-2'),
  house(2, 1, -70, 20, 'velka-hut-1'), house(2, 2, 70, 20, 'velka-hut-0'),
  house(3, 0, 0, -40, 'velka-hut-0'),
  house(4, 0, 0, -40, 'velka-hut-1'),
];
export type VelkaBlock = { x: number; y: number; w: number; h: number };
const walls: Piece[] = [], blocks: VelkaBlock[] = [];
export const VELKA_GATES = VELKA_SITES.map((v, i) => ({ x: v.x, y: v.y + (i === 0 ? 136 : i < 3 ? 102 : 65), key: `velka-gate-${i % 3}` }));
/** Six-sided enclosures; diagonal art is mirrored, never rotated or stretched. */
for (const [i, v] of VELKA_SITES.entries()) {
  const b = VELKA_GATES[i]!.y - v.y, a = i === 0 ? 60 : i < 3 ? 42 : 22;
  const points = [[-a, -b], [a, -b], [a + b, 0], [a, b], [-a, b], [-a - b, 0], [-a, -b]];
  for (let edge = 0; edge < 6; edge++) {
    const [x0, y0] = points[edge]!, [x1, y1] = points[edge + 1]!;
    const dx = x1! - x0!, dy = y1! - y0!, diagonal = dx !== 0 && dy !== 0;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (diagonal ? 34 : 36)));
    for (let k = 0; k < steps; k++) {
      const t = (k + 0.5) / steps, x = x0! + dx * t, y = y0! + dy * t;
      if (edge === 3 && Math.abs(x) < 34) continue;
      walls.push({ key: diagonal ? 'velka-diagonal' : `velka-palisade-${k % 4}`, x: v.x + x, y: v.y + y - (diagonal ? 10 : 18), flip: diagonal && dx * dy > 0, bw: 0, bh: 0 });
    }
    // Tiny overlapping footprints follow the diagonal, rather than blocking its entire bounding box.
    const n = Math.ceil(Math.hypot(dx, dy) / 7);
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = x0! + dx * t, y = y0! + dy * t;
      if (edge === 3 && Math.abs(x) < 22) continue;
      blocks.push({ x: v.x + x, y: v.y + y, w: 10, h: 10 });
    }
  }
  for (const dx of [-27, 27]) blocks.push({ x: v.x + dx, y: v.y + b, w: 10, h: 16 });
}
export const VELKA_WALLS: readonly Piece[] = walls;
export const VELKA_WALL_BLOCKS: readonly VelkaBlock[] = blocks;
export const VELKA_FIRES = VELKA_SITES.map(v => ({ x: v.x, y: v.y + 8 }));
export const VELKA_PROPS: readonly Piece[] = VELKA_SITES.flatMap((v, i) => [
  { key: 'velka-idol', x: v.x + 36, y: v.y - 22, bw: 10, bh: 8 },
  { key: `velka-sled-${i % 4}`, x: v.x - (i < 3 ? 42 : 32), y: v.y + 34, bw: 22, bh: 10 },
  { key: `velka-rack-${i % 3}`, x: v.x + (i < 3 ? 90 : 38), y: v.y - 44, bw: 18, bh: 8 },
]);
/** Snowy packed paths link every doorstep and the gate to the village fire. */
export function velkaGround(x: number, y: number): readonly [number, number, number] | null {
  const site = velkaSiteAt(x, y, -10); if (!site) return null;
  const i = VELKA_SITES.indexOf(site), dx = x - site.x, dy = y - site.y;
  const distance = (ax: number, ay: number, bx: number, by: number) => {
    const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1)));
    return Math.hypot(x - ax - t * vx, y - ay - t * vy);
  };
  const gate = VELKA_GATES[i]!;
  const path = Math.hypot(dx, dy) < 30 || distance(site.x, site.y, gate.x, gate.y + 26) < 12 || VELKA_HOUSES.filter(h => h.name === site.name).some(h => distance(site.x, site.y, h.x, h.y + 28) < 9);
  return path ? (Math.floor(x / 8) + Math.floor(y / 8)) % 5 === 0 ? [136, 143, 141] : [158, 166, 164] : [198, 207, 207];
}
