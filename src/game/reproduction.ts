import type { ChildFate } from './child-life';
/** Pregnancy, birth, real vs. social fathers and cuckoo suspicion. Engine-free. */
export type Hair = 'blond' | 'dunkel' | 'schwarz';
export type Pregnancy = { father: string; social?: string | undefined; day: number };
export type Child = { id: string; name: string; mother: string; father: string; social?: string | undefined; born: number; hair: Hair; girl?: boolean | undefined;
  /** Set once a child was struck, tied up, carried, adopted or killed (child-life.ts). */
  fate?: ChildFate | undefined; hp?: number | undefined; x?: number | undefined; y?: number | undefined; died?: number | undefined };
export type ReproState = { pregnant: Record<string, Pregnancy>; children: Child[]; day: number };
export const EMPTY_REPRO: ReproState = { pregnant: {}, children: [], day: -1 };

export const PLAYER = 'player';
export const CONCEIVE_CHANCE = 0.5;
export const PARTNER_CHANCE = 0.15;
export const GESTATION_DAYS = 3;
/** Suspicion at or above this when a foreign-looking child arrives exposes the cuckoo. */
export const EXPOSE_AT = 50;
export const DOUBT_SUSPICION = 70;

/** Name lists alternate boy/girl, so an odd index is a girl. */
export const NAMES: Record<string, string[]> = {
  nordic: ['Keno', 'Alva', 'Brann', 'Sigra', 'Torin', 'Yrsa', 'Haki', 'Runa'],
  dragon: ['Hu', 'Lin', 'Khao', 'Toma', 'Yuk', 'Hiko', 'Dorin', 'Neya'],
  aruun: ['Tuu', 'Neli', 'Oru', 'Sela', 'Lunn', 'Mika'],
  velka: ['Mirko', 'Zora', 'Borek', 'Vlasta', 'Radim', 'Lada', 'Jarek', 'Milka'],
  afrikaans: ['Kito', 'Lela', 'Mosi', 'Zuri', 'Sefu', 'Adia'],
  oshkora: ['Haddar', 'Nuzza', 'Qeb', 'Hela', 'Tarak', 'Tilan', 'Usur', 'Meruk'],
};
export const tribeOf = (id: string) => (id === PLAYER ? 'wenja' : id.startsWith('jungle') ? 'afrikaans' : id.startsWith('velka') ? 'velka' : id.startsWith('aruun') ? 'aruun' : id.startsWith('desert') ? 'oshkora' : id.startsWith('dragon') ? 'dragon' : 'nordic');

/** Nordics are strictly blond; Wenja fathers give dark curls, dragon folk and Velka black hair. */
export function hairFor(mother: string, father: string): Hair {
  const f = tribeOf(father), m = tribeOf(mother);
  if (f === 'wenja' || m === 'wenja') return 'dunkel';
  if (f === 'afrikaans' || m === 'afrikaans' || f === 'aruun' || m === 'aruun' || f === 'oshkora' || m === 'oshkora') return 'dunkel';
  if (f === 'dragon' || m === 'dragon' || f === 'velka' || m === 'velka') return 'schwarz';
  return 'blond';
}
export type ForeignTrait = 'hair' | 'skin' | 'eyes';
type Phenotype = { hair: Hair; skin: 'hell' | 'gebräunt' | 'dunkel'; eyes: 'grau' | 'blau' | 'dunkel' };

/** Visible inherited traits; Wenja player blood stays recognisable in every village. */
function phenotypeFor(mother: string, father: string): Phenotype {
  const tribes = new Set([tribeOf(mother), tribeOf(father)]);
  return {
    hair: hairFor(mother, father),
    skin: tribes.has('wenja') ? 'hell' : tribes.has('aruun') || tribes.has('oshkora') || tribes.has('afrikaans') ? 'dunkel' : tribes.has('dragon') ? 'gebräunt' : 'hell',
    eyes: tribes.has('wenja') ? 'grau' : tribes.has('aruun') || tribes.has('velka') ? 'blau' : 'dunkel',
  };
}

/** Hair reveals Nordic affairs; pale skin and grey eyes reveal Wenja blood in Oshkora and Aruun. */
export function foreignTraits(c: Pick<Child, 'mother' | 'father' | 'social'>): ForeignTrait[] {
  if (!c.social) return [];
  const actual = phenotypeFor(c.mother, c.father), expected = phenotypeFor(c.mother, c.social);
  return (['hair', 'skin', 'eyes'] as const).filter(trait => actual[trait] !== expected[trait]);
}
export const looksForeign = (c: Pick<Child, 'mother' | 'father' | 'social'>) => foreignTraits(c).length > 0;

/** A completed moment may start a pregnancy; never twice at once. */
export function conceive(s: ReproState, woman: string, father: string, social: string | undefined, day: number, roll: number, chance = CONCEIVE_CHANCE): ReproState {
  if (s.pregnant[woman] || roll >= chance) return s;
  return { ...s, pregnant: { ...s.pregnant, [woman]: { father, social, day } } };
}

