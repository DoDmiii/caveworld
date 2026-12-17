// Engine-free public reputation and personal legend rules.
// Only identified deeds and arrived rumors change public axes. Secret deeds never reach NPC reactions.
import type { DeedKind } from "./events";
import { FOLK_HOMES, TRIBES, TRIBE_IDS, type TribeId } from "./tribe-registry";

export type ReputationEntry = {
  terror: number;
  honor: number;
  goodwill: number;
  blood: number;
  /** Private knowledge: shown in the player's notebook, invisible to every NPC. */
  secrets: number;
  arson: number;
  duels: number;
  trades: number;
  tradeDay: number;
};
export type ReputationBook = Record<string, ReputationEntry>;
export type ReputationDelta = Partial<Omit<ReputationEntry, "tradeDay">>;
export const EMPTY_REPUTATION: ReputationBook = {};
export const EMPTY_REPUTATION_ENTRY: ReputationEntry = {
  terror: 0,
  honor: 0,
  goodwill: 0,
  blood: 0,
  secrets: 0,
  arson: 0,
  duels: 0,
  trades: 0,
  tradeDay: -1,
};

export const BLOOD_SUSPICIOUS = 20;
export const BLOOD_PATROLS = 40;
export const BLOOD_HOSTILE = 70;
export const MAX_BARTER_DISCOUNT = 0.2;
export const MAX_BARTER_SURCHARGE = 0.4;

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));
const counter = (n: number) => clamp(n, 0, 1_000_000);
export const reputationOf = (book: ReputationBook, village: string): ReputationEntry =>
  book[village] ?? EMPTY_REPUTATION_ENTRY;

export function changeReputation(
  book: ReputationBook,
  village: string,
  delta: ReputationDelta,
): ReputationBook {
  const old = reputationOf(book, village);
  const next: ReputationEntry = {
    terror: clamp(old.terror + (delta.terror ?? 0)),
    honor: clamp(old.honor + (delta.honor ?? 0), -100),
    goodwill: clamp(old.goodwill + (delta.goodwill ?? 0)),
    blood: clamp(old.blood + (delta.blood ?? 0)),
    secrets: counter(old.secrets + (delta.secrets ?? 0)),
    arson: counter(old.arson + (delta.arson ?? 0)),
    duels: counter(old.duels + (delta.duels ?? 0)),
    trades: counter(old.trades + (delta.trades ?? 0)),
    tradeDay: old.tradeDay,
  };
  if ((Object.keys(next) as (keyof ReputationEntry)[]).every((k) => next[k] === old[k]))
    return book;
  return { ...book, [village]: next };
}

export const DEED_REPUTATION: Record<DeedKind, ReputationDelta> = {
  attack: { terror: 2, blood: 4, honor: -1 },
  kill: { terror: 8, blood: 14, honor: -4 },
  finisher: { terror: 14, blood: 20, honor: -6 },
  steal: { blood: 8 },
  capture: { terror: 6, blood: 18, honor: -6 },
  execution: { terror: 18, blood: 28, honor: -12 },
  champion: { terror: 20, blood: 25, honor: 8 },
  arson: { terror: 16, blood: 22, honor: -8 },
};

/** Applies an identified deed. `direct` counts the one original arson, not its retelling elsewhere. */
export function recordDeed(
  book: ReputationBook,
  village: string,
  kind: DeedKind,
  strength = 1,
  direct = false,
): ReputationBook {
  const source = DEED_REPUTATION[kind];
  const delta: ReputationDelta = {};
  for (const key of ["terror", "honor", "goodwill", "blood"] as const) {
    const value = source[key];
    if (value !== undefined) delta[key] = Math.round(value * strength);
  }
  if (direct && kind === "arson" && strength >= 1) delta.arson = 1;
  return changeReputation(book, village, delta);
}

