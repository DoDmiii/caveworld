// Engine-free rules for border feuds between neighbouring peoples: contested points, squads, clash phases,
// verdicts, battlefield spoils and what the player earns by taking a side. No artwork, engine or save code.
import { FOLK_HOMES, TRIBES, type ForeignTribeId } from './tribe-registry';

export const FRONT_IDS = ['yamar', 'wald'] as const;
export type FrontId = (typeof FRONT_IDS)[number];
export type SideIndex = 0 | 1;
export type FrontSide = { tribe: ForeignTribeId; villages: readonly number[] };
export type Front = { id: FrontId; name: string; x: number; y: number; cause: string; sides: readonly [FrontSide, FrontSide] };

/** Contested points lie on the border between two peoples; village numbers are stable FOLK_HOMES slots. */
export const FRONTS: Record<FrontId, Front> = {
  yamar: {
    id: 'yamar', name: 'Grenzstein der Yamar', x: -1130, y: -960,
    cause: 'Velka und Nordics beanspruchen beide das Erbe der Yamar – und diesen Stein als ihre Grenze.',
    sides: [{ tribe: 'velka', villages: [18, 19, 20] }, { tribe: 'nordics', villages: [1, 0] }],
  },
  wald: {
    id: 'wald', name: 'Schädelpfad', x: 2450, y: 2190,
    cause: 'Aruun und Afrikaans waren einst verwandt. Heute markieren beide den Waldrand mit den Schädeln der anderen.',
    sides: [{ tribe: 'aruun', villages: [7, 6] }, { tribe: 'afrikaans', villages: [14, 16] }],
  },
};

export const SQUAD_MIN = 2;
export const SQUAD_MAX = 3;
/** Squads only set off in daylight, so nobody is dragged out of bed. */
export const MUSTER_FROM = 7 * 60;
export const MUSTER_TO = 14 * 60;
/** Game minutes after a new game before each front sees its first clash. */
export const FIRST_CLASH: Record<FrontId, number> = { yamar: 600, wald: 1500 };
/** One to two game days of quiet between clashes at the same front. */
export const CLASH_PAUSE_MIN = 1440;
export const CLASH_PAUSE_SPAN = 1440;
/** Too few free warriors: try again later the same day. */
export const MUSTER_RETRY = 240;
export const MARCH_LIMIT = 600;
export const FIGHT_LIMIT = 180;
/** The winners stand at the contested point this long before going home. */
export const HOLD_MINUTES = 150;
export const RETURN_LIMIT = 600;
/** Dropped weapons lie on the battlefield for half a game day. */
export const SPOILS_MINUTES = 720;
export const MAX_SPOILS = 6;
/** Player blows the helped side rewards per clash. */
export const AID_CAP = 3;
/** A squad needs to see the player strike to credit him. */
export const AID_SIGHT = 280;
/** A warrior the player wounded this recently counts as felled with his help, whoever lands the last blow. */
export const AID_HURT_MS = 10_000;
/** Winners keep scavengers this far from the dropped weapons while they hold the point. */
export const SPOILS_GUARD = 130;
/** Real milliseconds between two blows of the same warrior. */
export const STRIKE_MS = 1300;
/** Border blows wound and knock down; they never kill. Only the player ends a life here. */
export const strikeDamage = (rng: () => number) => 6 + Math.floor(rng() * 5);

export type ClashPhase = 'march' | 'fight' | 'hold' | 'return';
export type Clash = {
  front: FrontId; phase: ClashPhase; until: number;
  /** Home village of each side's squad. */
  villages: [number, number];
  /** Knockdowns and deaths suffered by each side. */
  falls: [number, number];
  /** Enemies the player felled for each side while that side watched. */
  aid: [number, number];
  winner?: SideIndex | undefined;
};
export type BorderState = {
  /** Game clock of the next clash per front. */
  next: Record<string, number>;
  /** Side index holding each contested point; missing means nobody has won it yet. */
  holder: Record<string, number>;
  wins: Record<string, [number, number]>;
  active?: Clash | undefined;
  spoils?: { front: FrontId; until: number; n: number; x: number; y: number } | undefined;
};

