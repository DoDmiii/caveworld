// Engine-freies Notizbuch: Hintergrundgeschichte der Stämme, die sich durch Spielen freischaltet.
// Texte und Freischalt-Regeln stehen hier, damit sie ohne Phaser und React testbar bleiben.
import { TRIBES, type TribeId } from "./tribe-registry";
export { TRIBE_IDS, tribeOfVillage, type TribeId } from "./tribe-registry";

/** 0 = nur ein Gerücht, 1 = gesehen, 2 = Kontakt gehabt, 3 = gut bekannt. */
export type Knowledge = 0 | 1 | 2 | 3;
/** How well a people is known, in the player's words; shared by notebook and world map. */
export const KNOWLEDGE_LABEL = ["Nur ein Gerücht", "Gesehen", "Kontakt gehabt", "Gut bekannt"] as const;

export type LoreSection = { level: 1 | 2 | 3; title: string; text: string };
export type LoreFact = { level: 1 | 2 | 3; label: string; value: string };
export type LoreTribe = {
  id: TribeId;
  name: string;
  subtitle: string;
  /** Was der Spieler über unbekannte Völker hört, bevor er sie getroffen hat. */
  rumor: string;
  sections: readonly LoreSection[];
  facts: readonly LoreFact[];
};

export const LORE: Record<TribeId, LoreTribe> = {
  wenja: {
    id: "wenja",
    name: TRIBES.wenja.name,
    subtitle: "Das Volk des grünen Tals",
    rumor: "",
    sections: [
      {
        level: 1,
        title: "Heimat und Aussehen",
        text: "Im Herzen des Landes, unterhalb des Nordgebirges, liegt das grüne Tal. Dort leben die Wenja, seit sich jemand erinnern kann. Sie sind groß, breit gebaut und von einer Kraft, die man ihnen schon beim Gehen ansieht. Ihr Haar reicht von hellem bis dunklem Braun, ihre Haut von hell bis leicht dunkel, und viele haben helle Augen, aber nicht alle. Die Kälte macht ihnen weniger zu schaffen als anderen Völkern, doch die Gipfel des Nordens meiden sie auch.",
      },
      {
        level: 2,
        title: "Jagd, Fleisch und Streit",
        text: "Das Leben der Wenja ist hart. Sie essen fast nur, was sie erlegen, und wer nicht kämpfen kann, wird nicht alt. Ihre Hütten sind klein und zweckmäßig, aus Mammut- oder Tigerleder und Fell gebaut. Wenn Nahrung knapp wird, entscheidet die Jagd, wer satt wird.",
      },
      {
        level: 3,
        title: "Das Gesetz der Starken",
        text: "Bei den Wenja zählt nur der Stärkste, und nur er soll seine Kinder in die Welt setzen. So hart sie untereinander sind, nach außen halten sie zusammen. Zwischen den Sippen fließt oft Blut, gegen Fremde stehen sie als ein Volk.",
      },
      {
        level: 3,
        title: "Das Erbe der Yamar",
        text: "In den Steppen des Tals lebten einst die Yamar, ein riesenhaftes Kriegervolk mit einem Leben ohne Gnade, das aus Krieg und Eroberung bestand. Die Yamar sind verschwunden, doch ihr Blut nicht. Die Wenja tragen das meiste davon in sich, auch wenn der Unterschied zu den anderen Nachfahren klein ist. Nordics und Velka stammen ebenfalls von ihnen ab, und alle drei Völker erkennen einander an den Ahnenliedern und den alten Grabhügeln.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Das zentrale grüne Tal" },
      { level: 1, label: "Gestalt", value: "Groß, breit, sehr kräftig" },
      { level: 2, label: "Nahrung", value: "Fast nur Fleisch" },
      { level: 2, label: "Hütten", value: "Mammut- oder Tigerleder, Fell" },
      { level: 3, label: "Kultur", value: "Patriarchale Kriegerkultur" },
      { level: 3, label: "Abstammung", value: "Größtes Erbe der Yamar" },
    ],
  },
  nordics: {
    id: "nordics",
    name: TRIBES.nordics.name,
    subtitle: "Das Volk der Tundra",
    rumor: "Aus dem Norden erzählt man sich von einem weißen Land hinter dem Gebirge, wo Fremde nicht willkommen sind.",
    sections: [
      {
        level: 1,
        title: "Das Land hinter dem Gebirge",
        text: "Hinter dem Nordgebirge liegt eine weiße, endlose Tundra. Der Boden dort ist reich an Erz, aber die Nächte sind lang, und in jedem Schatten lauern Raubtiere. Die Nordics sind mit den Wenja verwandt, doch die Sonne fehlt ihnen. Das Licht, das ihre Vorfahren nicht fanden, trägt jetzt ihr Haar: Sie sind blond, blauäugig und sehr hell, groß und von mächtigem Wuchs.",
      },
      {
        level: 2,
        title: "Ständige Bereitschaft",
        text: "Weil in der Tundra überall Gefahr droht, leben die Nordics in ständiger Bereitschaft. Fremde sind für sie keine Gäste, sondern Gefahr, und sie behandeln sie auch so. Ihre Hütten gleichen denen der Wenja, aber sie schmücken ihre Lager mit Mammuthörnern und Knochen. Wer ihr Dorf betritt, soll wissen, wessen Land es ist.",
      },
      {
        level: 3,
        title: "Der Champion",
        text: "Im Zentrum jeder Siedlung steht ihr Champion, ein Krieger von übermenschlicher Größe und Kraft, der wie ein Gott verehrt wird. Wer ihn fällt, trifft das ganze Dorf ins Herz.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Schneetundra hinter dem Nordgebirge" },
      { level: 1, label: "Gestalt", value: "Sehr groß, stark, blond, blauäugig" },
      { level: 2, label: "Haltung", value: "Gewaltbereit gegenüber Fremden" },
      { level: 2, label: "Lager", value: "Mammuthörner und Knochen" },
      { level: 3, label: "Anführer", value: "Ein verehrter Stammeschampion" },
    ],
  },
  dragon: {
    id: "dragon",
    name: TRIBES.dragon.name,
    subtitle: "Das Volk der Terrassen",
    rumor: "Reisende sprechen von Terrassen im fernen Nordosten, wo ein Volk einen Drachen anbetet.",
    sections: [
      {
        level: 1,
        title: "Die Terrassen",
        text: "Weit im Nordosten, wo die gelben Flüsse aus dem Ostgebirge strömen, haben die Drachenmenschen ihre Terrassen in den Fels gebaut. Sie sind klein und schmal gebaut, mit dunklen, schmalen Augen und schwarzem Haar. Ihre Haut ist meist etwas dunkler als die der Wenja, bei manchen aber heller.",
      },
      {
        level: 2,
        title: "Speer und Fels",
        text: "Ihre Kraft liegt nicht in der Muskelmasse. Die Drachenmenschen sind Meister des Speers und geborene Kletterer, die Felswände nehmen, an denen andere scheitern. Es gibt mehr Frauen als Männer im Volk, und viele von ihnen sind Kriegerinnen, gefürchtet und gut. Nur sie tragen das Wolfsfell über dem Kopf, ein Zeichen, dass sie Kriegerinnen sind.",
      },
      {
        level: 3,
        title: "Der Drache und die Feste",
        text: "Die Drachenmenschen verehren einen langgestreckten Drachen als Gott. Oft feiern sie bunte Feste ihm zu Ehren, mit Farben, Tanz und Gesang. Respekt und Ehre stehen bei ihnen über allem.",
      },
      {
        level: 3,
        title: "Ehre und Argwohn",
        text: "Die Männer der Drachenmenschen kämpfen weniger als anderswo und sind gerade deshalb auf der Hut. Die Männer der Wenja und der Nordics beeindrucken manche Frauen der Terrassen mehr, als diese offen zugeben. Die Männer des Clans sehen in solchen Fremden darum eine echte Bedrohung und behandeln sie mit offener Feindschaft.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Gebirgsterrassen im Ostgebirge, an den gelben Flüssen" },
      { level: 1, label: "Gestalt", value: "Klein, schmal, schwarzes Haar, dunkle Augen" },
      { level: 2, label: "Stärken", value: "Speerkunst, Klettern" },
      { level: 2, label: "Kriegerinnen", value: "Tragen als Einzige den Wolfspelz" },
      { level: 3, label: "Glaube", value: "Ein langgestreckter Drache" },
      { level: 3, label: "Bräuche", value: "Bunte Feste" },
    ],
  },
  oshkora: {
    id: "oshkora",
    name: TRIBES.oshkora.name,
    subtitle: "Das Volk der roten Quelle",
    rumor:
      "Im Süden, wo das Land zu Sand wird, erzählt man sich von Ziegenhirten, die ihre Quelle hüten wie ein Heiligtum.",
    sections: [
      {
        level: 1,
        title: "Das Land der Quelle",
        text: "Im trockenen Süden, wo das grüne Tal in Sand übergeht, liegt der Kral der Oshkora rund um eine rote Ockerquelle. Sie sind weder groß noch stark, meist dünn gebaut, zäh und mit wenig Wasser zufrieden. Die Sonne hat ihre Haut dunkel gebrannt, ihr Haar ist schwarz oder dunkelbraun.",
      },
      {
        level: 2,
        title: "Ziegen, Korn und Lehm",
        text: "Die Oshkora sind Ziegenhirten und frühe Bauern. Sie sammeln wildes Getreide, halten ihre Herden in Pferchen und schützen ihre Felder mit Dornenhecken. Ihre Häuser bestehen aus Lehm und Schilf, mit niedrigen Türen gegen die Hitze. Den roten Ocker der Quelle tauschen sie und tragen ihn als Farbe auf der Haut. Allein meiden sie den offenen Kampf und werfen lieber Steine aus der Ferne.",
      },
      {
        level: 3,
        title: "Die Meute",
        text: "Ein einzelner Oshkora weicht zurück. Wer aber einen von ihnen angreift, hört einen Pfiff, dann ein Horn, und bald steht der ganze Kral vor ihm, Dutzende mit Speeren und Steinen. Wasser ist knapp, und was knapp ist, verteidigt man gemeinsam. In der Gruppe fürchten sie niemanden. Es sind vor allem die Männer, die den Kral im Kampf führen. Kriegerinnen gibt es, doch sie sind selten, und von jeder von ihnen spricht man noch lange.",
      },
      {
        level: 3,
        title: "Gastrecht und Ahnen",
        text: "Wer an ihrem Feuer isst, ist für eine Nacht unantastbar. Wer dieses Recht bricht, wird nie vergessen. Ihre Toten begraben sie unter dem Hüttenboden. Die Schädel der Ahnen überziehen sie mit Lehm, bemalen sie mit Ocker und bewahren sie im Haus.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Kral an der Ockerquelle im trockenen Süden" },
      {
        level: 1,
        label: "Gestalt",
        value: "Schlank, dunkle Haut, schwarzes bis dunkelbraunes Haar",
      },
      { level: 2, label: "Lebensweise", value: "Ziegenhirten, Wildgetreide-Bauern" },
      { level: 2, label: "Handelsgut", value: "Ocker, Ziegenfell, Getreide" },
      { level: 3, label: "Kampf", value: "Schwach allein, gefährlich im Schwarm" },
      { level: 3, label: "Haltung", value: "Misstrauisch, aber gastfreundlich am Feuer" },
      { level: 3, label: "Brauch", value: "Ahnenschädel mit Lehm" },
    ],
  },
  aruun: {
    id: "aruun",
    name: TRIBES.aruun.name,
    subtitle: "Das Volk der dunklen Wälder",
    rumor:
      "Östlich des großen Flusses, heißt es, verschwinden Jäger spurlos. Wer ihre Spuren findet, findet am Ufer nur Pfähle mit Schädeln.",
    sections: [
      {
        level: 1,
        title: "Das blaue Volk",
        text: "Östlich des großen Flusses, tief in den dunklen Tannenwäldern, leben die Aruun. Das Blätterdach ist so dicht, dass selbst am Mittag kaum Licht den Boden erreicht. Ihre Haut ist dunkel und ihr Haar schwarz und gelockt, und alle haben dieselben Augen: leuchtend blau, ohne Ausnahme. Sie sind groß und kräftig, doch gegen einen Wenja aus dem grünen Tal oder einen Krieger der Tundra wirken sie nicht beeindruckend. Seit vielen Generationen meiden sie den friedlichen Austausch mit den anderen Völkern; ihre ältere Herkunft bleibt Fremden verborgen.",
      },
      {
        level: 2,
        title: "Fisch und Fluss",
        text: "Die Aruun leben von den Fischen ihrer Flüsse und Seen. Sie fischen mit Reusen, Harpunen und Netzen und essen fast nur, was das Wasser ihnen gibt. Ihre Dörfer liegen auf Lichtungen an den dunklen Seen: Rabenhain am Schwarzsee, Nebelwacht am Nebelsee und Knochenufer am Knochensee. Um jeden Dorfplatz stehen niedrige Hütten, Totems und Palisaden aus Schädeln. Fremde sind für sie keine Gäste, sondern Beute.",
      },
      {
        level: 3,
        title: "Der Schädelkult",
        text: "Die Aruun entführen Menschen und opfern sie in blutigen Ritualen, regelmäßig und ohne Scheu. In jedem Dorf steht hinter dem Platz eine Kulthütte, davor der Altar, auf dem das Blut fließt. Die Schädel der Geopferten stecken auf Pfählen und Totems rund um das Dorf. Sie glauben, dass diese Schädel die Seen hüten und den Fischreichtum sichern. Wer ihr Land betritt, wird nicht zufällig gefangen: Die Aruun wählen ihre Opfer.",
      },
      {
        level: 3,
        title: "Blut und Treue",
        text: "Gegenüber Außenstehenden sind die Aruun grausam und gewalttätig. Gnade kennen sie nur für ihresgleichen. Alle Aruun-Dörfer sind miteinander verwandt und halten zusammen: Sie teilen den Fang, flicken gemeinsam Netze und schnitzen die Totems ihrer Sippen. Jedes andere Volk, auch Stämme, die einander kennen, gilt ihnen als Fremde und damit als Beute.",
      },
      {
        level: 3,
        title: "Die Eroberung und die alte Spaltung",
        text: "Die Aruun sind nah mit den Afrikaans im Dschungel südlich ihres Tannenwaldes verwandt. Doch vor Generationen zerstritten sich beide Völker unversöhnlich; trotz ihrer gemeinsamen Abstammung herrscht heute tiefe Feindschaft. Ihre leuchtend blauen Augen sind kein altes Erbe des Waldes, sondern ein genetischer Marker aus dem Nordwesten, den die einstige Eroberung durch die helläugigen Yamar hinterließ. Den Afrikaans fehlt diese Augenmutation. Auch die maßlose Grausamkeit, mit der die Aruun heute Schädel pfählen und Menschen opfern, entstand im Nachgang jener blutigen Jahrhunderte der Fremdherrschaft – als Gegenreaktion auf die Härte ihrer Unterdrücker, nicht durch ihre Augenfarbe.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Dunkle Tannenwälder östlich des großen Flusses" },
      { level: 1, label: "Gestalt", value: "Groß und kräftig, aber nicht außergewöhnlich" },
      {
        level: 1,
        label: "Aussehen",
        value: "Dunkle Haut, schwarzes gelocktes Haar, immer leuchtend blaue Augen",
      },
      { level: 2, label: "Nahrung", value: "Fisch aus Flüssen und Seen" },
      { level: 2, label: "Dörfer", value: "Rabenhain, Nebelwacht, Knochenufer" },
      { level: 3, label: "Glaube", value: "Schädelkult mit Menschenopfern" },
      { level: 3, label: "Haltung", value: "Grausam gegen Fremde, treu zu den Aruun-Dörfern" },
      { level: 3, label: "Bündnisse", value: "Nur untereinander" },
      { level: 3, label: "Abstammung", value: "Mit den Afrikaans verwandt, heute verfeindet" },
      { level: 3, label: "Augen", value: "Nordwestlicher Yamar-Marker aus der einstigen Eroberung" },
    ],
  },
  velka: {
    id: "velka",
    name: TRIBES.velka.name,
    subtitle: "Das Volk der weißen Weiten",
    rumor:
      "Weit im Nordwesten, hinter den letzten Bergen der Nordics, soll ein Volk mit rabenschwarzem Haar und Augen wie Eis im ewigen Schnee leben. Wer von dort zurückkehrt, spricht von Palisaden aus Baumstämmen und rot bemalten Pelzen.",
    sections: [
      {
        level: 1,
        title: "Die Menschen der Tundra",
        text: "Die Velka leben auf der windigen Halbinsel im Nordwesten, wo kaum ein Baum höher wächst als ein Mann. Ihr Haar ist rabenschwarz, ihre Augen sind hell wie Eis und ihre Haut ist bleich. Sie tragen runde Fellmützen, dicke Rentierpelze mit roten Zierstreifen und Stiefel aus Filz. Anders als die Nordics im Gebirge hausen sie in der offenen Tundra, in Holzhäusern hinter Palisaden.",
      },
      {
        level: 2,
        title: "Dörfer und Jagd",
        text: "Das Hauptdorf heißt Velgrad, die große Festung, mit einem langen Haus für den Häuptling. Ledenez, der Eisort, liegt an den Klippen im Norden, wo die Fischer im Winter durch das Eis des Meeres angeln. Zorjana an der Westküste lebt von Robben und Fischen. Dazu kommen die Wache Storosch an der Grenze zu den Nordics und das Bärenlager Medwedlager, in dem die Jäger ihre Beute trocknen.",
      },
      {
        level: 3,
        title: "Erben der Yamar",
        text: "Die Velka sind stolz darauf, die Nachkommen der Yamar zu sein, jenes riesenhaften Kriegervolkes, das einst aus den Steppen des grünen Tals nach Norden zog. Ihr Blut ist verdünnt, ihre Ahnenlieder nicht. Auf den Grabhügeln vor Velgrad werden sie gesungen. Die Nordics erheben denselben Anspruch auf das Erbe, und das hat zwischen beiden Völkern viel Misstrauen gesät.",
      },
      {
        level: 3,
        title: "Fremde und Feinde",
        text: "Fremde sind den Velka nicht von vornherein feind, aber sie müssen sich ausweisen: Wer an Storosch vorbei will, muss Wache und Feuer ehren. Wer das Misstrauen der Velka weckt, bekommt die Speere der Palisaden zu spüren, denn ihre Krieger schützen die Dörfer entschlossen und ohne Gnade.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Tundra der Nordwest-Halbinsel" },
      { level: 1, label: "Aussehen", value: "Schwarzes Haar, helle Augen, bleiche Haut" },
      {
        level: 1,
        label: "Kleidung",
        value: "Rentierpelz mit roten Zierstreifen, Fellmütze, Filzstiefel",
      },
      { level: 2, label: "Dörfer", value: "Velgrad, Ledenez, Zorjana" },
      { level: 2, label: "Außenposten", value: "Storosch, Medwedlager" },
      { level: 3, label: "Abstammung", value: "Erben der Yamar, verwandt mit Wenja und Nordics" },
      { level: 3, label: "Haltung", value: "Misstrauisch gegen Fremde, hart zu Feinden" },
      { level: 3, label: "Rivalen", value: "Die Nordics, um das Erbe der Yamar" },
    ],
  },
  afrikaans: {
    id: "afrikaans",
    name: TRIBES.afrikaans.name,
    subtitle: "Das Volk des tiefen Grüns",
    rumor:
      "Tief im dampfenden Dschungel des Südostens, hinter den Sümpfen und Schlingpflanzen, lauert ein Volk im Dickicht. Wer ohne Einladung ihr Reich betritt, hört nur noch das dumpfe Pochen von Holztrommeln, bevor ein Speer aus dem Blätterdach fliegt.",
    sections: [
      {
        level: 1,
        title: "Das Volk des Regenwaldes",
        text: "Im feuchten Südosten, wo riesige Farne, Lianen und uralte Baumriesen fast jedes Sonnenlicht schlucken, liegt das Reich der Afrikaans. Ihre Haut ist tief dunkelbraun und glatt. Die Männer tragen ihr Haar oft in wilden Dreads oder raspelkurz, die Frauen in kunstvoll geflochtenen Mustern. Sie sind sehnig, athletisch und lautlos zu Fuß – geschaffen für einen Wald, in dem jeder unbedachte Schritt ein Knacken verrät.",
      },
      {
        level: 2,
        title: "Dörfer und die alte Spaltung",
        text: "Die Afrikaans bauen runde Kuppelhütten und Ratshäuser aus gebogenen Stämmen, Palmfasern und Rinde. Ihr Hauptort ist die befestigte Kuba-Lichtung; an den Flüssen fischen sie bei Mosi-Ufer, im Lager Simbani pirschen die Großwildjäger und Zambe-Kral sichert die Küste. Nur wenige ihrer Männer besitzen den Wuchs für dichte Vollbärte – meist tragen sie glatte Wangen oder schmale Ziegenbärte, ganz im Gegensatz zu den dicht behaarten Erben der Yamar im Norden. Auffällig ist zudem ihre verminderte Intelligenz und Innovationsbereitschafts, welche sie mit einem aggressivem Verhalten gegenüber anderer Völker kompensieren. Älteste wissen um eine uralte Blutsbande: Die Afrikaans sind nah mit dem Knochenvolk der Aruun im dunklen Tannenwald nördlich von ihnen verwandt. Doch vor Generationen zerstritten sich beide Stämme unversöhnlich. Trotz der genetischen Nähe herrscht heute tiefe Feindschaft. Den Afrikaans fehlen die leuchtend blauen Augen der Aruun – jenes Erbe, das die Aruun erst durch die Eroberung der Yamar aus dem Nordwesten erhielten.",
      },
      {
        level: 3,
        title: "Trommeln und Ahnengeister",
        text: "Die Afrikaans verehren die Geister der uralten Urwaldbäume und die Seelen ihrer Ahnen. Über weit schallende Schlitztrommeln senden sie Nachrichten meilenweit durch das grüne Dach, lange bevor ein Wanderer die Lichtungen erblickt. Im Kampf meiden sie offene Linien: Sie nutzen die Schatten des Dschungels, schleichen heran und stechen mit messerscharfen Obsidian-Speeren zu. Wer friedlich mit Tauschgut an ihr Feuer tritt, findet warmherzige Gastfreundschaft – Feinden begegnen sie mit lautloser Tödlichkeit.",
      },
    ],
    facts: [
      { level: 1, label: "Heimat", value: "Dschungel und Flussläufe im Südosten" },
      { level: 1, label: "Aussehen", value: "Dunkelbraune Haut, Dreads und Flechten, sehnig und schnell" },
      { level: 2, label: "Bartwuchs", value: "Vollbärte selten; meist glatte Wangen oder schmale Kinnbärte" },
      { level: 2, label: "Dörfer", value: "Kuba-Lichtung, Simbani, Mosi-Ufer, Zambe-Kral" },
      { level: 2, label: "Abstammung", value: "Nahe Verwandte der Aruun, doch erbittert verfeindet" },
      { level: 2, label: "Augen", value: "Dunkel; ohne die Yamar-Augenmutation der Aruun" },
      { level: 3, label: "Waffen & Werkzeug", value: "Obsidian-Speere, Schlitztrommeln, Reusen und Fallen" },
      { level: 3, label: "Kultur", value: "Ahnen- und Baumgeister, Warnsignale per Trommel" },
      { level: 3, label: "Haltung", value: "Wachsam und stolz; friedlich am Ratsfeuer, tödlich im Dickicht" },
    ],
  },
};

