import { describe, expect, it } from "vitest";
import {
  barterFactor,
  bloodWarning,
  changeReputation,
  dreadOf,
  EMPTY_REPUTATION,
  EMPTY_REPUTATION_ENTRY,
  legendTitle,
  recordDeed,
  recordDuel,
  recordGift,
  recordRelease,
  recordTrade,
  rememberSecret,
  reputationGreeting,
  reputationOf,
  tribeReputation,
} from "@/game/reputation";
import { quoteTrade } from "@/game/trade";

const entry = (patch: Partial<typeof EMPTY_REPUTATION_ENTRY> = {}) => ({
  ...EMPTY_REPUTATION_ENTRY,
  ...patch,
});

describe("Ruf und Legende", () => {
  it("ein gesehener Mord erzeugt Terror und Blutschuld, ein Gerücht nur abgeschwächt", () => {
    const seen = recordDeed(EMPTY_REPUTATION, "0", "kill", 1, true);
    expect(reputationOf(seen, "0")).toMatchObject({ terror: 8, blood: 14, honor: -4 });
    const rumor = recordDeed(seen, "1", "kill", 0.5);
    expect(reputationOf(rumor, "1")).toMatchObject({ terror: 4, blood: 7, honor: -2 });
  });

  it("unentdeckte Gewalt bleibt eine private Legende ohne öffentliche Folgen", () => {
    let book = EMPTY_REPUTATION;
    for (let i = 0; i < 3; i++) book = rememberSecret(book, "0");
    const rep = reputationOf(book, "0");
    expect(rep).toMatchObject({ secrets: 3, terror: 0, blood: 0, goodwill: 0 });
    expect(legendTitle(rep)).toBe("Schattenjäger");
    expect(reputationGreeting(rep, true, 1)).toBeNull();
  });

  it("zwei bezeugte Brände und brutale Taten erzeugen ihre eigenen Titel", () => {
    let book = recordDeed(EMPTY_REPUTATION, "0", "arson", 1, true);
    book = recordDeed(book, "0", "arson", 1, true);
    expect(legendTitle(reputationOf(book, "0"))).toBe("Aschebringer");
    const slaughter = recordDeed(
      recordDeed(recordDeed(EMPTY_REPUTATION, "0", "execution"), "0", "execution"),
      "0",
      "execution",
    );
    expect(legendTitle(reputationOf(slaughter, "0"))).toBe("Blutfremder Schlächter");
  });

  it("Duellsiege bringen Ehre, Flucht kostet sie und zwei Siege machen einen Bezwinger", () => {
    let book = recordDuel(EMPTY_REPUTATION, "0", "win");
    book = recordDuel(book, "0", "win");
    expect(reputationOf(book, "0")).toMatchObject({ honor: 50, terror: 20, duels: 2 });
    expect(legendTitle(reputationOf(book, "0"))).toBe("Ehrfurchtgebietender Bezwinger");
    expect(reputationOf(recordDuel(book, "0", "fled"), "0").honor).toBe(20);
  });

  it("Geschenke schaffen Wohlwollen und das Freilassen eines Kriegers Ehre", () => {
    let book = recordGift(EMPTY_REPUTATION, "0");
    expect(reputationOf(book, "0").goodwill).toBe(8);
    book = recordDeed(book, "0", "capture");
    const released = reputationOf(recordRelease(book, "0"), "0");
    expect(released.honor).toBe(9);
    expect(released.blood).toBe(13);
  });

  it("ein Handelstag zählt nur einmal, ein neuer Spieltag und Großzügigkeit zählen erneut", () => {
    const first = recordTrade(EMPTY_REPUTATION, "0", 2, 24, 20);
    expect(first.gained).toBe(true);
    expect(reputationOf(first.book, "0")).toMatchObject({
      goodwill: 7,
      honor: 3,
      trades: 1,
      tradeDay: 2,
    });
    expect(recordTrade(first.book, "0", 2, 100, 1).gained).toBe(false);
    const next = recordTrade(first.book, "0", 3, 2, 2);
    expect(next.gained).toBe(true);
    expect(reputationOf(next.book, "0").trades).toBe(2);
  });

  it("drei faire Handelstage erzeugen den Titel Großtauscher", () => {
    let book = EMPTY_REPUTATION;
    for (let day = 1; day <= 3; day++) book = recordTrade(book, "0", day, 120, 100).book;
    expect(legendTitle(reputationOf(book, "0"))).toBe("Großtauscher der Wildnis");
  });

  it("Wohlwollen senkt den geforderten Tauschwert um höchstens 20 %, Blutschuld erhöht ihn um 40 %", () => {
    expect(barterFactor(entry({ goodwill: 100 }))).toBe(0.8);
    expect(barterFactor(entry({ blood: 100 }))).toBe(1.4);
    const take = { salt: 1 },
      give = { flint: 5 };
    expect(quoteTrade(give, take, "nordics").accepted).toBe(false);
    expect(quoteTrade(give, take, "nordics", false, "spring", 0.8).accepted).toBe(true);
    expect(quoteTrade({ flint: 6 }, take, "nordics", false, "spring", 1.4).accepted).toBe(false);
  });

  it("Blutschuld verschärft Wachstufen, Terror verstärkt die Moralprüfung", () => {
    expect(bloodWarning(19)).toBe(0);
    expect(bloodWarning(20)).toBe(1);
    expect(bloodWarning(40)).toBe(2);
    expect(bloodWarning(70)).toBe(3);
    expect(dreadOf(20, entry({ terror: 60 }))).toBe(50);
  });

  it("das Volksbild mittelt nur öffentliche Dorfmeinungen und summiert private Spuren", () => {
    const book = {
      velgrad: entry({ honor: 40, goodwill: 20, secrets: 2 }),
      ledenez: entry({ honor: 20, goodwill: 40, blood: 10 }),
    };
    expect(tribeReputation(book, "velka")).toMatchObject({
      honor: 30,
      goodwill: 30,
      blood: 5,
      secrets: 2,
    });
  });

  it("Rufwerte bleiben in ihren Grenzen", () => {
    const book = changeReputation(EMPTY_REPUTATION, "0", {
      terror: 999,
      honor: -999,
      goodwill: 999,
      blood: 999,
    });
    expect(reputationOf(book, "0")).toMatchObject({
      terror: 100,
      honor: -100,
      goodwill: 100,
      blood: 100,
    });
  });
});