/** Fresh worlds and old saves start with both fronts unclaimed and the first clashes ahead. */
export function newBorderState(clock: number): BorderState {
  return { next: Object.fromEntries(FRONT_IDS.map(id => [id, clock + FIRST_CLASH[id]])), holder: {}, wins: {} };
}
export const isMusterTime = (minutesOfDay: number) => minutesOfDay >= MUSTER_FROM && minutesOfDay <= MUSTER_TO;
/** The front whose clash is due; only one clash runs at a time. */
export function dueFront(s: BorderState, clock: number, minutesOfDay: number): FrontId | undefined {
  if (s.active || !isMusterTime(minutesOfDay)) return undefined;
  return FRONT_IDS.filter(id => clock >= (s.next[id] ?? 0)).sort((a, b) => (s.next[a] ?? 0) - (s.next[b] ?? 0))[0];
}
/** The village of a side that can spare the most warriors; earlier villages win ties. Needs at least SQUAD_MIN. */
export function pickVillage(side: FrontSide, available: (village: number) => number): number | undefined {
  let best: number | undefined, most = SQUAD_MIN - 1;
  for (const v of side.villages) { const n = available(v); if (n > most) { most = n; best = v; } }
  return best;
}
export const squadSize = (available: number) => Math.max(0, Math.min(SQUAD_MAX, available));
export function postponeClash(s: BorderState, front: FrontId, clock: number): BorderState {
  return { ...s, next: { ...s.next, [front]: clock + MUSTER_RETRY } };
}
export function startClash(s: BorderState, front: FrontId, villages: [number, number], clock: number): BorderState {
  if (s.active) return s;
  return { ...s, active: { front, phase: 'march', until: clock + MARCH_LIMIT, villages, falls: [0, 0], aid: [0, 0] } };
}
export function beginFight(s: BorderState, clock: number): BorderState {
  return s.active?.phase === 'march' ? { ...s, active: { ...s.active, phase: 'fight', until: clock + FIGHT_LIMIT } } : s;
}
const bump = (pair: [number, number], side: SideIndex): [number, number] => (side === 0 ? [pair[0] + 1, pair[1]] : [pair[0], pair[1] + 1]);
export function recordFall(s: BorderState, side: SideIndex): BorderState {
  return s.active ? { ...s, active: { ...s.active, falls: bump(s.active.falls, side) } } : s;
}
/** The player felled an enemy of `side` in its sight. Only the first AID_CAP blows per clash are rewarded. */
export function recordAid(s: BorderState, side: SideIndex): { state: BorderState; rewarded: boolean } {
  const a = s.active;
  if (!a || a.phase === 'return' || a.aid[side] >= AID_CAP) return { state: s, rewarded: false };
  return { state: { ...s, active: { ...a, aid: bump(a.aid, side) } }, rewarded: true };
}
export const sideOfVillage = (clash: Clash, village: number): SideIndex | undefined =>
  clash.villages[0] === village ? 0 : clash.villages[1] === village ? 1 : undefined;

export type Verdict = SideIndex | 'draw';
/**
 * A side is routed when nobody is standing or when it has been knocked down as often as it has warriors.
 * When the time runs out, the side with fewer falls wins; equal falls end without a winner.
 */
export function clashVerdict(clash: Clash, standing: readonly [number, number], sizes: readonly [number, number], clock: number): Verdict | undefined {
  if (clash.phase !== 'fight') return undefined;
  const lost = [0, 1].map(i => standing[i]! <= 0 || clash.falls[i]! >= Math.max(1, sizes[i]!));
  const byFalls: Verdict = clash.falls[0] < clash.falls[1] ? 0 : clash.falls[0] > clash.falls[1] ? 1 : 'draw';
  if (lost[0] && lost[1]) return byFalls;
  if (lost[0]) return 1;
  if (lost[1]) return 0;
  return clock >= clash.until ? byFalls : undefined;
}
/** Ends the fighting: the winners hold the point, a draw sends everyone home; dropped weapons stay behind. */
export function resolveClash(s: BorderState, verdict: Verdict, clock: number, at?: { x: number; y: number }): BorderState {
  const a = s.active; if (!a || a.phase !== 'fight') return s;
  const fallen = a.falls[0] + a.falls[1];
  const spot = at ?? FRONTS[a.front];
  const spoils = fallen > 0 ? { front: a.front, until: clock + SPOILS_MINUTES, n: Math.min(MAX_SPOILS, fallen), x: Math.round(spot.x), y: Math.round(spot.y) } : s.spoils;
  if (verdict === 'draw') return { ...s, spoils, active: { ...a, phase: 'return', until: clock + RETURN_LIMIT } };
  const wins = bump(s.wins[a.front] ?? [0, 0], verdict);
  return { ...s, spoils, holder: { ...s.holder, [a.front]: verdict }, wins: { ...s.wins, [a.front]: wins }, active: { ...a, phase: 'hold', until: clock + HOLD_MINUTES, winner: verdict } };
}
/** Everyone is home (or the clash is called off): the front rests for one to two game days. */
export function finishClash(s: BorderState, clock: number, rng: () => number): BorderState {
  const a = s.active; if (!a) return s;
  return { ...s, active: undefined, next: { ...s.next, [a.front]: clock + CLASH_PAUSE_MIN + Math.floor(rng() * CLASH_PAUSE_SPAN) } };
}
/** Time limits: a march that never arrives is called off, holders turn home, stragglers are written off. */
export function advanceClash(s: BorderState, clock: number, rng: () => number): BorderState {
  const a = s.active; if (!a || clock < a.until) return s;
  if (a.phase === 'hold') return { ...s, active: { ...a, phase: 'return', until: clock + RETURN_LIMIT } };
  if (a.phase === 'fight') return s;
  return finishClash(s, clock, rng);
}
/** Squads start from home after loading: a saved fight is marched to again, saved holders go home. */
export function restoreClash(s: BorderState, clock: number): BorderState {
  const a = s.active; if (!a) return s;
  if (a.phase === 'fight') return { ...s, active: { ...a, phase: 'march', until: clock + MARCH_LIMIT } };
  if (a.phase === 'hold') return { ...s, active: { ...a, phase: 'return', until: clock + RETURN_LIMIT } };
  return s;
}