/** A deed without an identifying witness belongs only to the player's private legend. */
export const rememberSecret = (book: ReputationBook, village: string): ReputationBook =>
  changeReputation(book, village, { secrets: 1 });

export function recordDuel(
  book: ReputationBook,
  village: string,
  outcome: "win" | "lose" | "fled",
): ReputationBook {
  if (outcome === "win")
    return changeReputation(book, village, { honor: 25, terror: 10, duels: 1 });
  return changeReputation(book, village, { honor: outcome === "fled" ? -30 : -20 });
}

export const recordGift = (book: ReputationBook, village: string): ReputationBook =>
  changeReputation(book, village, { goodwill: 8 });
export const recordRelease = (book: ReputationBook, village: string): ReputationBook =>
  changeReputation(book, village, { honor: 15, blood: -5 });
/** The player felled an enemy of this village's squad at a contested border while its warriors watched. */
export const recordBorderAid = (book: ReputationBook, village: string): ReputationBook =>
  changeReputation(book, village, { honor: 6, goodwill: 6 });
export const recordTotem = (book: ReputationBook, village: string): ReputationBook =>
  changeReputation(book, village, { terror: 12, blood: 4 });

/** One reputation reward per village and game day; ordinary barter remains available afterwards. */
export function recordTrade(
  book: ReputationBook,
  village: string,
  day: number,
  offered: number,
  requested: number,
): { book: ReputationBook; gained: boolean } {
  if (reputationOf(book, village).tradeDay === day) return { book, gained: false };
  const generous = requested > 0 && offered >= requested * 1.2;
  const goodwill = Math.min(12, 3 + Math.floor(Math.max(0, requested) / 12) + (generous ? 3 : 0));
  const changed = changeReputation(book, village, { goodwill, honor: generous ? 3 : 2, trades: 1 });
  const old = reputationOf(changed, village);
  return { book: { ...changed, [village]: { ...old, tradeDay: day } }, gained: true };
}

/** Local barter requirement: goodwill reaches −20 %, blood debt reaches +40 %. */
export function barterFactor(entry: ReputationEntry): number {
  const factor =
    1 + entry.blood * (MAX_BARTER_SURCHARGE / 100) - entry.goodwill * (MAX_BARTER_DISCOUNT / 100);
  return (
    Math.round(
      Math.max(1 - MAX_BARTER_DISCOUNT, Math.min(1 + MAX_BARTER_SURCHARGE, factor)) * 100,
    ) / 100
  );
}

export function bloodWarning(blood: number): 0 | 1 | 2 | 3 {
  if (blood >= BLOOD_HOSTILE) return 3;
  if (blood >= BLOOD_PATROLS) return 2;
  if (blood >= BLOOD_SUSPICIOUS) return 1;
  return 0;
}

/** Terror adds to short-term fear for morale and duel acceptance, without replacing either axis. */
export const dreadOf = (fear: number, entry: ReputationEntry) =>
  Math.min(100, fear + entry.terror * 0.5);

export function legendTitle(entry: ReputationEntry): string {
  if (entry.secrets >= 3 && entry.blood < 30) return "Schattenjäger";
  if (entry.arson >= 2 && entry.terror >= 30) return "Aschebringer";
  if (entry.blood >= 55 && entry.terror >= 45) return "Blutfremder Schlächter";
  if (entry.duels >= 2 && entry.honor >= 35 && entry.blood < 40)
    return "Ehrfurchtgebietender Bezwinger";
  if (entry.trades >= 3 && entry.goodwill >= 30 && entry.blood < 25)
    return "Großtauscher der Wildnis";
  if (entry.blood >= BLOOD_HOSTILE) return "Geächteter Blutfremder";
  if (entry.honor >= 25) return "Geehrter Sippenfreund";
  if (entry.goodwill >= 20) return "Willkommener Tauschfreund";
  if (entry.terror >= 25) return "Gefürchteter Fremder";
  if (entry.honor <= -25) return "Verspotteter Feigling";
  return "Unbekannter Fremder";
}

