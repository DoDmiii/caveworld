import { headStage } from './decay';
import { witnessesOf, type Observer, type Blocker } from './events';

export const MAX_CORPSE_HITS = 8;
/** Each blow adds 25% of the original area, capped at twice that area. */
export const corpsePoolScale = (hits: number) => Math.sqrt(Math.min(2, 1 + Math.max(0, hits) * 0.25));
export function corpseHit(hits: number, deathClock: number | undefined, clock: number) {
  const fresh = headStage(deathClock, clock) === 'fresh';
  return { fresh, hits: fresh ? Math.min(MAX_CORPSE_HITS, hits + 1) : hits };
}
export function inCorpseCone(x: number, y: number, px: number, py: number, fx: number, fy: number, reach: number) {
  const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
  return d <= reach && (dx * fx + dy * fy) / Math.max(0.1, d) >= 0.3;
}
/** Hearing alone never identifies corpse abuse. Space filtering belongs to the caller. */
export function corpseWitnesses(x: number, y: number, night: boolean, crouching: boolean, village: string | undefined, observers: readonly Observer[], companions: ReadonlySet<string>, blocked?: Blocker) {
  const deed = { kind: 'attack' as const, actorId: 'player', x, y, night, crouching, clock: 0 };
  return witnessesOf(deed, observers, blocked).saw.map(o => ({
    id: o.id, village: o.village,
    reaction: companions.has(o.id) ? (o.village === village ? 'uneasy' : 'none')
      : (o.role === 'guard' || o.role === 'hunter' || o.role === 'leader') && o.village === village ? 'hostile' : 'shock',
  }));
}