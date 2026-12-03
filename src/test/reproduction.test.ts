import { describe, it, expect } from 'vitest';
import { EMPTY_REPRO, conceive, advanceDay, birthSuspicion, childAppearanceText, foreignTraitLabel, hairFor, looksForeign, reproLabels, PLAYER } from '@/game/reproduction';

describe('reproduction', () => {
  it('keeps Aruun births distinct from blond Nordic families', () => {
    expect(hairFor('aruun-w0', 'aruun-m0')).toBe('dunkel');
    const s = { ...conceive(EMPTY_REPRO, 'aruun-w0', 'aruun-m0', 'aruun-m0', 1, 0), day: 1 };
    const birth = advanceDay(s, 4, {}, () => 1).births[0];
    expect(birth?.child.name).toBe('Tuu');
    expect(birth?.child.mother).toBe('aruun-w0');
    expect(birth?.child.hair).toBe('dunkel');
    expect(birth?.foreign).toBe(false);
  });
  it('nordic children are blond, player children dark', () => {
    expect(hairFor('nordic-w1', 'nordic-m2')).toBe('blond');
    expect(hairFor('nordic-w1', PLAYER)).toBe('dunkel');
  });
  it('conceives at under 50 % roll only', () => {
    expect(conceive(EMPTY_REPRO, 'w', PLAYER, 'm', 1, 0.6).pregnant['w']).toBeUndefined();
    expect(conceive(EMPTY_REPRO, 'w', PLAYER, 'm', 1, 0.4).pregnant['w']?.father).toBe(PLAYER);
  });
  it('is born after 3 days as cuckoo', () => {
    let s = { ...conceive(EMPTY_REPRO, 'nordic-w1', PLAYER, 'nordic-m2', 1, 0), day: 1 };
    expect(advanceDay(s, 3, {}, () => 1).births).toHaveLength(0);
    const r = advanceDay(s, 4, {}, () => 1);
    expect(r.births[0]?.cuckoo).toBe(true);
    expect(r.births[0]?.foreign).toBe(true);
    expect(r.state.pregnant['nordic-w1']).toBeUndefined();
  });
  it('an Oshkora cuckoo child has visibly pale skin and raises the same birth suspicion', () => {
    const s = { ...conceive(EMPTY_REPRO, 'desert-w0', PLAYER, 'desert-m0', 1, 0), day: 1 };
    const result = advanceDay(s, 4, {}, () => 1), birth = result.births[0];
    expect(birth?.foreign).toBe(true);
    expect(birth && childAppearanceText(birth.child)).toBe('auffällig heller Haut und dunklen Locken');
    expect(birth && foreignTraitLabel(birth.child)).toBe('die auffällig helle Haut');
    expect(reproLabels(result.state, 'desert-w0', 4, id => id)[0]).toBe('Mutter von Haddar (neugeboren, mit auffällig heller Haut und dunklen Locken) · dein Kind');
    expect(birth && birthSuspicion(birth, 0)).toEqual({ suspicion: 70, exposed: false });
    expect(birth && birthSuspicion(birth, 50)).toEqual({ suspicion: 100, exposed: true });
  });
  it('an Aruun cuckoo child has grey instead of luminous blue eyes and raises suspicion', () => {
    const s = { ...conceive(EMPTY_REPRO, 'aruun-w0', PLAYER, 'aruun-m0', 1, 0), day: 1 };
    const result = advanceDay(s, 4, {}, () => 1), birth = result.births[0];
    expect(birth?.foreign).toBe(true);
    expect(birth && childAppearanceText(birth.child)).toBe('fremden, grauen Augen und dunklen Locken');
    expect(birth && foreignTraitLabel(birth.child)).toBe('die fremden, grauen Augen');
    expect(reproLabels(result.state, 'aruun-w0', 4, id => id)[0]).toBe('Mutter von Tuu (neugeboren, mit fremden, grauen Augen und dunklen Locken) · dein Kind');
    expect(birth && birthSuspicion(birth, 0)).toEqual({ suspicion: 70, exposed: false });
    expect(birth && birthSuspicion(birth, 50)).toEqual({ suspicion: 100, exposed: true });
  });
  it('ordinary Oshkora and Aruun couple children do not look foreign', () => {
    expect(looksForeign({ mother: 'desert-w0', father: 'desert-m0', social: 'desert-m0' })).toBe(false);
    expect(looksForeign({ mother: 'aruun-w0', father: 'aruun-m0', social: 'aruun-m0' })).toBe(false);
  });
  it('foreign child exposes at suspicion 50, otherwise doubt 70', () => {
    const b = { child: {} as never, cuckoo: true, foreign: true };
    expect(birthSuspicion(b, 50).exposed).toBe(true);
    expect(birthSuspicion(b, 0)).toEqual({ suspicion: 70, exposed: false });
  });
});