/** Averages public opinion only across settlements that actually have one; private counters sum. */
export function tribeReputation(book: ReputationBook, tribe: TribeId): ReputationEntry {
  const entries = TRIBES[tribe].villages
    .map((v) => {
      const home = FOLK_HOMES[v];
      return home ? book[home.name.toLowerCase()] : undefined;
    })
    .filter((v): v is ReputationEntry => !!v);
  const result = { ...EMPTY_REPUTATION_ENTRY };
  if (!entries.length) return result;
  const publicEntries = entries.filter(
    (e) => e.terror !== 0 || e.honor !== 0 || e.goodwill !== 0 || e.blood !== 0,
  );
  for (const e of entries) {
    result.secrets = counter(result.secrets + e.secrets);
    result.arson = counter(result.arson + e.arson);
    result.duels = counter(result.duels + e.duels);
    result.trades = counter(result.trades + e.trades);
    result.tradeDay = Math.max(result.tradeDay, e.tradeDay);
  }
  for (const key of ["terror", "honor", "goodwill", "blood"] as const) {
    result[key] = publicEntries.length
      ? Math.round(publicEntries.reduce((sum, e) => sum + e[key], 0) / publicEntries.length)
      : 0;
  }
  return result;
}

/** NPCs never use `secrets`: these greetings rely on public axes alone. */
export function reputationGreeting(
  entry: ReputationEntry,
  warrior: boolean,
  seed: number,
): string | null {
  let lines: string[] = [];
  if (entry.blood >= BLOOD_HOSTILE)
    lines = warrior
      ? ["Blutschuld! Du gehörst vor unsere Speere!", "Der Blutfremde! Schlagt ihn nieder!"]
      : ["Der Schlächter! Bleib mir fern!", "Ich weiß, was du getan hast!"];
  else if (entry.blood >= BLOOD_PATROLS)
    lines = warrior
      ? ["Keinen Schritt weiter, Blutfremder.", "Wir haben von deinen Taten gehört."]
      : ["Bitte … tu uns nichts.", "Man warnt jedes Dorf vor dir."];
  else if (entry.terror >= 50)
    lines = ["Wir kennen deine Taten. Tu uns nichts.", "Der Aschebringer … bleib auf Abstand."];
  else if (entry.honor >= 40)
    lines = ["Willkommen, ehrbarer Krieger.", "Dein Sieg im Ring ist noch in aller Munde."];
  else if (entry.goodwill >= 35)
    lines = ["Der faire Tauschfreund ist zurück!", "Bei dir stimmen Maß und Ware. Willkommen!"];
  else if (entry.honor <= -30)
    lines = ["Der Feigling wagt sich zurück?", "Wir erinnern uns an deine Flucht."];
  if (!lines.length) return null;
  return lines[Math.abs(Math.floor(seed)) % lines.length] ?? null;
}

export type ReputationAxis = "terror" | "honor" | "goodwill" | "blood";
const AXES: readonly ReputationAxis[] = ["terror", "honor", "goodwill", "blood"];

/** Sets public axes outright in every settlement of one people (`null`: all peoples). Only the cheat console uses this. */
export function setTribeReputation(
  book: ReputationBook,
  tribe: TribeId | null,
  axes: Partial<Record<ReputationAxis, number>>,
): ReputationBook {
  let next = book;
  for (const id of tribe ? [tribe] : TRIBE_IDS) {
    for (const v of TRIBES[id].villages) {
      const home = FOLK_HOMES[v];
      if (!home) continue;
      const key = home.name.toLowerCase();
      const old = reputationOf(next, key);
      const delta: ReputationDelta = {};
      for (const axis of AXES) {
        const value = axes[axis];
        if (value !== undefined) delta[axis] = value - old[axis];
      }
      next = changeReputation(next, key, delta);
    }
  }
  return next;
}
