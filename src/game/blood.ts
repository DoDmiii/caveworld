/** Engine-free blood splatter rules for hits on the living (player, allies, villagers, animals). */
export type BloodKind = 'blunt' | 'weapon' | 'bite';
export const MAX_HIT_DROPS = 22;
const PER_DAMAGE: Record<BloodKind, number> = { blunt: 0.35, weapon: 0.7, bite: 0.9 };
/** Droplets for one landed hit: harder hits spray more, fists far less than blades or fangs. */
export function hitDrops(dmg: number, kind: BloodKind = 'weapon'): number {
  if (!(dmg > 0)) return 0;
  return Math.max(kind === 'blunt' ? 2 : 4, Math.min(MAX_HIT_DROPS, Math.round(2 + dmg * PER_DAMAGE[kind])));
}
/** Unit direction for the spray; a hit without a known direction sprays downwards. */
export function sprayDir(dx: number, dy: number): { x: number; y: number } {
  const l = Math.hypot(dx, dy);
  return l > 0.001 ? { x: dx / l, y: dy / l } : { x: 0, y: 1 };
}
