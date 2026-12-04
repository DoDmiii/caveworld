// Dragon-people side settlements: Flussterrassen (riverside farm village at the mountain foot) and the
// Nebelpass shrine outpost high in the mountains. Reuses existing dragon hut, gate and totem artwork and
// dragon atlases; every inhabitant has an own identity. Engine-free.
import { DRAGON_OUTPOSTS } from './biomes';
/** FOLK_HOMES index of Flussterrassen: after Nordic villages, Drachenterrasse, Oshkora and the Aruun villages. */
export const DRAGON_OUTPOST_HOME = 8 as const;
import type { Piece } from './camp';
export { DRAGON_OUTPOSTS } from './biomes';

const [FLUSS, PASS] = DRAGON_OUTPOSTS;
export const FLUSS_HOME = DRAGON_OUTPOST_HOME;
export const PASS_HOME = 9 as const;

export const dragonOutpostAt = (x: number, y: number, margin = 0) =>
  DRAGON_OUTPOSTS.find(v => Math.hypot(x - v.x, y - v.y) < v.r + margin);

type House = Piece & { id: string; village: number; name: string };
const house = (v: typeof FLUSS | typeof PASS, village: number, i: number, dx: number, dy: number, variant: number, flip: boolean): House =>
  ({ id: `${v.name}:${i}`, key: `dragon-hut-${variant}`, x: v.x + dx, y: v.y + dy, flip, bw: 40, bh: 14, village, name: v.name });

/** Index = stable hut ID. Flussterrassen: four dwellings around a slate plaza; Nebelpass: one shrine house. */
export const DRAGON_OUTPOST_HOUSES: readonly House[] = [
  house(FLUSS, FLUSS_HOME, 0, -90, -60, 3, false),
  house(FLUSS, FLUSS_HOME, 1, 90, -60, 1, true),
  house(FLUSS, FLUSS_HOME, 2, -95, 55, 6, false),
  house(FLUSS, FLUSS_HOME, 3, 95, 55, 5, true),
  house(PASS, PASS_HOME, 0, 0, -40, 2, false),
];

/** Gate arch over the pass road, flanked by totems; totems also mark the Flussterrassen entrance. */
export const DRAGON_OUTPOST_PROPS: readonly Piece[] = [
  { key: 'dragon-gate', x: PASS.x, y: PASS.y + 50, bw: 0, bh: 0 },
  { key: 'dragon-totem-0', x: PASS.x - 40, y: PASS.y + 62, bw: 10, bh: 8 },
  { key: 'dragon-totem-1', x: PASS.x + 40, y: PASS.y + 62, bw: 10, bh: 8, flip: true },
  { key: 'dragon-totem-1', x: FLUSS.x - 30, y: FLUSS.y + 110, bw: 10, bh: 8 },
  { key: 'dragon-totem-0', x: FLUSS.x + 30, y: FLUSS.y + 110, bw: 10, bh: 8, flip: true },
];
/** Cooking fire on the Flussterrassen plaza and the shrine fire in front of the pass house. */
export const DRAGON_OUTPOST_FIRES = [{ x: FLUSS.x, y: FLUSS.y + 5 }, { x: PASS.x, y: PASS.y + 5 }] as const;

export type OutpostPerson = {
  id: string; look: 'dragon-w0' | 'dragon-w1' | 'dragon-m1' | 'dragon-m2' | 'dragon-m3';
  name: string; epithet: string; role: string; village: typeof FLUSS_HOME | typeof PASS_HOME; female: boolean; captive: boolean;
  dx: number; dy: number; partner?: string; skills: readonly [number, number, number, number, number]; background: string;
};
export const DRAGON_OUTPOST_PEOPLE: readonly OutpostPerson[] = [
  { id: 'dragon-m1-f', look: 'dragon-m1', name: 'Lian', epithet: 'Flussruder', role: 'Fischer und Reusenflechter', village: FLUSS_HOME, female: false, captive: true, dx: -40, dy: -20, partner: 'dragon-w0-f', skills: [3,3,3,2,1],
    background: 'Stakt mit einem Floß aus Bambus und Tannenholz über die stillen Arme am Bergfuß. Er bringt Fisch hinauf zur Drachenterrasse.' },
  { id: 'dragon-w0-f', look: 'dragon-w0', name: 'Ren-Mi', epithet: 'Reisblatt', role: 'Bäuerin der unteren Felder', village: FLUSS_HOME, female: true, captive: true, dx: -60, dy: 30, partner: 'dragon-m1-f', skills: [1,2,5,2,2],
    background: 'Pflanzt Hirse und Bergreis auf flachen Absätzen, wo der Fels in den Wald übergeht. Lian bringt ihr abends die nassen Netze zum Trocknen.' },
  { id: 'dragon-m3-f', look: 'dragon-m3', name: 'Shan', epithet: 'Weitträger', role: 'Träger und Tauschhändler', village: FLUSS_HOME, female: false, captive: true, dx: 50, dy: -15, partner: 'dragon-w1-f', skills: [2,4,3,3,1],
    background: 'Trägt Salz, Schiefer und Reis zwischen den Dörfern und kennt jeden Pfad ins Tal. Er hört mehr Gerüchte, als er weitergibt.' },
  { id: 'dragon-w1-f', look: 'dragon-w1', name: 'Lu-Yin', epithet: 'Seidengras', role: 'Weberin und Färberin', village: FLUSS_HOME, female: true, captive: true, dx: 60, dy: 35, partner: 'dragon-m3-f', skills: [1,1,4,2,4],
    background: 'Webt Matten und Tücher aus Gras und Bast und färbt sie mit Wurzeln vom Waldrand. Sie wartet auf Shan, wenn er zu lange fortbleibt.' },
  { id: 'dragon-m2-p', look: 'dragon-m2', name: 'Hoshan', epithet: 'Passfels', role: 'Hauptmann der Passwache', village: PASS_HOME, female: false, captive: false, dx: -25, dy: 30, skills: [2,5,1,5,1],
    background: 'Hält mit seiner Axt den Weg über den Nebelpass. Er lässt niemanden ohne Gruß an den Ahnen vorbei.' },
  { id: 'dragon-m3-p', look: 'dragon-m3', name: 'Wen-Tao', epithet: 'Wolkenblick', role: 'Speerträger und Späher', village: PASS_HOME, female: false, captive: true, dx: 30, dy: 30, skills: [3,3,2,5,1],
    background: 'Steht im Morgennebel auf den Felsen und meldet jede Bewegung im Tal. Er hält den Schrein für den einzigen Ort, an dem es still ist.' },
  { id: 'dragon-w1-p', look: 'dragon-w1', name: 'Mirei', epithet: 'Ahnenrauch', role: 'Hüterin des Ahnenschreins', village: PASS_HOME, female: true, captive: true, dx: 0, dy: 5, skills: [1,2,3,3,5],
    background: 'Hütet das Feuer vor dem Schrein der Berggeister und ordnet die Opfergaben der Reisenden. Die Wächter folgen ihrem Rat mehr als ihrem Hauptmann.' },
];
export const DRAGON_OUTPOST_COUPLES: Record<string, string> = Object.fromEntries(DRAGON_OUTPOST_PEOPLE.flatMap(p => p.female && p.partner ? [[p.id, p.partner]] : []));
export const DRAGON_OUTPOST_WOMEN = DRAGON_OUTPOST_PEOPLE.filter(p => p.female).map(p => p.id);
export const outpostName = (village: number) => DRAGON_OUTPOSTS[village - DRAGON_OUTPOST_HOME]?.name;
