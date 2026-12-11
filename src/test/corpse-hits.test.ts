import { describe, it, expect } from 'vitest';
import { corpseHit, corpsePoolScale, corpseWitnesses, inCorpseCone } from '@/game/corpse-hits';
import { SKULL_DECAY_MINUTES } from '@/game/decay';
import type { Observer } from '@/game/events';

describe('corpse hits', () => {
  it('bleeds only before decay, including animal carcasses', () => {
    expect(corpseHit(0, 100, 100 + SKULL_DECAY_MINUTES - 1)).toEqual({ fresh: true, hits: 1 });
    expect(corpseHit(2, 100, 100 + SKULL_DECAY_MINUTES)).toEqual({ fresh: false, hits: 2 });
  });
  it('adds 25 percent original area per blow, never exceeding twice the area', () => {
    expect(corpsePoolScale(1) ** 2).toBeCloseTo(1.25);
    expect(corpsePoolScale(100) ** 2).toBeCloseTo(2);
    expect(corpseHit(8, 0, 1).hits).toBe(8);
  });
  it('accepts nearby corpses in front, not behind or out of weapon reach', () => {
    expect(inCorpseCone(20, 0, 0, 0, 1, 0, 24)).toBe(true);
    expect(inCorpseCone(-20, 0, 0, 0, 1, 0, 24)).toBe(false);
    expect(inCorpseCone(30, 0, 0, 0, 1, 0, 24)).toBe(false);
  });
  const observers: Observer[] = [
    { id: 'guard', village: 'home', x: 10, y: 0, role: 'guard' },
    { id: 'civilian', village: 'home', x: 20, y: 0, role: 'villager' },
    { id: 'companion', village: 'home', x: 30, y: 0, role: 'guard' },
  ];
  it('makes kin warriors hostile, civilians shocked and kin companions uneasy', () => {
    expect(corpseWitnesses(0, 0, false, false, 'home', observers, new Set(['companion'])).map(r => r.reaction)).toEqual(['hostile', 'shock', 'uneasy']);
  });
  it('excludes blocked, sleeping, bound and distant witnesses', () => {
    expect(corpseWitnesses(0, 0, false, false, 'home', observers, new Set(), () => true)).toEqual([]);
    expect(corpseWitnesses(0, 0, true, false, 'home', [{ ...observers[0]!, asleep: true }, { ...observers[1]!, bound: true }, { ...observers[2]!, x: 200 }], new Set())).toEqual([]);
  });
  it('does not make warriors hostile over an animal or foreign corpse', () => {
    expect(corpseWitnesses(0, 0, false, false, undefined, observers, new Set(['companion'])).map(r => r.reaction)).toEqual(['shock', 'shock', 'none']);
  });
});