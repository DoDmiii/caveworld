// Engine-free parser for the cheat console, so commands can grow without touching the HUD or the engine.
import { WEATHER, type Weather } from './weather';
import { SEASON, type Season } from './seasons';
import { CAMP_POS } from './biomes';
import { FOLK_HOMES, TRIBES, TRIBE_IDS, type TribeId } from './tribe-registry';
import { WARES, WARE_IDS, type WareId } from './trade';
import { RECIPES, type ItemId } from './progress';
import { STORABLES, type ChestGoods } from './storage';
import type { RelationshipState } from './relationships';
import type { ReputationAxis } from './reputation';
import { FRONTS, FRONT_IDS, findFront, type FrontId } from './border-wars';

export type Cheat =
  | { kind: 'fly'; on: boolean }
  | { kind: 'raid' }
  | { kind: 'feud'; front: FrontId | null }
  | { kind: 'tp'; x: number; y: number; place?: string }
  | { kind: 'weather'; weather: Weather | null }
  | { kind: 'time'; minutes: number }
  | { kind: 'season'; season: Season | null }
  | { kind: 'day'; days: number }
  | { kind: 'map'; all: boolean }
  | { kind: 'heal' }
  | { kind: 'fed' }
  | { kind: 'god'; on: boolean }
  | { kind: 'give'; ware: WareId; n: number }
  | { kind: 'item'; item: ItemId }
  | { kind: 'chest' }
  | { kind: 'rep'; tribe: TribeId | null; axes: Partial<Record<ReputationAxis, number>> }
  | { kind: 'peace' }
  | { kind: 'help' };

export const CHEAT_HELP = '„hilfe“ zeigt alle Befehle';
/** Shown by the `hilfe` cheat: syntax and what it does. */
export const CHEAT_LIST: readonly (readonly [string, string])[] = [
  ['fly / walk', 'Fliegen an / aus'],
  ['tp velgrad · tp lager · tp x y', 'Zu einem Ort oder Punkt springen'],
  ['karte / karte reset', 'Ganze Karte aufdecken / wieder verhüllen'],
  ['heal', 'Volle Lebenspunkte, Blutung gestillt'],
  ['satt', 'Hunger, Durst und Wärme auffüllen'],
  ['god / god aus', 'Unverwundbar an / aus'],
  ['gib holz 20 · gib salz 5', 'Waren ins Inventar legen'],
  ['gib speer · gib wolfspelz', 'Werkzeug, Waffe oder Rüstung erhalten'],
  ['kiste voll', 'Vorratskiste im Lager auffüllen'],
  ['ruf velka 80', 'Ehre und Wohlwollen bei einem Volk setzen'],
  ['ruf velka furcht 60', 'Einzelne Achse: ehre, furcht, wohlwollen, blutschuld'],
  ['pardon / blutschuld 0 velka', 'Blutschuld löschen oder setzen'],
  ['frieden', 'Alarme beenden, Wachen beruhigen, Blutschuld tilgen'],
  ['wetter regen|auto', 'Wetter erzwingen'],
  ['zeit 18:30 / zeit nacht', 'Uhrzeit vorstellen'],
  ['jahreszeit winter|auto', 'Jahreszeit erzwingen'],
  ['tag +3', 'Tage vorspulen'],
  ['raid', 'Rachetrupp losschicken'],
  ['fehde / fehde wald / fehde yamar', 'Grenzkampf zweier Völker sofort starten'],
  ['tp grenzstein · tp schädelpfad', 'Zu einem umkämpften Grenzpunkt springen'],
];

/** Lowercase, umlauts folded, punctuation dropped, so "Kuba-Lichtung", "kuba lichtung" and "Wüste" all match. */
const norm = (s: string) => s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
/** Exact name first, then a name that starts with the query, then one that contains it. */
function lookup<T>(query: string, entries: readonly (readonly [string, T])[]): T | undefined {
  if (!query) return undefined;
  return (entries.find(([k]) => k === query) ?? entries.find(([k]) => k.startsWith(query)) ?? entries.find(([k]) => k.includes(query)))?.[1];
}

