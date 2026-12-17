// Engine-free regional goods, barter valuation and finite village stock.
import type { TribeId } from './tribe-registry';
import { YMRA_TRADE_BONUS } from './bonuses';
import { seasonPrice, type Season } from './seasons';

export const WARE_IDS = [
  'berries', 'meat', 'cooked', 'jerky', 'salted', 'smokedFish', 'carrion',
  'wood', 'stone', 'flint', 'fiber', 'wolfPelt', 'sabrePelt', 'skull',
  'obsidian', 'pigment', 'salt', 'rice', 'jade', 'slate', 'boneCharm',
  'poison', 'resin', 'winterFur', 'amber',
] as const;
export type WareId = (typeof WARE_IDS)[number];
export type Goods = Partial<Record<WareId, number>>;
export type TradeStock = { day: number; goods: Goods };
export type TradeBook = Record<string, TradeStock>;
export type TradeView = { target: string; name: string; village: string; tribe: TribeId; bag: Goods; stock: Goods; ymra: boolean; season?: Season; priceFactor?: number; reputationTitle?: string };
export type TradeOffer = { target: string; give: Goods; take: Goods };

export type WareDefinition = {
  name: string;
  short: string;
  description: string;
  value: number;
  kind: 'food' | 'resource' | 'craft' | 'luxury' | 'spoiled';
};
export const WARES: Record<WareId, WareDefinition> = {
  berries: { name: 'Beeren', short: 'Beeren', description: 'Frische Waldbeeren.', value: 1, kind: 'food' },
  meat: { name: 'Rohes Fleisch', short: 'Fleisch', description: 'Verdirbt nach zwei Spieltagen.', value: 2, kind: 'food' },
  cooked: { name: 'Gebratenes Fleisch', short: 'Gebratenes', description: 'Eine warme, sättigende Mahlzeit.', value: 3, kind: 'food' },
  jerky: { name: 'Dörrfleisch', short: 'Dörrfleisch', description: 'Luftgetrockneter, haltbarer Proviant.', value: 5, kind: 'food' },
  salted: { name: 'Gepökeltes Fleisch', short: 'Pökelfleisch', description: 'Mit Salz haltbar gemacht; verdirbt nicht.', value: 7, kind: 'food' },
  smokedFish: { name: 'Geräucherter Flussfisch', short: 'Räucherfisch', description: 'Haltbarer Proviant aus dem Aruun-Wald.', value: 5, kind: 'food' },
  carrion: { name: 'Verdorbenes Fleisch', short: 'Aas', description: 'Ungenießbar. Allenfalls noch als Köder brauchbar.', value: 0, kind: 'spoiled' },
  wood: { name: 'Holz', short: 'Holz', description: 'Bau- und Brennholz.', value: 1, kind: 'resource' },
  stone: { name: 'Stein', short: 'Stein', description: 'Rohe Steine für Werkzeug und Bau.', value: 1, kind: 'resource' },
  flint: { name: 'Feuerstein', short: 'Feuerstein', description: 'Scharfkantiger Stein für Klingen.', value: 2, kind: 'resource' },
  fiber: { name: 'Pflanzenfasern', short: 'Fasern', description: 'Für Schnüre, Matten und einfache Bauten.', value: 1, kind: 'resource' },
  wolfPelt: { name: 'Wolfsfell', short: 'Wolfsfell', description: 'Warmes Fell der nördlichen Wälder.', value: 6, kind: 'craft' },
  sabrePelt: { name: 'Säbelzahnfell', short: 'Säbelzahnfell', description: 'Ein seltener, schwerer Jagdpelz.', value: 12, kind: 'luxury' },
  skull: { name: 'Schädel', short: 'Schädel', description: 'Eine düstere Trophäe.', value: 3, kind: 'luxury' },
  obsidian: { name: 'Obsidian', short: 'Obsidian', description: 'Vulkanisches Glas für besonders scharfe Klingen.', value: 8, kind: 'craft' },
  pigment: { name: 'Roter Ocker', short: 'Ocker', description: 'Rotes Ritualpigment aus der Ockergrube.', value: 5, kind: 'craft' },
  salt: { name: 'Salzbeutel', short: 'Salz', description: 'Zum Pökeln von Fleisch und als begehrte Tauschware.', value: 4, kind: 'craft' },
  rice: { name: 'Sack Trockenreis', short: 'Reis', description: 'Haltbare Nahrung von den Reisterrassen.', value: 3, kind: 'food' },
  jade: { name: 'Jadeschmuck', short: 'Jade', description: 'Fein geschliffener Schmuck der Drachenmenschen.', value: 10, kind: 'luxury' },
  slate: { name: 'Schieferklinge', short: 'Schiefer', description: 'Eine leichte, sorgfältig geschliffene Klinge.', value: 4, kind: 'craft' },
  boneCharm: { name: 'Knochen-Talisman', short: 'Talisman', description: 'Aruun-Knochenarbeit zum Schutz vor Geistern.', value: 7, kind: 'luxury' },
  poison: { name: 'Dschungelgift', short: 'Gift', description: 'Ein sorgfältig verschlossenes Fläschchen Pflanzengift.', value: 9, kind: 'craft' },
  resin: { name: 'Dschungelharz', short: 'Harz', description: 'Klebendes Harz und reißfeste Dschungelfasern.', value: 4, kind: 'craft' },
  winterFur: { name: 'Schwerer Winterpelz', short: 'Winterpelz', description: 'Dichtes Nordfell gegen bittere Kälte.', value: 9, kind: 'craft' },
  amber: { name: 'Bernstein', short: 'Bernstein', description: 'Goldenes, von der Küste angespültes Harz.', value: 8, kind: 'luxury' },
};