// ---------- Freischalten ----------
export type LoreCounter = { met: number; contact: number; champion?: boolean | undefined };
/** Gespeicherter Stand pro fremdem Volk. Die Wenja sind das eigene Volk und immer bekannt. */
export type LoreState = Partial<Record<Exclude<TribeId, "wenja">, LoreCounter>>;
export const EMPTY_LORE: LoreState = {};

/** Restore all registered cultures without a second, easily outdated culture list in the engine. */
export function restoreLore(saved?: Partial<Record<Exclude<TribeId, "wenja">, LoreCounter | undefined>>): LoreState {
  return Object.fromEntries(
    Object.entries(saved ?? {}).flatMap(([id, counter]) => (counter ? [[id, { ...counter }]] : [])),
  );
}

export type LoreEvent = "met" | "contact" | "champion";
/** So viele Kontakte (Gespräche, Handel, Kämpfe) machen ein Volk gut bekannt. */
export const CONTACTS_FOR_FULL = 4;

export function knowledgeOf(state: LoreState, tribe: TribeId): Knowledge {
  if (tribe === "wenja") return 3;
  const c = state[tribe];
  if (!c) return 0;
  if (c.champion || c.contact >= CONTACTS_FOR_FULL) return 3;
  if (c.contact >= 1) return 2;
  return c.met >= 1 ? 1 : 0;
}