/** Named teleports land a few steps south of a settlement's centre, clear of its fire. */
export const PLACE_DY = 40;
export const FRONT_DY = 110;
const CAMP_WORDS = ['lager', 'camp', 'heim', 'heimat', 'start', 'hohle'];
export function findPlace(name: string): { name: string; x: number; y: number } | undefined {
  const q = norm(name);
  if (CAMP_WORDS.includes(q)) return { name: 'Lager', x: CAMP_POS.x, y: CAMP_POS.y - 30 };
  const home = lookup(q, FOLK_HOMES.map(h => [norm(h.name), h] as const));
  if (home) return { name: home.name, x: home.x, y: home.y + PLACE_DY };
  // Contested border points: land a little to the south, out of the squads' way.
  const front = lookup(q, FRONT_IDS.map(id => [norm(FRONTS[id].name), FRONTS[id]] as const));
  return front && { name: front.name, x: front.x, y: front.y + FRONT_DY };
}

const TRIBE_WORDS: Record<string, TribeId> = {
  nord: 'nordics', nordmenschen: 'nordics', drachen: 'dragon', drachenmenschen: 'dragon', wuste: 'oshkora', wustenmenschen: 'oshkora',
  knochenvolk: 'aruun', slawen: 'velka', dschungel: 'afrikaans',
};
/** `null` means every people; `undefined` means the word names none. */
export function findTribe(name: string): TribeId | null | undefined {
  const q = norm(name);
  if (q === 'alle' || q === 'all') return null;
  const id = TRIBE_WORDS[q] ?? TRIBE_IDS.find(t => t === q || norm(TRIBES[t].name) === q || norm(TRIBES[t].name) === 'die' + q);
  return id && id !== 'wenja' ? id : undefined;
}
const AXIS_WORDS: Record<string, ReputationAxis> = {
  ehre: 'honor', honor: 'honor', furcht: 'terror', terror: 'terror', schrecken: 'terror', angst: 'terror',
  wohlwollen: 'goodwill', gunst: 'goodwill', handel: 'goodwill', goodwill: 'goodwill', blutschuld: 'blood', blut: 'blood', blood: 'blood',
};
const AXIS_NAME: Record<ReputationAxis, string> = { honor: 'Ehre', terror: 'Furcht', goodwill: 'Wohlwollen', blood: 'Blutschuld' };

const WARE_KEYS = WARE_IDS.flatMap(id => [[norm(id), id], [norm(WARES[id].name), id], [norm(WARES[id].short), id]] as const);
const ITEM_KEYS: readonly (readonly [string, ItemId])[] = [
  ['axe', 'axe'], ['axt', 'axe'], ['steinaxt', 'axe'],
  ...RECIPES.flatMap(r => [[norm(r.id), r.id], [norm(r.name), r.id]] as const),
];
const exact = <T,>(q: string, entries: readonly (readonly [string, T])[]) => entries.find(([k]) => k === q)?.[1];
/** A ware or a crafted item by its German name or ID; exact names win over partial ones. */
export function findGift(name: string): { ware: WareId } | { item: ItemId } | undefined {
  const q = norm(name);
  const ware = exact(q, WARE_KEYS); if (ware) return { ware };
  const item = exact(q, ITEM_KEYS); if (item) return { item };
  const w = lookup(q, WARE_KEYS); if (w) return { ware: w };
  const i = lookup(q, ITEM_KEYS); return i ? { item: i } : undefined;
}
export const MAX_GIFT = 999;

/** `kiste voll` tops every stored kind up to this amount, never down. */
export const CHEST_FILL = 40;
export const fillChest = (chest: ChestGoods): ChestGoods => {
  const next = { ...chest };
  for (const k of STORABLES) next[k] = Math.max(next[k], CHEST_FILL);
  return next;
};

/** `frieden`: every alarm ends and nobody holds a grudge; friendships stay as they are. */
export function pacify(rel: RelationshipState): RelationshipState {
  const up = (r: Record<string, number>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.max(0, v)]));
  return { village: up(rel.village), personal: up(rel.personal), alarmUntil: {} };
}

