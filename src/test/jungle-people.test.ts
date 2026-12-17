import { describe, expect, it } from 'vitest';
import { JUNGLE_PEOPLE, JUNGLE_COUPLES, JUNGLE_RESIDENT_HUTS } from '@/game/jungle-people';
import { NORDIC_FOLK, isWarrior } from '@/game/nordic-folk';
import { FLAMMABLE_HOUSES } from '@/game/fire-art';
import { assignResidents } from '@/game/hut-residents';
import { getProfile } from '@/game/profiles';
import { COUPLES } from '@/game/partners';
import { ADULT_WOMEN } from '@/game/bonding';
import { fightingStyle } from '@/game/combat';
import { companionWeapon } from '@/game/companions';
import { hutOptions, furnishHut } from '@/game/interiors';
import { knowledgeOf, recordLore, restoreLore, EMPTY_LORE, entryView } from '@/game/lore';
import { tribeOf, hairFor, foreignTraits, advanceDay, EMPTY_REPRO, conceive } from '@/game/reproduction';
import { childLook } from '@/game/children';

describe('Afrikaans inhabitants', () => {
  it('restores the new culture and all existing culture counters in the world', () => {
    const saved = { afrikaans: { met: 2, contact: 4 }, aruun: { met: 1, contact: 0 } };
    const restored = restoreLore(saved);
    expect(knowledgeOf(restored, 'afrikaans')).toBe(3);
    expect(knowledgeOf(restored, 'aruun')).toBe(1);
    expect(restored).toEqual(saved);
    expect(restored.afrikaans).not.toBe(saved.afrikaans);
  });
  it('fills Kuba with six, Simbani with four, Mosi with three and Zambe with two adults', () => {
    expect([14, 16, 15, 17].map(v => JUNGLE_PEOPLE.filter(p => p.village === v).length)).toEqual([6, 4, 3, 2]);
    expect(new Set(JUNGLE_PEOPLE.map(p => p.id)).size).toBe(15);
    expect(new Set(JUNGLE_PEOPLE.map(p => p.look)).size).toBe(6);
  });
  it('uses their own culture and uploaded spear looks for all male combatants', () => {
    for (const p of JUNGLE_PEOPLE) {
      const t = NORDIC_FOLK.find(t => t.id === p.id);
      expect(t?.tex).toBe(p.look);
      expect(t && isWarrior(t)).toBe(!p.female);
      expect(getProfile(p.id)?.name).toBe(p.name);
      expect(tribeOf(p.id)).toBe('afrikaans');
      if (!p.female) { expect(fightingStyle(p.look)).toBe('spear'); expect(companionWeapon(p.id)).toBe('spear'); }
    }
  });
  it('assigns the agreed paired households, retaining Bakari as single', () => {
    expect(Object.keys(JUNGLE_COUPLES).length).toBe(7);
    const assigned = assignResidents(FLAMMABLE_HOUSES, JUNGLE_PEOPLE.map(p => ({ id: p.id, home: p.village, hut: JUNGLE_RESIDENT_HUTS[p.id] ?? '' })));
    expect(assigned).toEqual(JUNGLE_RESIDENT_HUTS);
    expect(assigned['jungle-m0']).toBe('Kuba-Lichtung:0');
    expect(assigned['jungle-m1-m']).toBe('Mosi-Ufer:2');
    for (const [w, m] of Object.entries(JUNGLE_COUPLES)) {
      expect(COUPLES[w]).toBe(m); expect(assigned[w]).toBe(assigned[m]); expect(ADULT_WOMEN.has(w)).toBe(true);
    }
    expect(Object.values(JUNGLE_COUPLES)).not.toContain('jungle-m1-m');
  });
  it('provides an actual bed for each household member', () => {
    for (const id of new Set(Object.values(JUNGLE_RESIDENT_HUTS))) {
      const items = furnishHut(id, 'wenja', hutOptions(id, 'jungle', false));
      expect(items.filter(i => i.kind === 'bed').length).toBeGreaterThanOrEqual(JUNGLE_PEOPLE.filter(p => JUNGLE_RESIDENT_HUTS[p.id] === id).length);
    }
  });
  it('unlocks encounter, contact and full lore independently of the Aruun', () => {
    let state = recordLore(EMPTY_LORE, 'afrikaans', 'met').state;
    expect(knowledgeOf(state, 'afrikaans')).toBe(1);
    expect(entryView(state, 'afrikaans').sections.map(s => s.level)).toEqual([1]);
    state = recordLore(state, 'afrikaans', 'contact').state;
    expect(knowledgeOf(state, 'afrikaans')).toBe(2);
    for (let i = 0; i < 3; i++) state = recordLore(state, 'afrikaans', 'contact').state;
    expect(knowledgeOf(state, 'afrikaans')).toBe(3);
    expect(knowledgeOf(state, 'aruun')).toBe(0);
  });
  it('keeps dark local offspring and shows them with their own uploaded child looks', () => {
    expect(hairFor('jungle-w0', 'jungle-m1')).toBe('dunkel');
    expect(foreignTraits({ mother: 'jungle-w0', father: 'jungle-m1', social: 'jungle-m1' })).toEqual([]);
    expect(foreignTraits({ mother: 'jungle-w0', father: 'player', social: 'jungle-m1' })).toEqual(['skin', 'eyes']);
    const pregnancy = conceive(EMPTY_REPRO, 'jungle-w0', 'jungle-m1', 'jungle-m1', 0, 0);
    const born = advanceDay(pregnancy, 3, {}, () => 1).births[0]?.child;
    expect(born?.name).toBe('Kito');
    expect(born && childLook(born)).toBe('afrikaans-boy');
    expect(childLook({ mother: 'jungle-w1', father: 'player', hair: 'dunkel', name: 'Lela', girl: true })).toBe('afrikaans-girl');
  });
});