export type Birth = { child: Child; cuckoo: boolean; foreign: boolean };
/** Advance to `day`: partners may conceive, due pregnancies are born. */
export function advanceDay(s: ReproState, day: number, couples: Record<string, string | undefined>, rand: () => number): { state: ReproState; births: Birth[] } {
  if (day <= s.day) return { state: s, births: [] };
  let next: ReproState = { ...s, day };
  if (s.day >= 0) for (const [w, p] of Object.entries(couples)) if (p) next = conceive(next, w, p, p, day, rand(), PARTNER_CHANCE);
  const births: Birth[] = [];
  const pregnant = { ...next.pregnant };
  for (const [mother, preg] of Object.entries(next.pregnant)) {
    if (day - preg.day < GESTATION_DAYS) continue;
    delete pregnant[mother];
    const motherTribe = tribeOf(mother);
    const tribe = motherTribe === 'dragon' || motherTribe === 'aruun' || motherTribe === 'oshkora' || motherTribe === 'afrikaans' || motherTribe === 'velka' ? motherTribe : 'nordic';
    const list = NAMES[tribe];
    if (!list?.length) continue;
    // Count same-day births too, so twins of a tribe never share a name or sex slot.
    const n = [...next.children, ...births.map(b => b.child)].filter(c => tribeOf(c.mother) === tribeOf(mother)).length;
    const name = list[n % list.length];
    if (!name) continue;
    const child: Child = { id: `child-${mother}-${day}`, name, mother, father: preg.father, social: preg.social, born: day, hair: hairFor(mother, preg.father), girl: n % list.length % 2 === 1 };
    births.push({ child, cuckoo: !!preg.social && preg.social !== preg.father, foreign: looksForeign(child) });
  }
  next = { ...next, pregnant, children: [...next.children, ...births.map(b => b.child)] };
  return { state: next, births };
}

/** How the social father reacts: foreign looks + prior suspicion expose; otherwise doubt grows. */
export function birthSuspicion(b: Birth, suspicion: number): { suspicion: number; exposed: boolean } {
  if (!b.foreign) return { suspicion, exposed: false };
  if (suspicion >= EXPOSE_AT) return { suspicion: 100, exposed: true };
  return { suspicion: Math.max(suspicion, DOUBT_SUSPICION), exposed: false };
}

const HAIR_TEXT: Record<Hair, string> = { blond: 'hellblondem Flaum', dunkel: 'dunklen Locken', schwarz: 'schwarzem Haar' };
/** Profile wording names the concrete clue instead of reducing every affair to hair colour. */
export function childAppearanceText(c: Pick<Child, 'mother' | 'father' | 'social' | 'hair'>): string {
  const traits = foreignTraits(c), mother = tribeOf(c.mother), father = tribeOf(c.father);
  if ((mother === 'oshkora' || mother === 'afrikaans') && father === 'wenja' && traits.includes('skin')) return `auffällig heller Haut und ${HAIR_TEXT[c.hair]}`;
  if (mother === 'aruun' && father === 'wenja' && traits.includes('eyes')) return `fremden, grauen Augen und ${HAIR_TEXT[c.hair]}`;
  return HAIR_TEXT[c.hair];
}
export function foreignTraitLabel(c: Pick<Child, 'mother' | 'father' | 'social'>): string {
  const traits = foreignTraits(c), mother = tribeOf(c.mother), father = tribeOf(c.father);
  if ((mother === 'oshkora' || mother === 'afrikaans') && father === 'wenja' && traits.includes('skin')) return 'die auffällig helle Haut';
  if (mother === 'aruun' && father === 'wenja' && traits.includes('eyes')) return 'die fremden, grauen Augen';
  return 'das fremde Haar';
}
export function reproLabels(s: ReproState, id: string, day: number, nameOf: (id: string) => string): string[] {
  const out: string[] = [];
  const p = s.pregnant[id];
  if (p) out.push(`Erwartet ein Kind (Tag ${Math.min(GESTATION_DAYS, day - p.day + 1)}/${GESTATION_DAYS})${p.father === PLAYER && p.social ? ' · von dir' : p.father === PLAYER ? ' · dein Kind' : ''}`);
  for (const c of s.children) {
    const age = day - c.born, ageText = age <= 0 ? 'neugeboren' : `${age} ${age === 1 ? 'Tag' : 'Tage'} alt`;
    const mine = c.father === PLAYER;
    if (c.mother === id) out.push(`Mutter von ${c.name} (${ageText}, mit ${childAppearanceText(c)})${mine ? ' · dein Kind' : ''}`);
    else if (c.social === id) out.push(`Vater von ${c.name} (${ageText})${c.father !== id ? ' · glaubt er' : ''}`);
  }
  void nameOf;
  return out;
}
