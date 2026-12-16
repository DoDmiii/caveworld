// Engine-free weather: derived deterministically from the game clock, so reloads keep the same weather without extra save data.
import type { Biome } from './biomes';
import { seasonAt, type Season } from './seasons';

export type Weather = 'clear' | 'rain' | 'thunder' | 'snow' | 'blizzard' | 'heat' | 'sandstorm';
export type Region = 'north' | 'temperate' | 'dry' | 'tropic';
/** Game minutes per weather spell (8 in-game hours). */
export const WEATHER_SPAN = 480;

export const WEATHER: Record<Weather, { name: string; icon: string; temp: number; coldLoss: number; speed: number; warn: string }> = {
  clear: { name: 'Klar', icon: '☀', temp: 0, coldLoss: 1, speed: 1, warn: '' },
  rain: { name: 'Regen', icon: '🌧', temp: -4, coldLoss: 1.4, speed: 1, warn: 'Durchnässt – such Schutz!' },
  thunder: { name: 'Gewitter', icon: '⛈', temp: -6, coldLoss: 1.6, speed: 1, warn: 'Gewitter – such Schutz!' },
  snow: { name: 'Schnee', icon: '❄', temp: -5, coldLoss: 1.3, speed: 0.92, warn: '' },
  blizzard: { name: 'Blizzard', icon: '💨', temp: -14, coldLoss: 2, speed: 0.75, warn: 'Blizzard – Windschutz nötig!' },
  heat: { name: 'Gluthitze', icon: '🔥', temp: 6, coldLoss: 1, speed: 1, warn: 'Gluthitze – such Schatten und Wasser!' },
  sandstorm: { name: 'Staubsturm', icon: '🌪', temp: 0, coldLoss: 1, speed: 0.8, warn: 'Staubsturm – kaum Sicht!' },
};

type Table = [Weather, number][];
const BASE: Record<Region, Table> = {
  temperate: [['clear', 55], ['rain', 30], ['thunder', 15]],
  north: [['clear', 40], ['snow', 40], ['blizzard', 20]],
  dry: [['clear', 50], ['heat', 35], ['sandstorm', 15]],
  tropic: [['clear', 55], ['rain', 30], ['thunder', 15]],
};
/** Seasonal shifts; spring keeps the base table, the jungle has the same weather all year. */
const SEASONAL: Partial<Record<Region, Partial<Record<Season, Table>>>> = {
  temperate: {
    summer: [['clear', 60], ['rain', 20], ['thunder', 20]],
    autumn: [['clear', 40], ['rain', 40], ['thunder', 20]],
    winter: [['clear', 45], ['snow', 40], ['blizzard', 15]],
  },
  north: {
    summer: [['clear', 60], ['snow', 30], ['blizzard', 10]],
    autumn: [['clear', 35], ['snow', 40], ['blizzard', 25]],
    winter: [['clear', 25], ['snow', 40], ['blizzard', 35]],
  },
  dry: {
    summer: [['clear', 35], ['heat', 50], ['sandstorm', 15]],
    autumn: [['clear', 60], ['heat', 20], ['sandstorm', 20]],
    winter: [['clear', 80], ['sandstorm', 20]],
  },
};
export const weatherTable = (region: Region, season: Season): Table => SEASONAL[region]?.[season] ?? BASE[region];

export const regionOf = (b: Biome): Region => (b === 'nordics' || b === 'velka' ? 'north' : b === 'dry' ? 'dry' : b === 'jungle' ? 'tropic' : 'temperate');

/** Cheat-only override (never saved): forces one weather everywhere outdoors. */
let override: Weather | null = null;
export const setWeatherOverride = (w: Weather | null) => { override = w; };

function hash(n: number, salt: number) {
  let h = (n * 374761393 + salt * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function weatherAt(region: Region, clock: number): Weather {
  if (override) return override;
  const span = Math.floor(Math.max(0, clock) / WEATHER_SPAN);
  if (span === 1 && region === 'temperate') return 'clear'; // first day starts calm
  let r = hash(span, region === 'north' ? 7 : region === 'dry' ? 11 : 3) * 100;
  for (const [w, p] of weatherTable(region, seasonAt(clock))) { if ((r -= p) < 0) return w; }
  return 'clear';
}

export const isWet = (w: Weather) => w === 'rain' || w === 'thunder';

/** Cold-loss multiplier for the player; shelter blocks rain wetness and most of the blizzard wind. */
export function weatherColdFactor(w: Weather, sheltered: boolean): number {
  const f = WEATHER[w].coldLoss;
  return sheltered ? 1 + (f - 1) * 0.25 : f;
}

/** Share of campfire warmth that still reaches you: rain dampens an unroofed fire. */
export const fireStrength = (w: Weather, fireRoofed: boolean) => (isWet(w) && !fireRoofed ? 0.5 : 1);