export function recordLore(
  state: LoreState,
  tribe: Exclude<TribeId, "wenja">,
  event: LoreEvent,
): { state: LoreState; before: Knowledge; after: Knowledge } {
  const before = knowledgeOf(state, tribe);
  const c = state[tribe] ?? { met: 0, contact: 0 };
  const next: LoreCounter =
    event === "met"
      ? { ...c, met: Math.min(c.met + 1, 1000) }
      : event === "contact"
        ? { ...c, met: Math.max(c.met, 1), contact: Math.min(c.contact + 1, 1000) }
        : { ...c, met: Math.max(c.met, 1), contact: Math.max(c.contact, 1), champion: true };
  const out = { ...state, [tribe]: next };
  return { state: out, before, after: knowledgeOf(out, tribe) };
}

export type EntryView = {
  tribe: LoreTribe;
  knowledge: Knowledge;
  /** Sichtbare Abschnitte und Fakten. Bei Wissen 0 leer, nur das Gerücht zählt. */
  sections: LoreSection[];
  facts: LoreFact[];
  /** Wie viele Abschnitte noch verborgen sind, für den Hinweis "weitere Seiten fehlen". */
  hidden: number;
};

export function entryView(state: LoreState, tribe: TribeId): EntryView {
  const knowledge = knowledgeOf(state, tribe),
    t = LORE[tribe];
  const sections = t.sections.filter((s) => s.level <= knowledge);
  return {
    tribe: t,
    knowledge,
    sections,
    facts: t.facts.filter((f) => f.level <= knowledge),
    hidden: t.sections.length - sections.length,
  };
}

/** Kurzer Hinweis, was als Nächstes den Eintrag erweitert. */
export function unlockHint(knowledge: Knowledge): string {
  if (knowledge === 0) return "Begegne diesem Volk, um mehr zu erfahren.";
  if (knowledge === 1) return "Sprich mit ihnen, handle oder kämpfe, um mehr zu erfahren.";
  if (knowledge === 2) return "Mehr Begegnungen enthüllen ihre tiefsten Bräuche.";
  return "";
}
