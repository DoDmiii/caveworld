/** Engine-free rules for vulnerable children: hit points, kneeling, binding, carrying, adoption, death and night rest. */
export type ChildFate = 'kneel' | 'bound' | 'carried' | 'camp' | 'dead';
export type ChildBody = { fate?: ChildFate | undefined; hp?: number | undefined };
export type ChildPose = 'idle' | 'walk' | 'kneel' | 'bound' | 'sleep' | 'dead' | 'hidden';

export const CHILD_HP = 20;
/** Reach for [E] on a kneeling or bound child. */
export const CHILD_GRAB = 24;

/** A hit costs hit points; a surviving child drops to its knees and can then be tied up. */
export function hitChild(c: ChildBody, dmg: number): { hp: number; fate: ChildFate | undefined; died: boolean } {
  if (c.fate === 'dead' || c.fate === 'carried') return { hp: c.hp ?? 0, fate: c.fate, died: false };
  const hp = Math.max(0, (c.hp ?? CHILD_HP) - Math.max(0, dmg));
  if (hp <= 0) return { hp: 0, fate: 'dead', died: true };
  return { hp, fate: c.fate === 'bound' || c.fate === 'camp' ? c.fate : 'kneel', died: false };
}

/** Without a free mother nearby a frightened child kneels instead of running away. */
export function shouldKneel(c: ChildBody, mother: { alive: boolean; free: boolean } | undefined, panic: boolean): boolean {
  if (c.fate) return false;
  return panic || !mother || !mother.alive || !mother.free;
}

/** [E] on a child: kneeling → bound, bound → carried (only with free hands). */
export function interactChild(c: ChildBody, carrying: boolean): ChildFate | undefined {
  if (c.fate === 'kneel') return 'bound';
  if (c.fate === 'bound' && !carrying) return 'carried';
  return c.fate;
}

/** Putting a carried child down keeps it bound; inside the home camp it is untied and joins the tribe. */
export function dropChild(c: ChildBody, inCamp: boolean): ChildFate | undefined {
  if (c.fate !== 'carried') return c.fate;
  return inCamp ? 'camp' : 'bound';
}

/** Saves never keep a child on the shoulders – it lies bound at the player's feet instead. */
export const savedFate = (f: ChildFate | undefined): ChildFate | undefined => f === 'carried' ? 'bound' : f;

/** Free children rest at night: with their mother in a hut they are inside with her, otherwise they sleep beside her. */
export function childPose(c: ChildBody, o: { night: boolean; motherIndoors: boolean; moving: boolean }): ChildPose {
  if (c.fate === 'dead') return 'dead';
  if (c.fate === 'kneel') return 'kneel';
  if (c.fate === 'bound' || c.fate === 'carried') return 'bound';
  if (o.night) return o.motherIndoors && c.fate !== 'camp' ? 'hidden' : 'sleep';
  return o.moving ? 'walk' : 'idle';
}

/** Only children who are visible, alive and not on the shoulders can be struck. */
export const canStrikeChild = (pose: ChildPose, c: ChildBody) => pose !== 'hidden' && c.fate !== 'dead' && c.fate !== 'carried';
