import { describe, expect, it } from 'vitest';
import { CHEST_FILL, PLACE_DY, fillChest, pacify, parseCheat } from '@/game/cheats';
import { VELKA_VILLAGES, CAMP_POS } from '@/game/biomes';
import { EXPLORE_COUNT, fullExploration } from '@/game/exploration';
import { changeReputation, reputationOf, setTribeReputation } from '@/game/reputation';

describe('cheat console', () => {
  it('teleports to settlements by name, and to the camp', () => {
    const velgrad = VELKA_VILLAGES[0]!;
    expect(parseCheat('tp velgrad')).toEqual({ kind: 'tp', x: velgrad.x, y: velgrad.y + PLACE_DY, place: 'Velgrad' });
    expect(parseCheat('tp Kuba Lichtung')).toMatchObject({ place: 'Kuba-Lichtung' });
    expect(parseCheat('tp oase')).toMatchObject({ place: 'Hirten-Oase' });
    expect(parseCheat('tp lager')).toMatchObject({ x: CAMP_POS.x, place: 'Lager' });
    expect(parseCheat('tp nirgendwo')).toBeNull();
    expect(parseCheat('tp 100 -20')).toEqual({ kind: 'tp', x: 100, y: -20 });
  });

  it('reveals and hides the whole map', () => {
    expect(parseCheat('karte')).toEqual({ kind: 'map', all: true });
    expect(parseCheat('karte reset')).toEqual({ kind: 'map', all: false });
    expect(fullExploration()).toHaveLength(EXPLORE_COUNT);
  });

  it('parses survival cheats', () => {
    expect(parseCheat('heal')).toEqual({ kind: 'heal' });
    expect(parseCheat('satt')).toEqual({ kind: 'fed' });
    expect(parseCheat('god')).toEqual({ kind: 'god', on: true });
    expect(parseCheat('god aus')).toEqual({ kind: 'god', on: false });
  });

  it('gives wares by German name with an amount and items without one', () => {
    expect(parseCheat('gib holz 20')).toEqual({ kind: 'give', ware: 'wood', n: 20 });
    expect(parseCheat('give salz')).toEqual({ kind: 'give', ware: 'salt', n: 1 });
    expect(parseCheat('gib wolfsfell 3')).toEqual({ kind: 'give', ware: 'wolfPelt', n: 3 });
    expect(parseCheat('gib wolfspelz')).toEqual({ kind: 'item', item: 'wolfArmor' });
    expect(parseCheat('gib speer')).toEqual({ kind: 'item', item: 'spear' });
    expect(parseCheat('gib axt')).toEqual({ kind: 'item', item: 'axe' });
    expect(parseCheat('gib holz 0')).toBeNull();
    expect(parseCheat('gib einhorn 2')).toBeNull();
  });

  it('fills the chest without ever lowering a stored amount', () => {
    expect(parseCheat('kiste voll')).toEqual({ kind: 'chest' });
    const chest = fillChest({ wood: 3, stone: 0, flint: 0, fiber: 0, berries: 90, meat: 0, cooked: 0 });
    expect(chest.wood).toBe(CHEST_FILL);
    expect(chest.berries).toBe(90);
  });

  it('sets reputation for one people or all of them', () => {
    expect(parseCheat('ruf velka 80')).toEqual({ kind: 'rep', tribe: 'velka', axes: { honor: 80, goodwill: 80 } });
    expect(parseCheat('ruf drachen furcht 60')).toEqual({ kind: 'rep', tribe: 'dragon', axes: { terror: 60 } });
    expect(parseCheat('pardon')).toEqual({ kind: 'rep', tribe: null, axes: { blood: 0 } });
    expect(parseCheat('blutschuld 90 velka')).toEqual({ kind: 'rep', tribe: 'velka', axes: { blood: 90 } });
    expect(parseCheat('ruf wenja 80')).toBeNull();
    expect(parseCheat('ruf velka laune 80')).toBeNull();

    let book = changeReputation({}, 'frostheim', { blood: 55, terror: 30 });
    book = setTribeReputation(book, 'velka', { blood: 90 });
    expect(reputationOf(book, 'velgrad').blood).toBe(90);
    expect(reputationOf(book, 'storosch').blood).toBe(90);
    expect(reputationOf(book, 'frostheim').blood).toBe(55);
    book = setTribeReputation(book, null, { blood: 0 });
    expect(reputationOf(book, 'velgrad').blood).toBe(0);
    expect(reputationOf(book, 'frostheim')).toMatchObject({ blood: 0, terror: 30 });
  });

  it('makes peace: alarms end and grudges lift, friendships stay', () => {
    expect(parseCheat('frieden')).toEqual({ kind: 'peace' });
    const rel = pacify({ village: { velgrad: -60, frostheim: 25 }, personal: { a: -10, b: 40 }, alarmUntil: { velgrad: 99_999 } });
    expect(rel).toEqual({ village: { velgrad: 0, frostheim: 25 }, personal: { a: 0, b: 40 }, alarmUntil: {} });
  });
});

describe('border feud cheats', () => {
  it('starts a feud at the nearest or a named front and jumps to contested points', async () => {
    const { parseCheat, findPlace, FRONT_DY } = await import('@/game/cheats');
    const { FRONTS } = await import('@/game/border-wars');
    expect(parseCheat('fehde')).toEqual({ kind: 'feud', front: null });
    expect(parseCheat('fehde wald')).toEqual({ kind: 'feud', front: 'wald' });
    expect(parseCheat('Fehde Yamar')).toEqual({ kind: 'feud', front: 'yamar' });
    expect(parseCheat('fehde mond')).toBeNull();
    expect(findPlace('grenzstein')).toEqual({ name: FRONTS.yamar.name, x: FRONTS.yamar.x, y: FRONTS.yamar.y + FRONT_DY });
    expect(findPlace('Schädelpfad')?.name).toBe('Schädelpfad');
    expect(findPlace('velgrad')?.name).toBe('Velgrad');
  });
});
