// Engine-free combat helpers: encircling slots and crowd separation for chasers.

export type Pt = { x: number; y: number };

export type Fighter = { hp: number; phase: 'ready' | 'downed' | 'dead'; downUntil: number; max?: number | undefined };
export const KNOCKDOWN_MS = 7000;
export const FINISHER_REACH = 30;
export const FIGHTER_HP = 60;
const keepMax = (f: Fighter) => (f.max ? { max: f.max } : {});
export const newFighter = (max = FIGHTER_HP): Fighter => ({ hp: max, phase: 'ready', downUntil: 0, ...(max !== FIGHTER_HP ? { max } : {}) });
/** Warriors fight to the death: lethal weapons (axe, spear, wedge) kill them at 0 HP, blunt ones only knock them down. */
export const isLethalWeapon = (w: string) => w === 'axe' || w === 'spear' || w === 'wedge';
export function hitWarrior(f: Fighter, damage: number, now: number, lethal: boolean): Fighter {
  if (f.phase !== 'ready' || damage <= 0) return f;
  const hp = f.hp - damage;
  if (hp > 0) return { ...f, hp };
  return lethal ? { hp: 0, phase: 'dead', downUntil: 0, ...keepMax(f) } : { hp: 1, phase: 'downed', downUntil: now + KNOCKDOWN_MS, ...keepMax(f) };
}
export function hitFighter(f: Fighter, damage: number, now: number): Fighter {
  if (f.phase !== 'ready' || damage <= 0) return f;
  const hp = Math.max(1, f.hp - damage);
  return hp <= 15 ? { hp, phase: 'downed', downUntil: now + KNOCKDOWN_MS , ...keepMax(f) } : { ...f, hp };
}
export function recoverFighter(f: Fighter, now: number): Fighter {
  return f.phase === 'downed' && now >= f.downUntil ? { hp: Math.round((f.max ?? FIGHTER_HP) / 2), phase: 'ready', downUntil: 0 , ...keepMax(f) } : f;
}
/** Weapons that can deliver a finisher; the axe beheads, the Steinkeil crushes. */
export const canFinishWith = (w: string) => w === 'wedge' || w === 'axe';
export const finisherStyle = (w: string): 'behead' | 'wedge' => (w === 'axe' ? 'behead' : 'wedge');
/** 1-based animation frame on which the blow lands. */
export const finisherImpactFrame = (w: string) => (w === 'axe' ? 7 : 9);
export function canFinish(f: Fighter, distance: number, wedge: boolean, allied: boolean): boolean {
  return !allied && wedge && f.phase === 'downed' && distance <= FINISHER_REACH;
}
export function finishFighter(f: Fighter): Fighter {
  return f.phase === 'downed' ? { hp: 0, phase: 'dead', downUntil: 0 , ...keepMax(f) } : f;
}

/** Ring position for attacker `i` of `n` around the player; slots slowly rotate so enemies circle. */
export function flankSlot(i: number, n: number, center: Pt, radius: number, time: number, seed = 0): Pt {
  const base = (i / Math.max(1, n)) * Math.PI * 2;
  const drift = Math.sin(time / 1800 + seed) * 0.6 + time / 4000;
  const a = base + drift;
  return { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius };
}

/** Push-away vector from neighbours closer than `min`; magnitude grows as they overlap. */
export function separation(self: Pt, others: Pt[], min: number): Pt {
  let x = 0, y = 0;
  for (const o of others) {
    const dx = self.x - o.x, dy = self.y - o.y, d = Math.hypot(dx, dy);
    if (d === 0 || d >= min) continue;
    const k = (min - d) / min;
    x += (dx / d) * k; y += (dy / d) * k;
  }
  return { x, y };
}

/** Which attacker may strike right now: only the one with the active "lunge" turn. */
export function lungeIndex(n: number, time: number, period = 1400): number {
  return n <= 0 ? -1 : Math.floor(time / period) % n;
}

export type FightingStyle = 'spear' | 'melee';
export const SPEAR_REACH = 35, SPEAR_RETREAT = 20;
/** Uploaded Aruun looks 1, 4 and 5 and Velka looks 3–5 carry spears; identities may reuse a look. */
export const fightingStyle = (look: string): FightingStyle => /^(aruun-m[145]|jungle-m[012]|velka-m[345])$/.test(look) ? 'spear' : 'melee';
export const strikeReach = (style: FightingStyle) => style === 'spear' ? SPEAR_REACH : 19;
/** Spearmen hold the outer ring and step away before thrusting; axes close in. */
export function fightingGoal(style: FightingStyle, self: Pt, target: Pt, lunging: boolean, i: number, n: number, time: number, seed = 0): { goal: Pt; retreat: boolean; speed: number } {
  const dx = self.x - target.x, dy = self.y - target.y, d = Math.hypot(dx, dy);
  if (style === 'spear' && d < SPEAR_RETREAT) {
    const a = d ? Math.atan2(dy, dx) : seed;
    return { goal: { x: target.x + Math.cos(a) * 32, y: target.y + Math.sin(a) * 32 }, retreat: true, speed: 96 };
  }
  if (lunging && style === 'spear') {
    const a = d ? Math.atan2(dy, dx) : seed;
    return { goal: { x: target.x + Math.cos(a) * 30, y: target.y + Math.sin(a) * 30 }, retreat: false, speed: 72 };
  }
  return { goal: lunging ? target : flankSlot(i, n, target, style === 'spear' ? 52 : 34, time, seed), retreat: false, speed: lunging ? 72 : 52 };
}
