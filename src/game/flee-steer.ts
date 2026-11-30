import { clearCompanionPoint, type Block } from './companion-movement';
import type { Pt } from './combat';

/** Engine-free obstacle avoidance for panicking villagers and fleeing witnesses. */
export const PROBE = [12, 26, 40];
const ANGLES = [0, 30, 60, 90, 120, 150];

/** Only blocks close enough to matter for a short look-ahead. */
export function nearBlocks(p: Pt, blocks: Block[], r = 90): Block[] {
  return blocks.filter(b => b.x < p.x + r && b.x + b.width > p.x - r && b.y < p.y + r && b.y + b.height > p.y - r);
}

/** How far (up to max) one can walk straight in a direction before hitting an obstacle. */
export function freeRun(p: Pt, dx: number, dy: number, blocks: Block[], max = 80, step = 8) {
  for (let d = step; d <= max; d += step) if (!clearCompanionPoint({ x: p.x + dx * d, y: p.y + dy * d }, blocks)) return d - step;
  return max;
}

/**
 * Turns a wished-for direction so the runner slides along fences and walls instead of pressing into them.
 * side (+1/-1) is the preferred turning side; keeping it sticky stops runners from jittering in corners.
 */
export function steerAround(p: Pt, want: Pt, blocks: Block[], side: 1 | -1 = 1): { x: number; y: number; side: 1 | -1 } {
  const l = Math.hypot(want.x, want.y); if (l < 1e-6) return { x: 0, y: 0, side };
  const base = Math.atan2(want.y, want.x), near = nearBlocks(p, blocks);
  for (const a of ANGLES) for (const s of a === 0 ? [side] : [side, -side] as (1 | -1)[]) {
    const ang = base + s * a * Math.PI / 180, dx = Math.cos(ang), dy = Math.sin(ang);
    if (PROBE.every(d => clearCompanionPoint({ x: p.x + dx * d, y: p.y + dy * d }, near))) return { x: dx, y: dy, side: s };
  }
  return { x: -want.x / l, y: -want.y / l, side: (-side) as 1 | -1 };
}

/** Escape direction from a threat that prefers open ground over fence corners. */
export function openEscape(p: Pt, threat: Pt, blocks: Block[]): Pt {
  const ax = p.x - threat.x, ay = p.y - threat.y, al = Math.max(1, Math.hypot(ax, ay)), near = nearBlocks(p, blocks, 100);
  let best = { x: ax / al, y: ay / al }, score = -Infinity;
  for (let k = 0; k < 16; k++) {
    const ang = k * Math.PI / 8, dx = Math.cos(ang), dy = Math.sin(ang);
    const away = dx * ax / al + dy * ay / al; if (away < -0.2) continue;
    const sc = away * 0.8 + freeRun(p, dx, dy, near) / 80;
    if (sc > score) { score = sc; best = { x: dx, y: dy }; }
  }
  return best;
}
