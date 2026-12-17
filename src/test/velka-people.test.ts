import { describe, expect, it } from 'vitest';
import { VELKA_PEOPLE, VELKA_COUPLES, VELKA_RESIDENT_HUTS, VELKA_PEOPLE_HOME, velkaVillage, velkaOrigin } from '@/game/velka-people';
import { VELKA_HOME, VELKA_HOUSES, VELKA_PROPS, VELKA_WALL_BLOCKS, VELKA_SITES } from '@/game/velka-villages';
import { NORDIC_FOLK, isWarrior, hasDeath } from '@/game/nordic-folk';
import { FLAMMABLE_HOUSES } from '@/game/fire-art';
import { assignResidents } from '@/game/hut-residents';
import { getProfile } from '@/game/profiles';
import { COUPLES } from '@/game/partners';
import { ADULT_WOMEN } from '@/game/bonding';
import { fightingStyle } from '@/game/combat';
import { companionWeapon } from '@/game/companions';
import { hutOptions, furnishHut, styleOf } from '@/game/interiors';
import { villageTribe } from '@/game/tribe-registry';
import { sexOf } from '@/game/gender';
import { tribeOf, hairFor, foreignTraits, advanceDay, EMPTY_REPRO, conceive } from '@/game/reproduction';
import { childLook, childPoseFrame } from '@/game/children';

describe('Velka inhabitants', () => {
  it('settles all five places: ten in Velgrad, six each in Ledenez and Zorjana, two per outpost', () => {
    expect(VELKA_PEOPLE_HOME).toBe(VELKA_HOME);
    expect([0, 1, 2, 3, 4].map(s => VELKA_PEOPLE.filter(p => p.site === s).length)).toEqual([10, 6, 6, 2, 2]);
    expect(new Set(VELKA_PEOPLE.map(p => p.id)).size).toBe(26);
    expect(new Set(VELKA_PEOPLE.map(p => p.name)).size).toBe(26);
    expect(new Set(VELKA_PEOPLE.map(p => p.look)).size).toBe(10);
    for (const p of VELKA_PEOPLE) { expect(villageTribe(velkaVillage(p))).toBe('velka'); expect(velkaOrigin(p)).toBe(VELKA_SITES[p.site]!.name); }
  });
  it('arms axe and spear men with the weapon drawn in their look; women and the staff elder stay unarmed', () => {
    for (const p of VELKA_PEOPLE) {
      const t = NORDIC_FOLK.find(t => t.id === p.id)!;
      expect(t.tex).toBe(p.look);
      expect(getProfile(p.id)?.name).toBe(p.name);
      expect(tribeOf(p.id)).toBe('velka');
      expect(sexOf(p.id)).toBe(p.female ? 'f' : 'm');
      expect(hasDeath(t)).toBe(true);
      const elder = p.look === 'velka-m2';
      expect(isWarrior(t)).toBe(!p.female && !elder);
      if (/velka-m[345]/.test(p.look)) { expect(fightingStyle(p.look)).toBe('spear'); expect(companionWeapon(p.id)).toBe('spear'); }
      if (/velka-m[01]/.test(p.look)) { expect(fightingStyle(p.look)).toBe('melee'); expect(companionWeapon(p.id)).toBe('axe'); }
      // A jealous partner must be able to fight his duel.
      if (elder) expect(Object.values(VELKA_COUPLES)).not.toContain(p.id);
    }
  });
  it('keeps couples under one roof with a bed for everyone', () => {
    expect(Object.keys(VELKA_COUPLES).length).toBe(11);
    const assigned = assignResidents(FLAMMABLE_HOUSES, VELKA_PEOPLE.map(p => ({ id: p.id, home: velkaVillage(p), hut: VELKA_RESIDENT_HUTS[p.id] ?? '' })));
    expect(assigned).toEqual(VELKA_RESIDENT_HUTS);
    for (const [w, m] of Object.entries(VELKA_COUPLES)) { expect(COUPLES[w]).toBe(m); expect(assigned[w]).toBe(assigned[m]); expect(ADULT_WOMEN.has(w)).toBe(true); }
    for (const id of new Set(Object.values(VELKA_RESIDENT_HUTS))) {
      expect(VELKA_HOUSES.some(h => h.id === id)).toBe(true);
      const beds = furnishHut(id, styleOf('velka'), hutOptions(id, 'velka', false)).filter(i => i.kind === 'bed').length;
      expect(beds).toBeGreaterThanOrEqual(VELKA_PEOPLE.filter(p => VELKA_RESIDENT_HUTS[p.id] === id).length);
    }
  });
  it('lets nobody start inside a house, prop or palisade', () => {
    const size: Record<string, number> = { hall: 80, hut: 64, idol: 48, sled: 40, rack: 32 };
    const h = (key: string) => size[key.split('-')[1]!]!;
    const boxes = [
      ...VELKA_HOUSES.map(p => ({ x0: p.x - p.bw / 2, x1: p.x + p.bw / 2, y0: p.y + 3, y1: p.y + 3 + p.bh })),
      ...VELKA_PROPS.map(p => ({ x0: p.x - p.bw / 2, x1: p.x + p.bw / 2, y0: p.y + h(p.key) / 2 - 4 - p.bh, y1: p.y + h(p.key) / 2 - 4 })),
      ...VELKA_WALL_BLOCKS.map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.h / 2, y1: b.y + b.h / 2 })),
    ];
    for (const p of VELKA_PEOPLE) {
      const t = NORDIC_FOLK.find(t => t.id === p.id)!, me = { x0: t.x - 7, x1: t.x + 7, y0: t.y + 5, y1: t.y + 16 };
      expect(boxes.filter(b => b.x0 < me.x1 && b.x1 > me.x0 && b.y0 < me.y1 && b.y1 > me.y0), p.id).toEqual([]);
    }
  });
  it('gives black-haired local children the Velka looks, and Wenja blood shows in hair and eyes', () => {
    expect(hairFor('velka-w0', 'velka-m0')).toBe('schwarz');
    expect(foreignTraits({ mother: 'velka-w0', father: 'velka-m0', social: 'velka-m0' })).toEqual([]);
    expect(foreignTraits({ mother: 'velka-w0', father: 'player', social: 'velka-m0' })).toEqual(['hair', 'eyes']);
    const born = advanceDay(conceive(EMPTY_REPRO, 'velka-w0', 'velka-m0', 'velka-m0', 0, 0), 3, {}, () => 1).births[0]?.child;
    expect(born?.name).toBe('Mirko');
    expect(born && childLook(born)).toBe('velka-boy');
    expect(childLook({ mother: 'velka-w3-l', father: 'player', hair: 'dunkel', name: 'Zora', girl: true })).toBe('velka-girl');
  });
  it('uses the uploaded kneel, bound and sleep rows only for looks that have them', () => {
    expect(childPoseFrame('velka-boy', 'kneel', 2)).toBe(138);
    expect(childPoseFrame('afrikaans-girl', 'bound', 7)).toBe(151);
    expect(childPoseFrame('velka-girl', 'sleep', 5)).toBe(152);
    expect(childPoseFrame('oshkora-boy', 'kneel', 2)).toBeUndefined();
  });
});
