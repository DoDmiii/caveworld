import { describe, it, expect, beforeEach } from 'vitest';
import { SAVE_KEY, loadSave, saveGame, clearSave, blockSaving, type GameSave } from '@/game/save';
import { EXPLORE_COUNT, initialExploration, revealAround, cellAt } from '@/game/exploration';

const game: GameSave = {
  x: 1000, y: 610, health: 80, stamina: 60, hunger: 55, warmth: 70, clock: 1500, berries: 2, meat: 1, cooked: 0,
  stock: { wood: 3, stone: 1, flint: 0, fiber: 1 }, xp: 120, owned: ['axe', 'club'],
  stumps: [{ x: 790, y: 770, dir: 3 }], minedRocks: [[800, 610]], pickedBerries: [0, 4],
  lootedHouses: ['Frostheim:0'], jerky: 0, structures: [], traps: [],
  captives: [],
  chest: { wood: 5, stone: 0, flint: 1, fiber: 0, berries: 2, meat: 0, cooked: 1 },
  relationships: { village: { frostheim: 15 }, personal: {}, alarmUntil: {} },
};

beforeEach(() => localStorage.clear());

describe('save', () => {
  it('round-trips a fully explored world through a world write and a HUD write', () => {
    const explored = Array.from({ length: EXPLORE_COUNT }, (_, i) => i);
    expect(saveGame({ game: { ...game, explored } })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 0 } })).toBe(true);
    expect(loadSave()?.game?.explored).toEqual(explored);
  });
  it('old saves start with home knowledge and keep newly discovered regions after HUD writes', () => {
    expect(saveGame({ game })).toBe(true);
    const old = loadSave()!.game!;
    expect(old.explored).toBeUndefined();
    const explored = revealAround(old.explored ?? initialExploration(), -1750, -950);
    expect(saveGame({ game: { ...old, explored: [...explored] } })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 0 } })).toBe(true);
    expect(loadSave()?.game?.explored).toContain(cellAt(-1750, -950));
  });
  it('retains Velka fires at the highest appended home through world and HUD writes', () => {
    const fires = { 'velka:4:0': { litAt: 300, owner: 'velka' as const, village: 22 }, 'Frostheim:0': { litAt: 100, owner: 'nordic' as const, village: 0 } };
    expect(saveGame({ game: { ...game, fires, hut: 'velka:1:0' } })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 0 } })).toBe(true);
    expect(loadSave()?.game?.fires).toEqual(fires);
    expect(loadSave()?.game?.hut).toBe('velka:1:0');
    expect(saveGame({ game })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 1 } })).toBe(true);
    expect(loadSave()?.game).toEqual(game);
  });

  it('retains every reputation axis and private legend through world and HUD writes', () => {
    const reputation = {
      frostheim: { terror: 100, honor: -100, goodwill: 100, blood: 100, secrets: 999999, arson: 999999, duels: 999999, trades: 999999, tradeDay: 10000 },
      velgrad: { terror: 12, honor: 40, goodwill: 8, blood: 0, secrets: 0, arson: 1, duels: 1, trades: 1, tradeDay: 3 },
    };
    expect(saveGame({ game: { ...game, reputation } })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 0 } })).toBe(true);
    expect(loadSave()?.game?.reputation).toEqual(reputation);
  });

  it('loads old saves without reputation and defaults newly introduced entry fields', () => {
    expect(loadSave()?.game?.reputation).toBeUndefined();
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: { ...game, reputation: { frostheim: { blood: 20 } } } }));
    expect(loadSave()?.game?.reputation?.['frostheim']).toEqual({ terror: 0, honor: 0, goodwill: 0, blood: 20, secrets: 0, arson: 0, duels: 0, trades: 0, tradeDay: -1 });
  });

  it('retains capped corpse hits through world and HUD writes, and accepts old corpses', () => {
    const fighters = [{ id: 'nordic-m0', hp: 0, phase: 'dead' as const, x: 1000, y: 620, facing: 2, deathClock: 100, corpseHits: 8 }];
    expect(saveGame({ game: { ...game, fighters } })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 0 } })).toBe(true);
    expect(loadSave()?.game?.fighters).toEqual(fighters);
    const { corpseHits: _hits, ...old } = fighters[0]!;
    expect(saveGame({ game: { ...game, fighters: [old] } })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 1 } })).toBe(true);
    expect(loadSave()?.game?.fighters).toEqual([old]);
  });
  it('keeps regional wares, meat batches and depleted village stock through world and HUD writes', () => {
    const next: GameSave = {
      ...game,
      wares: { salt: 999999, rice: 12, poison: 4, carrion: 2, salted: 8, smokedFish: 5 },
      foodBatches: [{ amount: 1, acquired: 100 }, { amount: 500, acquired: 1500 }],
      trade: { '4': { day: 2, goods: { salt: 0, pigment: 1 } } },
      supply: { mood: 100, day: 10000 },
    };
    expect(saveGame({ game: next })).toBe(true);
    expect(saveGame({ ui: { hotbar: [null, null, null], hand: 'none', active: 0 } })).toBe(true);
    expect(loadSave()?.game).toEqual(next);
  });
  it('accepts old saves without trade or freshness fields', () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game }));
    const loaded = loadSave()?.game;
    expect(loaded?.wares).toBeUndefined();
    expect(loaded?.foodBatches).toBeUndefined();
    expect(loaded?.trade).toBeUndefined();
    expect(loaded?.supply).toBeUndefined();
  });
  it('keeps Afrikaans notebook progress, household and reused identities independent on reload', () => {
    const lore = { afrikaans: { met: 1, contact: 4 }, aruun: { met: 1, contact: 0 } };
    const profiles = { 'jungle-m0': { trust: 70, skills: { hunt: 3, tough: 5, gather: 1, watch: 4, fire: 2 } }, 'jungle-m0-s': { trust: 5, skills: { hunt: 5, tough: 4, gather: 1, watch: 4, fire: 1 } } };
    expect(saveGame({ game: { ...game, lore, profiles, hut: 'Kuba-Lichtung:0' } })).toBe(true);
    expect(loadSave()?.game?.lore).toEqual(lore);
    expect(loadSave()?.game?.profiles).toEqual(profiles);
    expect(loadSave()?.game?.hut).toBe('Kuba-Lichtung:0');
  });
  it('bewahrt unbekannte und bereits gefundene Hüttenleichen nach dem Neuladen', () => {
    const hiddenBodies = [{ id: 'aruun-m0', hut: 'Rabenhain:1', x: 240, y: 172, found: false }, { id: 'aruun-m0-k', hut: 'Knochenufer:1', x: 210, y: 170, found: true }];
    expect(saveGame({ game: { ...game, hiddenBodies } })).toBe(true);
    expect(loadSave()?.game?.hiddenBodies).toEqual(hiddenBodies);
  });
  it('keeps reused Aruun identities and outcomes separate after reload', () => {
    const profiles = {
      'aruun-m0': { trust: 77, skills: { hunt: 1, tough: 3, gather: 2, watch: 4, fire: 5 } },
      'aruun-m0-k': { trust: 12, skills: { hunt: 3, tough: 5, gather: 1, watch: 4, fire: 1 } },
    };
    const fighters = [{ id: 'aruun-m0-k', hp: 0, phase: 'dead' as const, x: 2137, y: 1590, facing: 2 }];
    expect(saveGame({ game: { ...game, profiles, fighters, hut: 'Rabenhain:1' } })).toBe(true);
    expect(loadSave()?.game?.profiles).toEqual(profiles);
    expect(loadSave()?.game?.fighters).toEqual(fighters);
    expect(loadSave()?.game?.hut).toBe('Rabenhain:1');
  });
  it('retains a headless corpse and its own detached head after reload', () => {
    const fighters = [{ id: 'nordic-w0', hp: 0, phase: 'dead' as const, x: 1018, y: 610, facing: 2, beheaded: true, headPosition: { x: 1040, y: 616 } }];
    expect(saveGame({ game: { ...game, fighters } })).toBe(true);
    expect(loadSave()?.game?.fighters).toEqual(fighters);
  });
  it('retains a finisher rumor carried by an escaped witness', () => {
    const rumors = { rumors: [{ id: 'finisher@1500', kind: 'finisher' as const, origin: 'frostheim', bornAt: 1500, reached: ['frostheim'] }] };
    expect(saveGame({ game: { ...game, rumors } })).toBe(true);
    expect(loadSave()?.game?.rumors).toEqual(rumors);
  });
  it('retains notebook progress for foreign tribes', () => {
    const lore = { nordics: { met: 1, contact: 4 }, dragon: { met: 1, contact: 1, champion: true } };
    expect(saveGame({ game: { ...game, lore } })).toBe(true);
    expect(loadSave()?.game?.lore).toEqual(lore);
  });
  it('speichert Aruun-Wissen unabhängig von den anderen Völkern', () => {
    const lore = { aruun: { met: 2, contact: 4 }, nordics: { met: 1, contact: 0 }, oshkora: { met: 1, contact: 2 } };
    expect(saveGame({ game: { ...game, lore } })).toBe(true);
    expect(loadSave()?.game?.lore).toEqual(lore);
  });
  it('retains horn, drum and manual alarm across reload', () => {
    const next = { ...game, owned: [...game.owned, 'horn' as const], structures: [{id:'drum',kind:'drum' as const,x:1000,y:750,dir:0,meat:[]}], signals: {manualAlarm:true,hornReadyAt:1600} };
    expect(saveGame({game:next})).toBe(true);
    expect(loadSave()?.game).toEqual(next);
  });
  it('retains cave location, finite deposits, paintings, upgrades and cave buildings', () => {
    const caves = { current: 'ice' as const, mined: ['ice:0'], paintings: ['lion' as const], obsidian: 2, pigment: 4, sharpened: true, builds: { ice: [{ id: 'fire-1', kind: 'fire' as const, x: 320, y: 480 }] } };
    expect(saveGame({ game: { ...game, caves } })).toBe(true);
    expect(loadSave()?.game?.caves).toEqual(caves);
  });
  it('speichert persönliche Vertrauensbedingungen und Nachtwache ohne erneute Belohnung', () => {
    const trustProgress = { 'nordic-m0': { done: ['weapon'], since: 504, peacefulSince: 504, trades: 0, watch: 120 } };
    expect(saveGame({ game: { ...game, trustProgress } })).toBe(true);
    expect(loadSave()?.game?.trustProgress).toEqual(trustProgress);
  });
  it('speichert Sippenbeziehungen und abgeschlossene Lagergespräche', () => {
    const campSocial = { bonds: { 'nuka:tamo': -5 }, resolved: { 'hunters-gatherers': 1 } };
    expect(saveGame({ game: { ...game, campSocial } })).toBe(true);
    expect(loadSave()?.game?.campSocial).toEqual(campSocial);
  });
  it('retains per-person trust and five skill levels across reloads', () => {
    const profiles = { 'nordic-m0': { trust: 76, skills: { hunt: 3, tough: 3, gather: 1, watch: 5, fire: 1 } } };
    expect(saveGame({ game: { ...game, profiles } })).toBe(true);
    expect(loadSave()?.game?.profiles).toEqual(profiles);
  });
  it('loads older saves without NPC profiles without changing existing game data', () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game }));
    expect(loadSave()?.game).toEqual(game);
  });
  it('Phase 0 loads version-1 village, household and lore identities without migration', () => {
    const old = { ...game, hut: 'Nebelwacht:2', captives: [{ id: 'desert-w0', state: 'bound' as const, x: 420, y: 3000 }], lore: { oshkora: { met: 1, contact: 0 }, aruun: { met: 1, contact: 4 } } };
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: old }));
    expect(loadSave()?.game).toEqual(old);
    expect(saveGame({ game: old })).toBe(true);
    expect(loadSave()?.v).toBe(1);
    expect(loadSave()?.game).toEqual(old);
  });
  it('rejects trust outside 0–100', () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: { ...game, profiles: { 'nordic-m0': { trust: 101, skills: { hunt: 3, tough: 3, gather: 1, watch: 5, fire: 1 } } } } }));
    expect(loadSave()).toBeNull();
  });
  it('rejects skills outside levels 1–5', () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: { ...game, profiles: { 'nordic-m0': { trust: 50, skills: { hunt: 6, tough: 3, gather: 1, watch: 5, fire: 1 } } } } }));
    expect(loadSave()).toBeNull();
  });
  it('retains following and waiting companions with their positions', () => {
    const next: GameSave = { ...game, companions: [{ id: 'ally-0', mode: 'follow', x: 950, y: 850 }, { id: 'ally-1', mode: 'wait', x: 900, y: 900 }] };
    expect(saveGame({ game: next })).toBe(true);
    expect(loadSave()?.game?.companions).toEqual(next.companions);
  });
  it('retains injured and downed companion health', () => {
    const allies = [{ id: 'ally-0', hp: 18, downMs: 0 }, { id: 'ally-1', hp: 0, downMs: 4000 }];
    expect(saveGame({ game: { ...game, allies } })).toBe(true);
    expect(loadSave()?.game?.allies).toEqual(allies);
  });
  it('retains the Steinkeil and finished enemies across reload', () => {
    const next = { ...game, owned: ['axe', 'wedge'] as GameSave['owned'], fighters: [{ id: 'nordic-m2-f', hp: 0, phase: 'dead' as const, x: 200, y: -700, facing: 2 }] };
    expect(saveGame({ game: next })).toBe(true);
    expect(loadSave()?.game).toEqual(next);
  });
  it('stellte Fallen überleben das Speichern und Laden', () => {
    const traps = [{ id: 't100_200', kind: 'snare' as const, x: 100, y: 200, uses: 2, meat: 1 }];
    expect(saveGame({ game: { ...game, traps } })).toBe(true);
    expect(loadSave()?.game?.traps).toEqual(traps);
  });
  it('ältere Spielstände ohne Fallen laden mit leerer Fallenliste', () => {
    const { traps: _t, ...old } = game;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: old }));
    expect(loadSave()?.game?.traps).toEqual([]);
  });
  it('eine laufende Grenzfehde mit Beute überlebt Welt- und HUD-Speichern; alte Spielstände laden ohne sie', () => {
    const border = { next: { yamar: 9_000_000, wald: 5000 }, holder: { yamar: 1 }, wins: { yamar: [2, 7] as [number, number] },
      active: { front: 'wald' as const, phase: 'hold' as const, until: 6000, villages: [7, 14] as [number, number], falls: [3, 1] as [number, number], aid: [0, 3] as [number, number], winner: 1 as const },
      spoils: { front: 'wald' as const, until: 6500, n: 6, x: 2440, y: 2200 } };
    expect(saveGame({ game: { ...game, border } })).toBe(true);
    saveGame({ ui: { hotbar: ['axe', null, null], hand: 'axe', active: 1 } });
    expect(loadSave()?.game?.border).toEqual(border);
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game }));
    expect(loadSave()?.game?.border).toBeUndefined();
    expect(loadSave()?.game?.clock).toBe(game.clock);
  });
  it('ohne Spielstand gibt es null', () => { expect(loadSave()).toBeNull(); });

  it('speichert und lädt unverändert', () => {
    expect(saveGame({ game })).toBe(true);
    expect(loadSave()?.game).toEqual(game);
  });

  it('game und ui überschreiben sich nicht gegenseitig', () => {
    saveGame({ game });
    saveGame({ ui: { hotbar: ['axe', null, null], hand: 'axe', active: 1 } });
    const s = loadSave();
    expect(s?.game).toEqual(game);
    expect(s?.ui?.hand).toBe('axe');
  });

  it('ältere Spielstände ohne Hunger, Wärme und Uhr laden mit Standardwerten', () => {
    const { hunger: _h, warmth: _w, clock: _c, ...old } = game;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: old }));
    const g = loadSave()?.game;
    expect(g?.hunger).toBe(100); expect(g?.warmth).toBe(100); expect(g?.clock).toBe(504);
  });

  it('kaputtes JSON wird ignoriert', () => {
    localStorage.setItem(SAVE_KEY, '{kaputt');
    expect(loadSave()).toBeNull();
  });

  it('ältere Spielstände ohne Dorfbeute bleiben kompatibel', () => {
    const { lootedHouses: _l, ...old } = game;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: old }));
    expect(loadSave()?.game?.lootedHouses).toEqual([]);
  });

  it('ältere Spielstände ohne Vorratskiste laden mit leerer Kiste', () => {
    const { chest: _ch, ...old } = game;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, savedAt: 1, game: old }));
    const g = loadSave()?.game;
    expect(g?.chest).toEqual({ wood: 0, stone: 0, flint: 0, fiber: 0, berries: 0, meat: 0, cooked: 0 });
  });

  it('der Kisteninhalt überlebt das Speichern und Laden', () => {
    expect(saveGame({ game })).toBe(true);
    expect(loadSave()?.game?.chest).toEqual(game.chest);
  });

  it('unplausible Werte werden abgelehnt und als Backup behalten', () => {
    const bad = JSON.stringify({ v: 1, savedAt: 1, game: { ...game, health: 9999 } });
    localStorage.setItem(SAVE_KEY, bad);
    expect(loadSave()).toBeNull();
    expect(localStorage.getItem(`${SAVE_KEY}:backup`)).toBe(bad);
  });

  it('clearSave löscht den Spielstand', () => {
    saveGame({ game });
    clearSave();
    expect(loadSave()).toBeNull();
  });

  it('blockSaving verhindert weitere Schreibzugriffe (zuletzt testen, Modulzustand bleibt)', () => {
    blockSaving();
    expect(saveGame({ game })).toBe(false);
    expect(loadSave()).toBeNull();
  });
});
