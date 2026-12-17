/** Visible children: look selection (hair + sex) and where a child stays. Engine-free. */
import { NAMES, type Child } from './reproduction';

export type ChildLook = 'nordic-boy' | 'nordic-girl' | 'wenja-boy' | 'wenja-girl' | 'dragon-boy' | 'dragon-girl' | 'dragon-girl-2' | 'aruun-boy' | 'aruun-girl' | 'oshkora-boy' | 'oshkora-girl' | 'velka-boy' | 'velka-girl' | 'afrikaans-boy' | 'afrikaans-girl';
/** The old Nordic boy has idle turns only; every other uploaded look also walks. */
export const CHILD_WALKS: Record<ChildLook, boolean> = {
  'nordic-boy': false, 'nordic-girl': true, 'wenja-boy': true, 'wenja-girl': true,
  'dragon-boy': true, 'dragon-girl': true, 'dragon-girl-2': true,
  'aruun-boy': true, 'aruun-girl': true, 'oshkora-boy': true, 'oshkora-girl': true,
  'velka-boy': true, 'velka-girl': true, 'afrikaans-boy': true, 'afrikaans-girl': true,
};
/** New sheets preserve their 16/20/24/32px source frames centred on a 32px canvas. */
export const CHILD_FRAMES: Record<ChildLook, number> = {
  'nordic-boy': 16, 'nordic-girl': 32, 'wenja-boy': 16, 'wenja-girl': 16,
  'dragon-boy': 32, 'dragon-girl': 32, 'dragon-girl-2': 32,
  'aruun-boy': 32, 'aruun-girl': 32, 'oshkora-boy': 32, 'oshkora-girl': 32,
  'velka-boy': 32, 'velka-girl': 32, 'afrikaans-boy': 32, 'afrikaans-girl': 32,
};
export const CHILD_DEATHS: Record<ChildLook, boolean> = {
  'nordic-boy': false, 'nordic-girl': true, 'wenja-boy': false, 'wenja-girl': false,
  'dragon-boy': true, 'dragon-girl': true, 'dragon-girl-2': true,
  'aruun-boy': true, 'aruun-girl': true, 'oshkora-boy': true, 'oshkora-girl': true,
  'velka-boy': true, 'velka-girl': true, 'afrikaans-boy': true, 'afrikaans-girl': true,
};
export const CHILD_WALK_FRAMES = 8;
/** Atlas: idle row, eight walking rows, then eight rows of seven death frames in eight slots. */
export const CHILD_DEATH_START = 72;
export const CHILD_DEATH_FRAMES = 7;
export const CHILD_DEATH_STRIDE = 8;
/** The newest sheets add kneeling, lying-bound and sleeping rows after the death rows. */
export const CHILD_POSE_ROWS: Partial<Record<ChildLook, true>> = { 'velka-boy': true, 'velka-girl': true, 'afrikaans-boy': true, 'afrikaans-girl': true };
export const CHILD_POSE_START = { kneel: 136, bound: 144, sleep: 152 } as const;
/** Uploaded pose frame for a look, or undefined when the old tilt/tint fallback applies. Sleepers lie sideways. */
export const childPoseFrame = (look: ChildLook, pose: keyof typeof CHILD_POSE_START, facing: number): number | undefined =>
  CHILD_POSE_ROWS[look] ? CHILD_POSE_START[pose] + (pose === 'sleep' ? 0 : ((Math.round(facing) % 8) + 8) % 8) : undefined;
export const childDeathFrame = (facing: number, frame = CHILD_DEATH_FRAMES - 1) =>
  CHILD_DEATH_START + (((Math.round(facing) % 8) + 8) % 8) * CHILD_DEATH_STRIDE + frame;
/** Children stay this close to a free mother and wander a little further around the village centre otherwise. */
export const FOLLOW_RADIUS = 34;
export const HOME_RADIUS = 60;
export const CHILD_SPEED = 22;
/** Player gets the child's name shown within this distance. */
export const NAME_RADIUS = 40;

/** Older saves have no sex; recover it from the alternating name lists. */
export function isGirl(c: Pick<Child, 'name' | 'girl'>): boolean {
  if (c.girl !== undefined) return c.girl;
  for (const list of Object.values(NAMES)) { const i = list.indexOf(c.name); if (i >= 0) return i % 2 === 1; }
  return false;
}

/** Parentage decides the visible people; a dark-haired child in a blond village can still give the cuckoo away. */
export function childLook(c: Pick<Child, 'hair' | 'name' | 'girl'> & Partial<Pick<Child, 'mother' | 'father'>>): ChildLook | undefined {
  const girl = isGirl(c);
  const from = (prefix: string) => !!c.mother?.startsWith(prefix) || !!c.father?.startsWith(prefix);
  // Afrikaans, Velka, Aruun and Oshkora blood shows in skin, eyes and clothing; sheets are shared by their villages.
  const tribe = from('jungle') ? 'afrikaans' : from('velka') ? 'velka' : from('aruun') ? 'aruun' : from('desert') ? 'oshkora'
    : c.hair === 'blond' ? 'nordic' : c.hair === 'dunkel' ? 'wenja' : 'dragon';
  // Mei-Ra's second uploaded girl look is stable for all of her daughters.
  if (tribe === 'dragon' && girl && c.mother === 'dragon-w1') return 'dragon-girl-2';
  return `${tribe}-${girl ? 'girl' : 'boy'}`;
}

export type MotherSpot = { x: number; y: number; state: 'free' | 'camp' | 'other'; alive: boolean };
/** Children follow a free (or camp-integrated) living mother; otherwise they stay at the village centre. */
export function childAnchor(mother: MotherSpot | undefined, home: { x: number; y: number }): { x: number; y: number; r: number } {
  if (mother && mother.alive && (mother.state === 'free' || mother.state === 'camp')) return { x: mother.x, y: mother.y, r: FOLLOW_RADIUS };
  return { x: home.x, y: home.y, r: HOME_RADIUS };
}
