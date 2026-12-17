/** Stable Velka adults and households; shared artwork never shares a save identity. */
import { VELKA_VILLAGES, VELKA_OUTPOSTS } from './biomes';
/** First appended Velka slot in FOLK_HOMES (same value as velka-villages.ts, without its artwork imports). */
export const VELKA_PEOPLE_HOME = 18;
const SITES = [...VELKA_VILLAGES, ...VELKA_OUTPOSTS];
export type VelkaLook = `velka-m${0 | 1 | 2 | 3 | 4 | 5}` | `velka-w${0 | 1 | 2 | 3}`;
export type VelkaPerson = {
  id: string; look: VelkaLook; name: string; epithet: string; role: string; site: 0 | 1 | 2 | 3 | 4; hut: number;
  female: boolean; captive: boolean; dx: number; dy: number; partner?: string;
  skills: readonly [number, number, number, number, number]; background: string; strength: string; weakness: string;
};
type Row = [id: string, name: string, epithet: string, role: string, hut: number, dx: number, dy: number, partner: string | '', skills: VelkaPerson['skills'], background: string, strength: string, weakness: string, guard?: true];
const people = (site: VelkaPerson['site'], rows: Row[]): VelkaPerson[] => rows.map(([id, name, epithet, role, hut, dx, dy, partner, skills, background, strength, weakness, guard]) => ({
  id, look: id.slice(0, 8) as VelkaLook, name, epithet, role, site, hut, female: id.startsWith('velka-w'), captive: !guard, dx, dy,
  ...(partner ? { partner } : {}), skills, background, strength, weakness,
}));
export const VELKA_PEOPLE: readonly VelkaPerson[] = [
  ...people(0, [
    ['velka-m1', 'Radomir', 'Schildarm', 'Knjas von Velgrad', 0, -26, -52, 'velka-w1', [3,5,1,4,2], 'Radomir führt die Sippen von Velgrad und trägt den Schild seines Vaters. Vor jeder Entscheidung fragt er Dobrava, was die Ahnen dazu sagen würden.', 'Hält die Krieger am Tor zusammen.', 'Verzeiht einen Wortbruch nie.', true],
    ['velka-w1', 'Dobrava', 'Graumantel', 'Älteste und Kräuterfrau', 0, 26, -56, 'velka-m1', [1,2,4,3,5], 'Dobrava kennt jedes Kraut unter dem Schnee und jede Geschichte der Yamar-Ahnen. Radomir widerspricht ihr nur selten.', 'Braut Sud gegen Frost und Fieber.', 'Misstraut allem, was aus dem Süden kommt.'],
    ['velka-m0', 'Borislav', 'Steinbeil', 'Axtkämpfer', 1, -62, 8, 'velka-w0', [3,4,2,3,1], 'Borislav spaltet im Winter Holz für das halbe Dorf und im Kampf die Schilde der Feinde. Milena flickt ihm danach wortlos den Pelz.', 'Schlägt hart und hält lange durch.', 'Lässt sich leicht reizen.'],
    ['velka-w0', 'Milena', 'Weißleinen', 'Weberin', 1, -34, -16, 'velka-m0', [1,2,5,2,3], 'Milena webt die hellen Kleider mit den roten Zierbändern, an denen man die Velka erkennt. Sie beruhigt Borislav mit einem einzigen Blick.', 'Webt warme, feste Stoffe.', 'Hasst Streit am Feuer.'],
    ['velka-m3', 'Jaromir', 'Rentierspur', 'Speerjäger', 2, 62, 10, 'velka-w3', [5,3,1,4,1], 'Jaromir folgt den Rentierherden tagelang über die Tundra. Zlata erkennt an seinem Gang, ob er Beute oder nur kalte Füße heimbringt.', 'Liest Spuren im Schnee.', 'Bleibt zu lange draußen.'],
    ['velka-w3', 'Zlata', 'Rotband', 'Gerberin', 2, 40, 32, 'velka-m3', [2,2,4,2,3], 'Zlata gerbt die Felle der Herden und näht daraus die Winterpelze. Für Jaromir legt sie stets ein trockenes Paar Stiefel bereit.', 'Macht Winterfelle weich und dicht.', 'Feilscht hart um jedes Fell.'],
    ['velka-m4', 'Vuk', 'Nachtauge', 'Torwache', 3, -14, 104, 'velka-w2', [3,4,1,5,1], 'Vuk steht am Kolovrat-Tor, wenn die anderen schlafen. Liduschka bringt ihm heiße Brühe, bevor der Frost in die Finger kriecht.', 'Bemerkt Fremde schon am Waldrand.', 'Schläft am Tag wie ein Stein.', true],
    ['velka-w2', 'Liduschka', 'Pelzhaube', 'Vorratshüterin', 3, -24, 58, 'velka-m4', [1,3,4,3,3], 'Liduschka wacht über die Trockengestelle und zählt jeden Streifen Fleisch. Vuk neckt sie, sie höre selbst Mäuse husten.', 'Hält Vorräte durch den ganzen Winter.', 'Teilt nicht gern mit Fremden.'],
    ['velka-m2', 'Svetovid', 'Vierblick', 'Wolchw und Seher', 4, 8, -30, '', [1,2,3,4,5], 'Svetovid deutet den Rauch vor dem viergesichtigen Götzen. Er lebt allein und spricht mehr mit den Ahnen als mit den Lebenden.', 'Hütet Feuer und Riten des Stammes.', 'Zu alt für lange Wege.'],
    ['velka-m5', 'Dragan', 'Graupelz', 'Torwache', 4, 16, 104, '', [3,4,1,4,1], 'Dragan kam als Waise nach Velgrad und kennt nur den Dienst am Tor. Er teilt die Hütte mit dem alten Svetovid und hört dessen Träume an.', 'Hält mit dem Speer jeden auf Abstand.', 'Folgt Befehlen, ohne zu fragen.', true],
  ]),
  ...people(1, [
    ['velka-m0-l', 'Kazimir', 'Eisbrecher', 'Ältester von Ledenez', 0, -28, -18, 'velka-w3-l', [3,5,1,3,2], 'Kazimir schlägt jeden Morgen das Wasserloch im Eis frei. Die Leute von Ledenez folgen ihm, weil er nie mehr verlangt, als er selbst tut.', 'Kennt tragfähiges Eis.', 'Spricht ungern mit Fremden.', true],
    ['velka-w3-l', 'Vesna', 'Frühlicht', 'Eisfischerin', 0, 22, 44, 'velka-m0-l', [3,2,4,2,2], 'Vesna sitzt mit der Knochenangel am Eisloch und lacht über Kazimirs ernstes Gesicht. Ihr Fang füllt die Trockengestelle.', 'Fängt Fische unter dem Eis.', 'Verträgt keine Ungeduld.'],
    ['velka-m4-l', 'Ratibor', 'Frostspeer', 'Wache', 1, -18, 74, 'velka-w0-l', [3,4,1,5,1], 'Ratibor bewacht den Pfad zum zugefrorenen Ufer. Jelena sagt, er zähle im Schlaf noch die Fußspuren im Schnee.', 'Übersieht keine frische Spur.', 'Traut niemandem auf Anhieb.', true],
    ['velka-w0-l', 'Jelena', 'Schneehand', 'Näherin', 1, -52, 48, 'velka-m4-l', [1,2,5,2,3], 'Jelena näht Fäustlinge aus Rentierfell und bestickt sie mit roten Zeichen gegen den Frost. Ratibor trägt immer ihr erstes Paar.', 'Näht dichte Winterkleidung.', 'Sorgt sich bei jedem Schneesturm.'],
    ['velka-m5-l', 'Goran', 'Fellträger', 'Speerjäger', 2, 56, 54, 'velka-w2-l', [5,3,1,3,1], 'Goran jagt Schneehasen und Wölfe an der Eisgrenze. Bogdana sagt, er rieche schlimmer als seine Beute, aber sie lässt ihn trotzdem herein.', 'Jagt auch im tiefsten Winter.', 'Prahlt gern mit seinen Fellen.'],
    ['velka-w2-l', 'Bogdana', 'Rauchsalz', 'Räucherin', 2, 28, 66, 'velka-m5-l', [1,3,4,2,4], 'Bogdana räuchert Fisch und Fleisch über Wacholder. Ihr Rauch zieht bis zum Tor, und Goran findet nach jeder Jagd daran heim.', 'Macht Fleisch und Fisch haltbar.', 'Verrät ihre Mischung niemandem.'],
  ]),
  ...people(2, [
    ['velka-m1-z', 'Mstislav', 'Morgenschild', 'Ältester von Zorjana', 0, -28, -18, 'velka-w1-z', [3,5,1,4,2], 'Mstislav begrüßt jeden Tag mit einem Hornstoß nach Osten. Zorjana heißt nach der Morgenröte, und er will, dass das Dorf sie nie verschläft.', 'Hält das Dorf bei Gefahr ruhig.', 'Besteht auf jedem alten Brauch.', true],
    ['velka-w1-z', 'Ljuba', 'Altweise', 'Hebamme', 0, 22, 44, 'velka-m1-z', [1,2,4,3,5], 'Ljuba hat fast jedes Kind von Zorjana auf die Welt geholt. Mstislav hört auf sie, auch wenn er es vor den Kriegern nicht zugibt.', 'Kennt Heilkräuter und Geburten.', 'Vergisst keine Kränkung.'],
    ['velka-m3-z', 'Zoran', 'Weitwurf', 'Speerjäger', 1, -18, 74, 'velka-w0-z', [5,3,1,4,1], 'Zoran trifft ein Rentier auf dreißig Schritt. Darinka schnitzt ihm die Speerschäfte und behauptet, die Hälfte seines Ruhms gehöre ihr.', 'Wirft weit und genau.', 'Wettet zu gern.'],
    ['velka-w0-z', 'Darinka', 'Birkenhand', 'Schnitzerin', 1, -52, 48, 'velka-m3-z', [2,2,5,2,2], 'Darinka schnitzt Schäfte, Löffel und kleine Pferdeköpfe für die Giebel. Zoran bringt ihr dafür das beste Birkenholz mit.', 'Schnitzt gerades, zähes Holz.', 'Wird still, wenn man ihre Arbeit tadelt.'],
    ['velka-m2-z', 'Stanimir', 'Rauchdeuter', 'Wolchw', 2, 56, 54, '', [1,2,3,4,5], 'Stanimir war einst Schüler des Svetovid in Velgrad. Nun hütet er den Götzen von Zorjana und liest das Wetter aus dem Morgenrauch.', 'Sagt Schneestürme voraus.', 'Redet in Rätseln.'],
    ['velka-m5-z', 'Nedan', 'Stillwacht', 'Torwache', 2, 14, 74, '', [3,4,1,5,1], 'Nedan spricht kaum und sieht alles. Er teilt die Hütte mit dem alten Stanimir und trägt ihm das Brennholz herein.', 'Wacht die ganze Nacht ohne Müdigkeit.', 'Bringt kaum ein Wort heraus.', true],
  ]),
  ...people(3, [
    ['velka-m4-s', 'Bogdan', 'Grenzspeer', 'Späher von Storosch', 0, -30, 8, 'velka-w3-s', [3,4,1,5,1], 'Bogdan hält den Wachposten am Rand des Velka-Landes. Wer von Westen kommt, wird zuerst von ihm gesehen.', 'Erkennt Fremde von weitem.', 'Schlägt lieber zu früh Alarm.', true],
    ['velka-w3-s', 'Rada', 'Rotsaum', 'Fallenstellerin', 0, 28, 28, 'velka-m4-s', [4,2,3,3,2], 'Rada legt Schlingen entlang der Grenzpfade und versorgt den Posten mit Fleisch. Sie wollte nie im großen Dorf leben.', 'Stellt Schlingen im Schnee.', 'Meidet Menschenmengen.'],
  ]),
  ...people(4, [
    ['velka-m3-b', 'Velimir', 'Bärentöter', 'Bärenjäger', 0, -30, 8, 'velka-w2-b', [5,4,1,3,1], 'Velimir trägt die Narben von drei Bären. Im Medwedlager wartet er auf den vierten und lässt keinen Fremden an seine Fährten.', 'Stellt sich auch großem Wild.', 'Jagt am liebsten allein.', true],
    ['velka-w2-b', 'Tihana', 'Bärenfett', 'Fellmacherin', 0, 28, 28, 'velka-m3-b', [2,3,4,2,3], 'Tihana kocht Bärenfett zu Salbe und schabt die schweren Felle. Sie hat Velimir schon zweimal zusammengeflickt.', 'Verarbeitet schwere Winterfelle.', 'Sagt jedem ungefragt die Wahrheit.'],
  ]),
];
/** Literal slots keep FOLK_HOMES lookups total for the shared folk table. */
const SLOTS = [18, 19, 20, 21, 22] as const;
export const velkaVillage = (p: Pick<VelkaPerson, 'site'>) => SLOTS[p.site];
export const velkaOrigin = (p: Pick<VelkaPerson, 'site'>) => SITES[p.site]?.name ?? 'Velka-Land';
export const VELKA_RESIDENT_HUTS: Record<string, string> = Object.fromEntries(VELKA_PEOPLE.map(p => [p.id, `velka:${p.site}:${p.hut}`]));
export const VELKA_COUPLES: Record<string, string> = Object.fromEntries(VELKA_PEOPLE.flatMap(p => p.female && p.partner ? [[p.id, p.partner]] : []));
export const VELKA_ADULT_WOMEN = VELKA_PEOPLE.filter(p => p.female).map(p => p.id);
