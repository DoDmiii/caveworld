// Stable culture and settlement identities, without lore text, artwork, engine or save state.
import { CAMP_POS, VILLAGES, DRAGON_VILLAGE, OSHKORA, OSHKORA_HOME, ARUUN_VILLAGES, DRAGON_OUTPOSTS, OSHKORA_OUTPOSTS, VELKA_VILLAGES, VELKA_OUTPOSTS, AFRIKAANS_VILLAGES, type Biome } from './biomes';

export const TRIBE_IDS = ['wenja', 'nordics', 'dragon', 'oshkora', 'aruun', 'velka', 'afrikaans'] as const;
export type TribeId = (typeof TRIBE_IDS)[number];
export type ForeignTribeId = Exclude<TribeId, 'wenja'>;
export type TribeDefinition = {
  id: TribeId;
  name: string;
  loreId: TribeId;
  /** Historical geography keys, not an exclusive ownership map. */
  biomes: readonly Biome[];
  home: { readonly x: number; readonly y: number };
  villages: readonly number[];
};

/** Preserve tuple indices: saved folk, raids and households depend on this exact order. */
export const FOLK_HOMES = [...VILLAGES, DRAGON_VILLAGE, OSHKORA, ...ARUUN_VILLAGES, ...DRAGON_OUTPOSTS, ...OSHKORA_OUTPOSTS, ...AFRIKAANS_VILLAGES, ...VELKA_VILLAGES, ...VELKA_OUTPOSTS] as const;
export const VILLAGE_TRIBES: readonly ForeignTribeId[] = [
  ...VILLAGES.map(() => 'nordics' as const), 'dragon', 'oshkora',
  ...ARUUN_VILLAGES.map(() => 'aruun' as const),
  ...DRAGON_OUTPOSTS.map(() => 'dragon' as const),
  ...OSHKORA_OUTPOSTS.map(() => 'oshkora' as const),
  ...AFRIKAANS_VILLAGES.map(() => 'afrikaans' as const),
  ...[...VELKA_VILLAGES, ...VELKA_OUTPOSTS].map(() => 'velka' as const),
];


export const TRIBES: Readonly<Record<TribeId, TribeDefinition>> = {
  wenja: { id: 'wenja', name: 'Die Wenja', loreId: 'wenja', biomes: ['wenjaWest', 'wenjaEast'], home: CAMP_POS, villages: [] },
  nordics: { id: 'nordics', name: 'Die Nordics', loreId: 'nordics', biomes: ['nordics'], home: VILLAGES[0], villages: VILLAGES.map((_, i) => i) },
  dragon: { id: 'dragon', name: 'Die Drachenmenschen', loreId: 'dragon', biomes: ['dragon'], home: DRAGON_VILLAGE, villages: [VILLAGES.length, ...DRAGON_OUTPOSTS.map((_, i) => VILLAGES.length + 2 + ARUUN_VILLAGES.length + i)] },
  oshkora: { id: 'oshkora', name: 'Die Oshkora', loreId: 'oshkora', biomes: ['dry'], home: OSHKORA, villages: [OSHKORA_HOME, ...OSHKORA_OUTPOSTS.map((_, i) => VILLAGES.length + 2 + ARUUN_VILLAGES.length + DRAGON_OUTPOSTS.length + i)] },
  aruun: { id: 'aruun', name: 'Die Aruun', loreId: 'aruun', biomes: ['wenjaEast'], home: ARUUN_VILLAGES[0], villages: ARUUN_VILLAGES.map((_, i) => OSHKORA_HOME + 1 + i) },
  afrikaans: { id: 'afrikaans', name: 'Die Afrikaans', loreId: 'afrikaans', biomes: ['jungle'], home: AFRIKAANS_VILLAGES[0], villages: AFRIKAANS_VILLAGES.map((_, i) => 14 + i) },
  velka: { id: 'velka', name: 'Die Velka', loreId: 'velka', biomes: ['velka'], home: VELKA_VILLAGES[0], villages: [...VELKA_VILLAGES, ...VELKA_OUTPOSTS].map((_, i) => 18 + i) },
};

/** Strict lookup for new callers; an unknown village is not a new culture. */
export const villageTribe = (village: number): ForeignTribeId | undefined => VILLAGE_TRIBES[village];

/** Compatibility with the original lore helper, including its out-of-range fallback. */
export const tribeOfVillage = (village: number): ForeignTribeId =>
  villageTribe(village) ?? (village > OSHKORA_HOME + ARUUN_VILLAGES.length ? 'dragon' : village > OSHKORA_HOME ? 'aruun' : village === OSHKORA_HOME ? 'oshkora' : village === VILLAGES.length ? 'dragon' : 'nordics');