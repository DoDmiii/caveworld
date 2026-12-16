// Engine-free seasons: derived from the game clock, so reloads keep the same season without extra save data.
import type { Biome } from './biomes';
import { MINUTES_PER_DAY } from './survival';
import type { WareId } from './trade';

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];
/** Game days per season (6 days ≈ 72 real minutes). */
export const SEASON_DAYS = 6;
export const YEAR_DAYS = SEASON_DAYS * SEASONS.length;

export const SEASON: Record<Season, { name: string; icon: string; arrival: string }> = {
  spring: { name: 'Frühling', icon: '🌱', arrival: 'Der Frühling kehrt zurück · das Land erwacht' },
  summer: { name: 'Sommer', icon: '🌞', arrival: 'Der Sommer ist da · die Sträucher tragen reich' },
  autumn: { name: 'Herbst', icon: '🍂', arrival: 'Der Herbst zieht auf · leg Vorräte für den Winter an' },
  winter: { name: 'Winter', icon: '❄', arrival: 'Der Winter bricht an · Frost, Schnee und kahle Sträucher' },
};

/** Cheat-only override (never saved): forces a season regardless of the clock. */
let override: Season | null = null;
export const setSeasonOverride = (s: Season | null) => { override = s; };
export const seasonOverride = () => override;

/** Season by the calendar alone; the game starts on day 1 of spring. */
export function calendarSeason(clock: number): Season {
  const day = Math.floor(Math.max(0, clock) / MINUTES_PER_DAY);
  return SEASONS[Math.floor((day % YEAR_DAYS) / SEASON_DAYS)] ?? 'spring';
}
export const seasonAt = (clock: number): Season => override ?? calendarSeason(clock);

export function seasonInfo(clock: number): { season: Season; day: number; year: number } {
  const day = Math.floor(Math.max(0, clock) / MINUTES_PER_DAY);
  return { season: seasonAt(clock), day: (day % SEASON_DAYS) + 1, year: Math.floor(day / YEAR_DAYS) + 1 };
}

type Climate = 'cold' | 'mild' | 'dry' | 'tropic';
const climateOf = (b: Biome): Climate => (b === 'nordics' || b === 'velka' ? 'cold' : b === 'dry' ? 'dry' : b === 'jungle' ? 'tropic' : 'mild');
const TEMP: Record<Climate, Record<Season, number>> = {
  cold: { spring: 0, summer: 5, autumn: -3, winter: -9 },
  mild: { spring: 0, summer: 4, autumn: -4, winter: -14 },
  dry: { spring: 0, summer: 3, autumn: -2, winter: -6 },
  tropic: { spring: 0, summer: 1, autumn: 0, winter: -2 },
};
/** Degrees added to the biome's base temperature. */
export const seasonTemp = (s: Season, b: Biome) => TEMP[climateOf(b)][s];

/** Winter snow reaches the mild lands (valleys, fir forest, dragon mountains); desert and jungle stay free of it. */
export const snowOnGround = (s: Season, b: Biome) => s === 'winter' && climateOf(b) === 'mild';
/** Lands that count as snowy for clothing and behaviour. */
export const isSnowy = (s: Season, b: Biome) => climateOf(b) === 'cold' || snowOnGround(s, b);

/** Camera tint for the season; null where the land looks the same all year. */
export function seasonTint(s: Season, b: Biome): { color: number; alpha: number } | null {
  if (snowOnGround(s, b)) return { color: 0xe6efff, alpha: 0.3 };
  if (s === 'autumn' && climateOf(b) === 'mild') return { color: 0xd98a3a, alpha: 0.08 };
  if (s === 'winter' && climateOf(b) === 'cold') return { color: 0xdfeaff, alpha: 0.08 };
  return null;
}

/** Berries per bush: bare in winter (jungle bushes bear all year), rich in summer. */
export const berryYield = (s: Season, b: Biome): number => (climateOf(b) === 'tropic' ? 1 : s === 'winter' ? 0 : s === 'summer' ? 2 : 1);
/** Yield factor for gathering and trapping in the camp. */
export const SEASON_FORAGE: Record<Season, number> = { spring: 1, summer: 1.2, autumn: 1, winter: 0.4 };

const PRICE: Record<Season, Partial<Record<WareId, number>>> = {
  spring: {},
  summer: { winterFur: 0.7, wolfPelt: 0.8, berries: 0.8 },
  autumn: { salt: 1.2, jerky: 1.15, salted: 1.15 },
  winter: { winterFur: 1.6, wolfPelt: 1.4, sabrePelt: 1.3, salt: 1.4, salted: 1.5, jerky: 1.5, smokedFish: 1.5, rice: 1.4, wood: 2, berries: 2, meat: 1.3, cooked: 1.3 },
};
/** Seasonal scarcity multiplier on a ware's local barter value. */
export const seasonPrice = (id: WareId, s: Season) => PRICE[s][id] ?? 1;
