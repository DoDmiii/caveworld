// Engine-free camp provisioning: once per game day at dusk everyone staying in camp eats from the storage chest.
// A fed camp grows content and works better; an empty chest makes it hungry and slow.
import type { ChestGoods } from './storage';

export type CampFood = 'cooked' | 'meat' | 'berries';
/** Roasted meat first, raw meat is roasted at the fire, berries last. */
export const MEAL_ORDER: readonly CampFood[] = ['cooked', 'meat', 'berries'];
export type CampSupply = { mood: number; day: number };
export const START_MOOD = 60;
/** The evening meal is served when the camp gathers at the fire. */
export const MEAL_MINUTE = 18 * 60;
export const FED_MOOD = 12;
export const HUNGRY_MOOD = 20;
export const CONTENT_AT = 70;
export const HUNGRY_BELOW = 30;
/** Never replay more than this many missed meals after a long absence. */
export const MAX_CATCH_UP = 5;

export const newSupply = (): CampSupply => ({ mood: START_MOOD, day: 0 });
/** Last game day whose evening meal has already come due. */
export const lastMealDay = (day: number, minutesOfDay: number) => (minutesOfDay >= MEAL_MINUTE ? day : day - 1);
/** Old saves start neutral with no retroactive hungry days. */
export const initialSupply = (day: number, minutesOfDay: number, saved?: CampSupply): CampSupply =>
  saved ? { mood: saved.mood, day: saved.day } : { mood: START_MOOD, day: Math.max(0, lastMealDay(day, minutesOfDay)) };
export const mealsDue = (s: CampSupply, day: number, minutesOfDay: number) => Math.max(0, Math.min(MAX_CATCH_UP, lastMealDay(day, minutesOfDay) - s.day));

/** Each mouth takes exactly one portion; whoever finds the chest empty stays hungry. */
export function serveMeal(chest: ChestGoods, mouths: number): { chest: ChestGoods; fed: number; hungry: number } {
  const next = { ...chest };
  let fed = 0;
  for (const kind of MEAL_ORDER) { const n = Math.min(next[kind], mouths - fed); next[kind] -= n; fed += n; }
  return { chest: next, fed, hungry: mouths - fed };
}
export function nextMood(mood: number, fed: number, mouths: number): number {
  if (mouths <= 0) return mood;
  const share = fed / mouths;
  return Math.max(0, Math.min(100, Math.round(mood + share * FED_MOOD - (1 - share) * HUNGRY_MOOD)));
}
export type MoodLevel = 'content' | 'ok' | 'hungry';
export const moodLevel = (mood: number): MoodLevel => (mood >= CONTENT_AT ? 'content' : mood < HUNGRY_BELOW ? 'hungry' : 'ok');
export const MOOD_LABEL: Record<MoodLevel, string> = { content: 'Zufrieden', ok: 'Genügsam', hungry: 'Hungrig' };
/** Yield multiplier for camp roles. */
export const workFactor = (mood: number) => ({ content: 1.2, ok: 1, hungry: 0.7 })[moodLevel(mood)];
/** Whole days the chest still feeds everyone; null when nobody eats in camp. */
export const rationDays = (chest: ChestGoods, mouths: number) => (mouths > 0 ? Math.floor(MEAL_ORDER.reduce((n, k) => n + chest[k], 0) / mouths) : null);

/** One evening: serve, shift the mood and mark the day. `content` says whether trust may grow. */
export function eveningMeal(s: CampSupply, chest: ChestGoods, mouths: number, day: number) {
  const meal = serveMeal(chest, mouths), mood = nextMood(s.mood, meal.fed, mouths);
  return { supply: { mood, day }, chest: meal.chest, fed: meal.fed, hungry: meal.hungry, content: mouths > 0 && meal.hungry === 0 && moodLevel(mood) === 'content' };
}
export const mealMessage = (fed: number, hungry: number) =>
  fed + hungry === 0 ? '' : hungry === 0 ? `Abendmahl am Feuer · alle ${fed} satt` : fed === 0 ? `Die Vorratskiste ist leer · ${hungry} gehen hungrig schlafen` : `Abendmahl am Feuer · ${fed} satt, ${hungry} hungrig`;

const SUPPER_LINES: Record<MoodLevel, string[]> = {
  content: ['Ein guter Tag.', 'Das Feuer wärmt, der Bauch ist voll.', 'Reich mir noch ein Stück.', 'So lässt es sich leben.'],
  ok: ['Morgen wird gejagt.', 'Es reicht für heute.', 'Rück näher ans Feuer.'],
  hungry: ['Der Magen knurrt …', 'Die Kiste ist leer.', 'Wir brauchen Fleisch.', 'So hält das niemand lange aus.'],
};
export const supperLine = (mood: number, seed: number) => { const l = SUPPER_LINES[moodLevel(mood)]; return l[Math.abs(Math.floor(seed)) % l.length]!; };

/** Camp couples sleep in one hut: reorders a sorted list so each partner directly follows their mate. */
export function pairUnits(ids: readonly string[], partner: Readonly<Record<string, string | undefined>>): string[][] {
  const mate = (id: string) => partner[id] ?? Object.keys(partner).find(k => partner[k] === id);
  const seen = new Set<string>(), out: string[][] = [];
  for (const id of ids) {
    if (seen.has(id)) continue; seen.add(id);
    const m = mate(id);
    if (m && ids.includes(m) && !seen.has(m)) { seen.add(m); out.push([id, m]); } else out.push([id]);
  }
  return out;
}
