// Afrikaans jungle villages: dome huts and meeting lodges behind liana palisades, gate totems and fire pits.
// Engine-free except for asset URLs; huts burn as owner 'jungle' and rebuild by their stable IDs.
import { AFRIKAANS_VILLAGES } from './biomes';
import type { Piece } from './camp';
export { AFRIKAANS_VILLAGES } from './biomes';
import h0 from '@/assets/jungle/jungle-hut-0.png.asset.json';
import h1 from '@/assets/jungle/jungle-hut-1.png.asset.json';
import h2 from '@/assets/jungle/jungle-hut-2.png.asset.json';
import h3 from '@/assets/jungle/jungle-hut-3.png.asset.json';
import h4 from '@/assets/jungle/jungle-hut-4.png.asset.json';
import hr0 from '@/assets/jungle/jungle-hut-0-ruin.png.asset.json';
import hr1 from '@/assets/jungle/jungle-hut-1-ruin.png.asset.json';
import hr2 from '@/assets/jungle/jungle-hut-2-ruin.png.asset.json';
import hr3 from '@/assets/jungle/jungle-hut-3-ruin.png.asset.json';
import hr4 from '@/assets/jungle/jungle-hut-4-ruin.png.asset.json';
import l0 from '@/assets/jungle/jungle-lodge-0.png.asset.json';
import l1 from '@/assets/jungle/jungle-lodge-1.png.asset.json';
import lr0 from '@/assets/jungle/jungle-lodge-0-ruin.png.asset.json';
import lr1 from '@/assets/jungle/jungle-lodge-1-ruin.png.asset.json';
import p0 from '@/assets/jungle/jungle-palisade-0.png.asset.json';
import p1 from '@/assets/jungle/jungle-palisade-1.png.asset.json';
import p2 from '@/assets/jungle/jungle-palisade-2.png.asset.json';
import p3 from '@/assets/jungle/jungle-palisade-3.png.asset.json';
import p4 from '@/assets/jungle/jungle-palisade-4.png.asset.json';
import p5 from '@/assets/jungle/jungle-palisade-5.png.asset.json';
import gate from '@/assets/jungle/jungle-gate.png.asset.json';

const tex = (prefix: string, list: { url: string }[]) => list.map((a, i) => [`${prefix}-${i}`, a.url] as const);
export const JUNGLE_TEXTURES: Record<string, string> = Object.fromEntries([
  ...tex('jungle-hut', [h0, h1, h2, h3, h4]), ...tex('jungle-lodge', [l0, l1]),
  ...tex('jungle-palisade', [p0, p1, p2, p3, p4, p5]), ['jungle-gate', gate.url],
]);
export const JUNGLE_RUINS: Record<string, string> = Object.fromEntries([
  ...tex('jungle-hut', [hr0, hr1, hr2, hr3, hr4]), ...tex('jungle-lodge', [lr0, lr1]),
].map(([k, u]) => [`${k}-ruin`, u]));

const [KUBA, MOSI, SIMBANI, ZAMBE] = AFRIKAANS_VILLAGES;
type Village = (typeof AFRIKAANS_VILLAGES)[number];
export const jungleVillageAt = (x: number, y: number, margin = 0) =>
  AFRIKAANS_VILLAGES.find(v => Math.hypot(x - v.x, y - v.y) < v.r + margin);

export type JungleHouse = Piece & { id: string; name: string };
const hut = (v: Village, i: number, dx: number, dy: number, variant: number, flip = false): JungleHouse =>
  ({ id: `${v.name}:${i}`, name: v.name, key: `jungle-hut-${variant}`, x: v.x + dx, y: v.y + dy, bw: 34, bh: 12, flip });
const lodge = (v: Village, i: number, dx: number, dy: number, variant: number): JungleHouse =>
  ({ id: `${v.name}:${i}`, name: v.name, key: `jungle-lodge-${variant}`, x: v.x + dx, y: v.y + dy, bw: 44, bh: 14 });
/** Main clearing: meeting lodge north of the fire, dwellings in a ring; river village and Simbani smaller; Zambe-Kral is an outpost. */
export const JUNGLE_HOUSES: readonly JungleHouse[] = [
  lodge(KUBA, 0, 0, -95, 0),
  hut(KUBA, 1, -110, -50, 0), hut(KUBA, 2, 110, -50, 1, true), hut(KUBA, 3, -120, 45, 2), hut(KUBA, 4, 120, 45, 3, true), hut(KUBA, 5, -55, 95, 4),
  hut(MOSI, 0, -55, -45, 1), hut(MOSI, 1, 55, -45, 4, true), hut(MOSI, 2, 60, 40, 0),
  lodge(SIMBANI, 0, 0, -65, 1), hut(SIMBANI, 1, -80, -10, 3), hut(SIMBANI, 2, 80, -10, 2, true), hut(SIMBANI, 3, -95, 55, 1),
  hut(ZAMBE, 0, 0, -40, 4),
];

const H_FENCES = [0, 1, 3, 4, 5] as const;
/** Horizontal palisade row from dx0 to dx1 (piece width 42), skipping a gap around gapX. */
function row(v: Village, dy: number, dx0: number, dx1: number, gapX?: number): Piece[] {
  const out: Piece[] = [];
  for (let dx = dx0, i = 0; dx <= dx1; dx += 42, i++) {
    if (gapX !== undefined && Math.abs(dx - gapX) < 40) continue;
    out.push({ key: `jungle-palisade-${H_FENCES[(i + Math.abs(dy)) % H_FENCES.length] ?? 0}`, x: v.x + dx, y: v.y + dy, bw: 42, bh: 10 });
  }
  return out;
}
/** Vertical palisade column (narrow side piece), every 30 px. */
function col(v: Village, dx: number, dy0: number, dy1: number): Piece[] {
  const out: Piece[] = [];
  for (let dy = dy0; dy <= dy1; dy += 30) out.push({ key: 'jungle-palisade-2', x: v.x + dx, y: v.y + dy, bw: 18, bh: 24 });
  return out;
}
/** The gate is a walk-through arch (bw 0 = drawn only). */
const gateAt = (v: Village, dy: number): Piece => ({ key: 'jungle-gate', x: v.x, y: v.y + dy, bw: 0, bh: 0 });
export const JUNGLE_PROPS: readonly Piece[] = [
  ...row(KUBA, -150, -168, 168), ...row(KUBA, 150, -168, 168, 0), ...col(KUBA, -180, -125, 125), ...col(KUBA, 180, -125, 125), gateAt(KUBA, 140),
  ...row(SIMBANI, -110, -126, 126), ...row(SIMBANI, 110, -126, 126, 0), gateAt(SIMBANI, 100),
  ...row(ZAMBE, 40, -63, 63, 0), gateAt(ZAMBE, 30),
];
export const JUNGLE_FIRES = [{ x: KUBA.x, y: KUBA.y }, { x: MOSI.x, y: MOSI.y }, { x: SIMBANI.x, y: SIMBANI.y + 10 }, { x: ZAMBE.x - 30, y: ZAMBE.y }] as const;

/** Trampled red-brown clearing ground inside each village. */
export function jungleVillageGround(x: number, y: number): readonly [number, number, number] | null {
  const v = jungleVillageAt(x, y, -10);
  if (!v) return null;
  return (Math.floor(x / 7) + Math.floor(y / 9)) % 6 === 0 ? [104, 78, 50] : [122, 92, 58];
}
