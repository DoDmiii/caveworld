// Engine-free: which people's land the player stands on, and when the arrival banner may appear.
import { BIOME_NAME, CAMP_POS, type Biome } from './biomes';
import { FOLK_HOMES, VILLAGE_TRIBES, type TribeId } from './tribe-registry';

export const BIOME_TRIBE: Record<Biome, TribeId> = {
  nordics: 'nordics',
  dragon: 'dragon',
  wenjaWest: 'wenja',
  wenjaEast: 'aruun',
  dry: 'oshkora',
  jungle: 'afrikaans',
  velka: 'velka',
};

/** Where each people's crest is carved into the world map: open ground inside their own land, clear of village names. */
export const TRIBE_SEAT: Record<TribeId, { x: number; y: number }> = {
  wenja: { x: CAMP_POS.x - 180, y: CAMP_POS.y + 820 },
  nordics: { x: 300, y: -1150 },
  dragon: { x: 2450, y: -1150 },
  aruun: { x: 2500, y: 780 },
  oshkora: { x: 60, y: 3380 },
  afrikaans: { x: 1900, y: 2680 },
  velka: { x: -1400, y: -480 },
};

/** Area label the world reports for the player's own cave camp. */
export const CAMP_AREA = 'Höhlenlager';

export type Territory = { tribe: TribeId; place: string; village: boolean };

/** A named settlement belongs to its people; open land belongs to the people of its biome. */
export function territoryAt(biome: Biome, area: string): Territory {
  if (area === CAMP_AREA) return { tribe: 'wenja', place: area, village: true };
  const slot = FOLK_HOMES.findIndex(h => h.name === area);
  const owner = slot >= 0 ? VILLAGE_TRIBES[slot] : undefined;
  if (owner) return { tribe: owner, place: area, village: true };
  return { tribe: BIOME_TRIBE[biome], place: BIOME_NAME[biome], village: false };
}

/** A border must be crossed for this long before it counts, so wavy borders do not flicker. */
export const BANNER_SETTLE_MS = 1200;
/** Each land or village stays silent for a full game day's duration (12 real minutes). */
export const BANNER_COOLDOWN_MS = 720_000;
/** How long one banner stays on screen. */
export const BANNER_SHOW_MS = 4600;

export type BannerState = { key: string; pending: string; since: number; shown: Readonly<Record<string, number>> };
export const newBannerState = (): BannerState => ({ key: '', pending: '', since: 0, shown: {} });

const keyOf = (t: Territory) => `${t.tribe}|${t.village ? t.place : ''}`;

/** Announce a new people's land or an entered village; leaving a village inside the same land stays silent. */
export function stepBanner(state: BannerState, here: Territory, now: number): { state: BannerState; show: Territory | null } {
  const key = keyOf(here);
  if (key === state.key) return { state: state.pending === key ? state : { ...state, pending: key, since: now }, show: null };
  if (state.pending !== key) return { state: { ...state, pending: key, since: now }, show: null };
  if (now - state.since < BANNER_SETTLE_MS) return { state, show: null };
  const previousTribe = state.key.split('|')[0];
  const last = state.shown[key];
  const news = here.tribe !== previousTribe || here.village;
  const show = news && (last === undefined || now - last >= BANNER_COOLDOWN_MS);
  return { state: { ...state, key, shown: show ? { ...state.shown, [key]: now } : state.shown }, show: show ? here : null };
}