export const MERCHANT_WARES = WARE_IDS.filter(id => id !== 'carrion');
export const countOf = (goods: Goods | undefined, id: WareId) => Math.max(0, Math.floor(goods?.[id] ?? 0));
export const addGoods = (goods: Goods, id: WareId, amount: number): Goods => {
  if (goods[id] === undefined && amount === 0) return goods;
  return { ...goods, [id]: Math.max(0, countOf(goods, id) + amount) };
};

const REGION_PRICE: Record<TribeId, Partial<Record<WareId, number>>> = {
  wenja: { salt: 1.5, winterFur: 1.2, rice: 1.25, obsidian: 0.8 },
  nordics: { salt: 3, rice: 1.7, winterFur: 0.7, amber: 0.75, wolfPelt: 0.75, meat: 1.35, poison: 1.5 },
  dragon: { salt: 1.6, rice: 0.6, jade: 0.7, slate: 0.7, winterFur: 1.25, resin: 1.4, obsidian: 1.25 },
  oshkora: { salt: 0.65, pigment: 0.65, winterFur: 0.35, wolfPelt: 0.45, sabrePelt: 0.6, smokedFish: 1.65, rice: 1.35, resin: 1.2 },
  aruun: { salt: 1.7, smokedFish: 0.6, boneCharm: 0.7, pigment: 1.4, rice: 1.35, amber: 1.3 },
  velka: { salt: 2.5, winterFur: 0.55, amber: 0.7, rice: 1.8, smokedFish: 1.4 },
  afrikaans: { salt: 1.5, poison: 0.65, resin: 0.6, boneCharm: 1.35, winterFur: 0.5, obsidian: 1.4, rice: 1.25 },
};

/** Value in local barter units; no currency is created or stored. */
export function wareValue(id: WareId, tribe: TribeId, season: Season = 'spring'): number {
  return WARES[id].value * (REGION_PRICE[tribe][id] ?? 1) * seasonPrice(id, season);
}
export function goodsValue(goods: Goods, tribe: TribeId, season: Season = 'spring'): number {
  return WARE_IDS.reduce((sum, id) => sum + countOf(goods, id) * wareValue(id, tribe, season), 0);
}

export type TradeQuote = { offered: number; requested: number; accepted: boolean; ratio: number };
export function quoteTrade(give: Goods, take: Goods, tribe: TribeId, ymra = false, season: Season = 'spring', priceFactor = 1): TradeQuote {
  const requested = goodsValue(take, tribe, season) * priceFactor;
  const offered = goodsValue(give, tribe, season) * (ymra ? 1 + YMRA_TRADE_BONUS : 1);
  return { offered, requested, accepted: requested > 0 && offered + 1e-9 >= requested, ratio: requested > 0 ? offered / requested : 0 };
}

export function tradeError(bag: Goods, stock: Goods, give: Goods, take: Goods, tribe: TribeId, ymra = false, season: Season = 'spring', priceFactor = 1): string | null {
  for (const id of WARE_IDS) {
    if (!Number.isInteger(give[id] ?? 0) || !Number.isInteger(take[id] ?? 0) || (give[id] ?? 0) < 0 || (take[id] ?? 0) < 0) return 'Ungültige Waremenge.';
    if (countOf(give, id) > countOf(bag, id)) return `Dir fehlt: ${WARES[id].name}.`;
    if (countOf(take, id) > countOf(stock, id)) return `Nur noch ${countOf(stock, id)} × ${WARES[id].name} vorrätig.`;
  }
  if (WARE_IDS.every(id => countOf(take, id) === 0)) return 'Wähle zuerst eine Ware des Dorfes.';
  return quoteTrade(give, take, tribe, ymra, season, priceFactor).accepted ? null : 'Das Angebot ist noch nicht ausgewogen.';
}

/** Applies an already validated exchange atomically to copies of bag and stock. */
export function applyTrade(bag: Goods, stock: Goods, give: Goods, take: Goods): { bag: Goods; stock: Goods } {
  let nextBag = { ...bag }, nextStock = { ...stock };
  for (const id of WARE_IDS) {
    nextBag = addGoods(addGoods(nextBag, id, -countOf(give, id)), id, countOf(take, id));
    nextStock = addGoods(nextStock, id, -countOf(take, id));
  }
  return { bag: nextBag, stock: nextStock };
}

export function villageStock(tribe: TribeId, village: string): Goods {
  const common: Goods = { berries: 4, cooked: 2, fiber: 6, flint: 3, wood: 4 };
  if (tribe === 'oshkora') return { ...common, salt: village === 'Salzlagune' ? 10 : 3, pigment: village === 'Ockergrube' ? 8 : 2, meat: 3 };
  if (tribe === 'dragon') return { ...common, rice: 8, jade: 2, slate: 5, fiber: 8 };
  if (tribe === 'aruun') return { ...common, smokedFish: 8, boneCharm: 3, meat: 2 };
  if (tribe === 'afrikaans') return { ...common, poison: 4, resin: 8, meat: 3 };
  if (tribe === 'nordics') return { ...common, winterFur: 4, amber: 3, wolfPelt: 4, meat: 3 };
  if (tribe === 'velka') return { ...common, winterFur: 6, amber: 4, meat: 4 };
  return { ...common, obsidian: 2, flint: 6, meat: 2 };
}

/** Restores only the daily baseline; it never accumulates unlimited stock. */
export function stockForDay(book: TradeBook, key: string, tribe: TribeId, village: string, day: number): { book: TradeBook; stock: TradeStock } {
  const old = book[key];
  if (old?.day === day) return { book, stock: old };
  const stock = { day, goods: villageStock(tribe, village) };
  return { book: { ...book, [key]: stock }, stock };
}
