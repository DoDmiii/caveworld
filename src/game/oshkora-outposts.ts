// Engine-free Oshkora coastal village and herder outpost; existing art, distinct adult identities.
import { OSHKORA_OUTPOSTS } from './biomes';
import type { Piece } from './camp';
export { OSHKORA_OUTPOSTS } from './biomes';
export const SALZ_HOME = 10 as const;
export const HIRTEN_HOME = 11 as const;
export const OCKER_HOME = 12 as const;
export const AKAZIEN_HOME = 13 as const;
const [SALZ, HIRTEN, OCKER, AKAZIE] = OSHKORA_OUTPOSTS;
type Outpost = (typeof OSHKORA_OUTPOSTS)[number];
export const oshkoraOutpostAt = (x: number, y: number, margin = 0) =>
  OSHKORA_OUTPOSTS.find(v => Math.hypot(x - v.x, y - v.y) < v.r + margin);
export const oshkoraOutpostName = (village: number) => OSHKORA_OUTPOSTS[village - SALZ_HOME]?.name;
type House = Piece & { id: string; village: number; name: string };
const house = (v: Outpost, village: number, i: number, dx: number, dy: number, variant: number, flip = false): House =>
  ({ id: `${v.name}:${i}`, name: v.name, village, key: `oshkora-hut-${variant}`, x: v.x + dx, y: v.y + dy, bw: 40, bh: 14, flip });
export const OSHKORA_OUTPOST_HOUSES: readonly House[] = [
  house(SALZ, SALZ_HOME, 0, -90, -60, 1), house(SALZ, SALZ_HOME, 1, 90, -60, 2, true),
  house(SALZ, SALZ_HOME, 2, -90, 55, 5), house(SALZ, SALZ_HOME, 3, 90, 55, 3, true),
  house(HIRTEN, HIRTEN_HOME, 0, 25, -60, 4),
  house(OCKER, OCKER_HOME, 0, -60, -55, 0), house(OCKER, OCKER_HOME, 1, 60, -55, 2, true),
  house(AKAZIE, AKAZIEN_HOME, 0, 0, -50, 3),
];
const fence = (v: Outpost, dx: number, dy: number, variant = 0): Piece =>
  ({ key: `oshkora-fence-${variant}`, x: v.x + dx, y: v.y + dy, bw: 60, bh: 16 });
const bush = (dx: number, dy: number, variant: number): Piece =>
  ({ key: `thornbush-${variant}`, x: HIRTEN.x + dx, y: HIRTEN.y + dy, bw: 28, bh: 22 });