const WEATHER_WORDS: Record<string, Weather> = {
  klar: 'clear', clear: 'clear', sonne: 'clear', regen: 'rain', rain: 'rain', gewitter: 'thunder', thunder: 'thunder',
  schnee: 'snow', snow: 'snow', blizzard: 'blizzard', schneesturm: 'blizzard', hitze: 'heat', gluthitze: 'heat', heat: 'heat',
  staubsturm: 'sandstorm', sandsturm: 'sandstorm', sandstorm: 'sandstorm',
};
const SEASON_WORDS: Record<string, Season> = {
  'frühling': 'spring', fruehling: 'spring', spring: 'spring', sommer: 'summer', summer: 'summer',
  herbst: 'autumn', autumn: 'autumn', winter: 'winter',
};
const TIME_WORDS: Record<string, number> = {
  morgen: 7 * 60, sonnenaufgang: 6 * 60, mittag: 12 * 60, tag: 12 * 60, abend: 19 * 60, 'dämmerung': 20 * 60, nacht: 23 * 60, mitternacht: 0,
};

export function parseCheat(raw: string): Cheat | null {
  const words = raw.trim().toLowerCase().split(/\s+/);
  const [cmd = '', a = '', b = '', c = ''] = words;
  if (cmd === 'fly') return { kind: 'fly', on: true };
  if (cmd === 'walk') return { kind: 'fly', on: false };
  if (cmd === 'raid') return { kind: 'raid' };
  if (cmd === 'fehde' || cmd === 'grenzkrieg' || cmd === 'feud') { const front = a ? findFront(norm(a)) : null; return front === undefined ? null : { kind: 'feud', front }; }
  if (cmd === 'tp' && /^-?\d+$/.test(a) && /^-?\d+$/.test(b)) return { kind: 'tp', x: Number(a), y: Number(b) };
  if (cmd === 'tp' && a) { const place = findPlace(words.slice(1).join(' ')); return place ? { kind: 'tp', x: place.x, y: place.y, place: place.name } : null; }
  if (cmd === 'karte' || cmd === 'map') return a === '' ? { kind: 'map', all: true } : ['reset', 'neu', 'zu', 'aus'].includes(a) ? { kind: 'map', all: false } : null;
  if (cmd === 'heal' || cmd === 'heilen' || cmd === 'leben') return { kind: 'heal' };
  if (cmd === 'satt') return { kind: 'fed' };
  if (cmd === 'god' || cmd === 'gott' || cmd === 'unsterblich') return a === '' || a === 'an' || a === 'on' ? { kind: 'god', on: true } : a === 'aus' || a === 'off' ? { kind: 'god', on: false } : null;
  if (cmd === 'sterblich') return { kind: 'god', on: false };
  if (cmd === 'kiste' || cmd === 'chest') return a === 'voll' || a === 'full' ? { kind: 'chest' } : null;
  if (cmd === 'frieden' || cmd === 'peace') return { kind: 'peace' };
  if (cmd === 'hilfe' || cmd === 'help' || cmd === '?') return { kind: 'help' };
  if (cmd === 'give' || cmd === 'gib') {
    const last = words[words.length - 1] ?? '', counted = words.length > 2 && /^\d{1,3}$/.test(last);
    const gift = findGift(words.slice(1, counted ? -1 : undefined).join(' '));
    if (!gift) return null;
    if ('item' in gift) return { kind: 'item', item: gift.item };
    const n = counted ? Number(last) : 1;
    return n >= 1 && n <= MAX_GIFT ? { kind: 'give', ware: gift.ware, n } : null;
  }
  if (cmd === 'ruf' || cmd === 'rep') {
    const tribe = findTribe(a), axis = c ? AXIS_WORDS[norm(b)] : undefined, value = c || b;
    if (tribe === undefined || (c && !axis) || !/^-?\d{1,3}$/.test(value)) return null;
    const v = Math.max(-100, Math.min(100, Number(value)));
    return { kind: 'rep', tribe, axes: axis ? { [axis]: axis === 'honor' ? v : Math.max(0, v) } : { honor: v, goodwill: Math.max(0, v) } };
  }
  if (cmd === 'pardon') return { kind: 'rep', tribe: null, axes: { blood: 0 } };
  if (cmd === 'blutschuld') {
    const tribe = b ? findTribe(b) : null;
    if (tribe === undefined || !/^\d{1,3}$/.test(a)) return null;
    return { kind: 'rep', tribe, axes: { blood: Math.min(100, Number(a)) } };
  }
  if (cmd === 'wetter' || cmd === 'weather') {
    if (a === 'auto') return { kind: 'weather', weather: null };
    const w = WEATHER_WORDS[a];
    return w ? { kind: 'weather', weather: w } : null;
  }
  if (cmd === 'jahreszeit' || cmd === 'season') {
    if (a === 'auto') return { kind: 'season', season: null };
    const s = SEASON_WORDS[a];
    return s ? { kind: 'season', season: s } : null;
  }
  if (cmd === 'zeit' || cmd === 'time') {
    const word = TIME_WORDS[a];
    if (word !== undefined) return { kind: 'time', minutes: word };
    const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(a);
    if (!m) return null;
    const h = Number(m[1]), min = Number(m[2] ?? 0);
    return h < 24 && min < 60 ? { kind: 'time', minutes: h * 60 + min } : null;
  }
  if (cmd === 'tag' || cmd === 'day') {
    const m = /^\+?(\d{1,3})$/.exec(a);
    return m && Number(m[1]) > 0 ? { kind: 'day', days: Number(m[1]) } : null;
  }
  return null;
}

