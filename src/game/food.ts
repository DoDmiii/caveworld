export type Food = 'berries' | 'meat' | 'cooked' | 'jerky' | 'salted' | 'smokedFish';
export type Pantry = { health: number; stamina: number; hunger: number; berries: number; meat: number; cooked: number; jerky: number; salted?: number; smokedFish?: number };

/** heal = Leben, stamina = Ausdauer, feed = Sättigung (Hungerleiste). */
export const FOOD: Record<Food, { name: string; heal: number; stamina: number; feed: number }> = {
  berries: { name: 'Beeren', heal: 15, stamina: 0, feed: 10 },
  meat: { name: 'Rohes Fleisch', heal: 20, stamina: 0, feed: 20 },
  cooked: { name: 'Gebratenes Fleisch', heal: 45, stamina: 100, feed: 40 },
  jerky: { name: 'Dörrfleisch', heal: 30, stamina: 50, feed: 45 },
  salted: { name: 'Gepökeltes Fleisch', heal: 35, stamina: 60, feed: 50 },
  smokedFish: { name: 'Geräucherter Fisch', heal: 25, stamina: 40, feed: 35 },
};

/** Eats one portion; returns undefined when nothing is left or it would have no effect. */
export function eat(p: Pantry, food: Food): Pantry | undefined {
  if ((p[food] ?? 0) <= 0) return undefined;
  const f = FOOD[food];
  if (p.health >= 100 && p.hunger >= 100 && (f.stamina === 0 || p.stamina >= 100)) return undefined;
  return { ...p, [food]: (p[food] ?? 0) - 1, health: Math.min(100, p.health + f.heal), stamina: Math.min(100, p.stamina + f.stamina), hunger: Math.min(100, p.hunger + f.feed) };
}

/** Roasts one raw meat at the fire. */
export function roast(p: Pantry): Pantry | undefined {
  return p.meat > 0 ? { ...p, meat: p.meat - 1, cooked: p.cooked + 1 } : undefined;
}

/** One raw meat plus one salt makes one permanently stable portion. */
export function cure(p: Pantry, salt: number): { pantry: Pantry; salt: number } | undefined {
  if (p.meat < 1 || salt < 1) return undefined;
  return { pantry: { ...p, meat: p.meat - 1, salted: (p.salted ?? 0) + 1 }, salt: salt - 1 };
}