/** Open shore village; small thorn pen has a broad opening on its south side. */
export const OSHKORA_OUTPOST_PROPS: readonly Piece[] = [
  fence(SALZ, -60, -108, 1), fence(SALZ, 60, -108, 2),
  fence(HIRTEN, 55, 35, 3), fence(HIRTEN, 55, 100),
  fence(OCKER, -70, 100, 1), fence(OCKER, 70, 100, 3),
  bush(12, 50, 0), bush(12, 70, 1), bush(12, 90, 2),
  bush(98, 50, 2), bush(98, 70, 0), bush(98, 90, 1),
];
export const OSHKORA_OUTPOST_FIRES = [{ x: SALZ.x, y: SALZ.y }, { x: HIRTEN.x - 25, y: HIRTEN.y - 15 }, { x: OCKER.x, y: OCKER.y + 5 }, { x: AKAZIE.x - 30, y: AKAZIE.y + 10 }] as const;
/** Shallow red ochre diggings: dry, walkable ground. */
export const OCHRE_PITS = [{ x: OCKER.x - 55, y: OCKER.y + 35, w: 40, h: 30 }, { x: OCKER.x + 15, y: OCKER.y + 40, w: 38, h: 28 }] as const;
export const HIRTEN_PEN = { x: HIRTEN.x + 26, y: HIRTEN.y + 50, w: 58, h: 40 } as const;
/** Shallow evaporation beds are dry ground, not drinkable water or sea. */
export const SALT_BEDS = [{ x: SALZ.x - 65, y: SALZ.y + 105, w: 45, h: 38 }, { x: SALZ.x + 20, y: SALZ.y + 105, w: 45, h: 38 }] as const;
const inRect = (x: number, y: number, r: { x: number; y: number; w: number; h: number }) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
export function oshkoraOutpostGround(x: number, y: number): readonly [number, number, number] | null {
  for (const r of SALT_BEDS) if (inRect(x, y, r)) {
    const rim = Math.min(x - r.x, r.x + r.w - x, y - r.y, r.y + r.h - y) < 4;
    return rim ? [128, 112, 82] : (Math.floor(x / 5) + Math.floor(y / 5)) % 4 === 0 ? [216, 220, 204] : [184, 196, 174];
  }
  if (inRect(x, y, HIRTEN_PEN)) return [132, 104, 68];
  for (const r of OCHRE_PITS) if (inRect(x, y, r)) return (Math.floor(x / 4) + Math.floor(y / 6)) % 3 === 0 ? [150, 62, 38] : [178, 84, 46];
  const v = oshkoraOutpostAt(x, y, -15);
  return v ? (Math.floor(x / 8) + Math.floor(y / 8)) % 7 === 0 ? [174, 150, 102] : [158, 132, 88] : null;
}
export type OshkoraOutpostPerson = {
  id: string; look: 'desert-m0' | 'desert-m1' | 'desert-m2' | 'desert-w0' | 'desert-w1' | 'desert-w3';
  name: string; epithet: string; role: string; village: typeof SALZ_HOME | typeof HIRTEN_HOME | typeof OCKER_HOME | typeof AKAZIEN_HOME;
  female: boolean; captive: boolean; dx: number; dy: number; partner?: string;
  skills: readonly [number, number, number, number, number]; background: string;
};
export const OSHKORA_OUTPOST_PEOPLE: readonly OshkoraOutpostPerson[] = [
  { id: 'desert-m0-s', look: 'desert-m0', name: 'Bahrum', epithet: 'Salzschild', role: 'Wächter der Küstensiedlung', village: SALZ_HOME, female: false, captive: false, dx: 0, dy: -65, partner: 'desert-w0-s', skills: [3,4,2,4,1], background: 'Hält den Weg zwischen Ockerquelle und Südküste offen. Er bewacht die Salzvorräte, während Nuzza die Körbe für den Tausch füllt.' },
  { id: 'desert-w0-s', look: 'desert-w0', name: 'Nuzza', epithet: 'Salzkorb', role: 'Salzsammlerin und Korbflechterin', village: SALZ_HOME, female: true, captive: true, dx: -45, dy: 25, partner: 'desert-m0-s', skills: [1,2,5,2,2], background: 'Liest helle Salzkrusten aus den flachen Verdunstungsbeeten. Ihre Körbe gehen mit den Händlern bis zum großen Kraal.' },
  { id: 'desert-m2-s', look: 'desert-m2', name: 'Kesh', epithet: 'Brandungsspeer', role: 'Küstenfischer und Speerträger', village: SALZ_HOME, female: false, captive: true, dx: 50, dy: 20, partner: 'desert-w1-s', skills: [4,3,2,3,1], background: 'Kennt die flachen Buchten und kommt vor den großen Wellen heim. Er trocknet seinen Fang neben Helas Matten.' },
  { id: 'desert-w1-s', look: 'desert-w1', name: 'Hela', epithet: 'Küstenbast', role: 'Mattenweberin und Vorratshüterin', village: SALZ_HOME, female: true, captive: true, dx: 50, dy: -10, partner: 'desert-m2-s', skills: [1,2,4,2,3], background: 'Webt Sonnenschutz aus Bast und hält Fisch und Salz trocken. Wenn Kesh zu lange fortbleibt, wartet sie am Ufer.' },
  { id: 'desert-m1-h', look: 'desert-m1', name: 'Omar-Ka', epithet: 'Quellenspur', role: 'Ziegenhirte und Speerträger', village: HIRTEN_HOME, female: false, captive: true, dx: 55, dy: 5, partner: 'desert-w3-h', skills: [3,3,2,4,1], background: 'Zieht zwischen Schilfloch und den trockenen Weiden. Er hält den kleinen Dornenpferch instand und teilt die Schutzhütte mit Ishka.' },
  { id: 'desert-w3-h', look: 'desert-w3', name: 'Ishka', epithet: 'Schilfschatten', role: 'Hirtin und Wasserhüterin', village: HIRTEN_HOME, female: true, captive: true, dx: -20, dy: 20, partner: 'desert-m1-h', skills: [2,2,3,4,2], background: 'Kennt die schattigen Stellen an der Oase und meldet fremde Spuren. Gemeinsam mit Omar-Ka hütet sie den Rastplatz auf dem Weg zum Kraal.' },
  { id: 'desert-m2-o', look: 'desert-m2', name: 'Tarak', epithet: 'Rotgräber', role: 'Ockergräber und Speerträger', village: OCKER_HOME, female: false, captive: false, dx: 0, dy: -20, partner: 'desert-w1-o', skills: [3,4,2,3,1], background: 'Gräbt die rote Erde, mit der die Oshkora Haut und Hüttenwände bemalen. Er schützt die Gruben vor Fremden, die das Rot ohne Gabe nehmen wollen.' },
  { id: 'desert-w1-o', look: 'desert-w1', name: 'Tilan', epithet: 'Farbenhand', role: 'Ockermahlerin und Malerin', village: OCKER_HOME, female: true, captive: true, dx: -40, dy: 15, partner: 'desert-m2-o', skills: [1,2,5,2,3], background: 'Mahlt den Ocker zu feinem Pulver und mischt ihn mit Fett. Ihre Zeichen schmücken die Hütten im großen Kraal.' },
  { id: 'desert-m0-o', look: 'desert-m0', name: 'Usur', epithet: 'Staubträger', role: 'Träger zwischen Grube und Kraal', village: OCKER_HOME, female: false, captive: true, dx: 45, dy: 10, skills: [3,3,2,4,1], background: 'Schleppt die Ockerkörbe bis zur Ockerquelle. Er ist noch allein und schläft in der zweiten Hütte.' },
  { id: 'desert-m1-a', look: 'desert-m1', name: 'Qeb', epithet: 'Dornpfad', role: 'Sammler und Fallensteller', village: AKAZIEN_HOME, female: false, captive: true, dx: 30, dy: 10, partner: 'desert-w3-a', skills: [3,3,3,4,1], background: 'Sammelt Akazienharz und stellt Schlingen für Klippschliefer. Der Rastplatz unter den Akazien ist sein Zuhause.' },
  { id: 'desert-w3-a', look: 'desert-w3', name: 'Meruk', epithet: 'Harzduft', role: 'Kräutersammlerin', village: AKAZIEN_HOME, female: true, captive: true, dx: -20, dy: 20, partner: 'desert-m1-a', skills: [1,2,4,3,3], background: 'Kennt die Rinden und Schoten der Trockenbäume. Händler aus dem Kraal holen bei ihr Harz gegen Wunden.' },
];
export const OSHKORA_OUTPOST_COUPLES: Record<string, string> = Object.fromEntries(OSHKORA_OUTPOST_PEOPLE.flatMap(p => p.female && p.partner ? [[p.id, p.partner]] : []));
export const OSHKORA_OUTPOST_WOMEN = OSHKORA_OUTPOST_PEOPLE.filter(p => p.female).map(p => p.id);