/** Minutes to add so the clock next shows `minutes` o'clock; the clock never runs backwards. */
export const minutesUntil = (minutesOfDay: number, target: number) => (((target - minutesOfDay) % 1440) + 1440) % 1440;

export function cheatMessage(c: Cheat): string {
  switch (c.kind) {
    case 'fly': return c.on ? 'Fliegen an' : 'Normal laufen';
    case 'raid': return 'Rachetrupp losgeschickt';
    case 'feud': return c.front ? `Fehde am ${FRONTS[c.front].name}` : 'Fehde an der nächsten Grenze';
    case 'tp': return `Teleport nach ${c.place ?? `${c.x} ${c.y}`}`;
    case 'weather': return c.weather ? `Wetter: ${WEATHER[c.weather].name}` : 'Wetter wieder natürlich';
    case 'time': return `Uhrzeit: ${String(Math.floor(c.minutes / 60)).padStart(2, '0')}:${String(c.minutes % 60).padStart(2, '0')}`;
    case 'season': return c.season ? `Jahreszeit: ${SEASON[c.season].name}` : 'Jahreszeit wieder nach Kalender';
    case 'day': return `${c.days} ${c.days === 1 ? 'Tag' : 'Tage'} vorgespult`;
    case 'map': return c.all ? 'Ganze Karte aufgedeckt' : 'Karte wieder verhüllt';
    case 'heal': return 'Geheilt';
    case 'fed': return 'Satt, getränkt und gewärmt';
    case 'god': return c.on ? 'Unverwundbar' : 'Wieder verwundbar';
    case 'give': return `+${c.n} ${WARES[c.ware].short}`;
    case 'item': return `${c.item === 'axe' ? 'Steinaxt' : RECIPES.find(r => r.id === c.item)?.name ?? c.item} erhalten`;
    case 'chest': return 'Vorratskiste gefüllt';
    case 'rep': return `${c.tribe ? TRIBES[c.tribe].name : 'Alle Völker'}: ${(Object.keys(c.axes) as ReputationAxis[]).map(k => `${AXIS_NAME[k]} ${c.axes[k]}`).join(' · ')}`;
    case 'peace': return 'Frieden: Alarme beendet, Blutschuld getilgt';
    case 'help': return '';
  }
}