export function expireSpoils(s: BorderState, clock: number): BorderState {
  return s.spoils && clock >= s.spoils.until ? { ...s, spoils: undefined } : s;
}
/** Flint blades and sinew of the fallen; more falls leave more behind. */
export function battlefieldSpoils(n: number) {
  const k = Math.max(0, Math.min(MAX_SPOILS, Math.floor(n)));
  return { flint: k, fiber: 2 * k, xp: 10 * k };
}
export function takeSpoils(s: BorderState): { state: BorderState; loot: ReturnType<typeof battlefieldSpoils> } {
  return { state: { ...s, spoils: undefined }, loot: battlefieldSpoils(s.spoils?.n ?? 0) };
}

const short = (tribe: ForeignTribeId) => TRIBES[tribe].name.replace(/^Die /, '');
/** "die Velka", for use inside a sentence. */
export const sideLabel = (front: FrontId, side: SideIndex) => `die ${short(FRONTS[front].sides[side].tribe)}`;
export type FrontReport = {
  id: FrontId; name: string; x: number; y: number; cause: string;
  tribes: [string, string]; wins: [number, number];
  holder: string | null; fighting: boolean; line: string;
};
/** What the map shows about a front: who holds it, the tally and whether squads are out right now. */
export function frontReport(s: BorderState, id: FrontId): FrontReport {
  const f = FRONTS[id], tribes: [string, string] = [short(f.sides[0].tribe), short(f.sides[1].tribe)];
  const wins = s.wins[id] ?? [0, 0], h = s.holder[id], holder = h === 0 || h === 1 ? tribes[h] : null;
  const fighting = s.active?.front === id && (s.active.phase === 'march' || s.active.phase === 'fight');
  const tally = wins[0] + wins[1] > 0 ? ` · ${tribes[0]} ${wins[0]} : ${wins[1]} ${tribes[1]}` : '';
  const line = fighting ? `Krieger der ${tribes[0]} und ${tribes[1]} ziehen gegeneinander${tally}`
    : holder ? `Gehalten von den ${holder}${tally}` : `Umstritten zwischen ${tribes[0]} und ${tribes[1]} · noch hält ihn niemand`;
  return { id, name: f.name, x: f.x, y: f.y, cause: f.cause, tribes, wins: [wins[0], wins[1]], holder, fighting, line };
}
export const frontReports = (s: BorderState): FrontReport[] => FRONT_IDS.map(id => frontReport(s, id));
export const squadHome = (village: number) => FOLK_HOMES[village]?.name ?? 'der Fremde';

/** Where a squad lines up: on its own side of the contested point, spread across the path. */
export function lineUp(front: Front, home: { x: number; y: number }, k: number, back = 46): { x: number; y: number } {
  const dx = home.x - front.x, dy = home.y - front.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 20;
  return { x: Math.round(front.x + ux * back - uy * off), y: Math.round(front.y + uy * back + ux * off) };
}

const FRONT_WORDS: Record<string, FrontId> = {
  yamar: 'yamar', grenzstein: 'yamar', nord: 'yamar', velka: 'yamar', nordics: 'yamar',
  wald: 'wald', schadelpfad: 'wald', schaedelpfad: 'wald', sud: 'wald', aruun: 'wald', afrikaans: 'wald', dschungel: 'wald',
};
/** Front named by a cheat word (already lowercased, umlauts folded). */
export const findFront = (word: string): FrontId | undefined => FRONT_WORDS[word];
