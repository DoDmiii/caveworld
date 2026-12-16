import { describe, it, expect } from 'vitest';
import { EMPTY_CHEST } from '@/game/storage';
import { serveMeal, nextMood, moodLevel, workFactor, rationDays, mealsDue, initialSupply, eveningMeal, newSupply, pairUnits, START_MOOD, MAX_CATCH_UP } from '@/game/camp-supply';
import { assignResidents } from '@/game/hut-residents';
import { tickTask } from '@/game/tasks';

describe('camp supply', () => {
  it('feeds one portion per person, roasted meat first, and leaves the rest hungry', () => {
    const r = serveMeal({ ...EMPTY_CHEST, cooked: 1, meat: 1, berries: 1, wood: 9 }, 5);
    expect(r).toMatchObject({ fed: 3, hungry: 2 });
    expect(r.chest).toMatchObject({ cooked: 0, meat: 0, berries: 0, wood: 9 });
    expect(serveMeal({ ...EMPTY_CHEST, cooked: 4, berries: 3 }, 2).chest).toMatchObject({ cooked: 2, berries: 3 });
  });
  it('raises the mood on full evenings and drops it on empty ones', () => {
    expect(nextMood(60, 6, 6)).toBe(72);
    expect(nextMood(60, 0, 6)).toBe(40);
    expect(nextMood(60, 0, 0)).toBe(60);
    expect(nextMood(95, 4, 4)).toBe(100);
    expect(nextMood(10, 0, 4)).toBe(0);
  });
  it('content camps yield 20 % more, hungry camps less', () => {
    expect([moodLevel(70), moodLevel(69), moodLevel(30), moodLevel(29)]).toEqual(['content', 'ok', 'ok', 'hungry']);
    expect([workFactor(80), workFactor(50), workFactor(10)]).toEqual([1.2, 1, 0.7]);
    expect(tickTask({ kind: 'wood', since: 0 }, EMPTY_CHEST, 600, true, new Set(), 1.2).chest.wood).toBe(12);
    expect(tickTask({ kind: 'wood', since: 0 }, EMPTY_CHEST, 600, true, new Set(), 0.7).chest.wood).toBe(7);
  });
  it('serves once per day at dusk, never retroactively for old saves', () => {
    const s = newSupply();
    expect(mealsDue(s, 1, 17 * 60)).toBe(0);
    expect(mealsDue(s, 1, 18 * 60)).toBe(1);
    const fed = eveningMeal(s, { ...EMPTY_CHEST, berries: 3 }, 3, 1);
    expect(fed).toMatchObject({ fed: 3, hungry: 0, content: true, supply: { mood: 72, day: 1 } });
    expect(mealsDue(fed.supply, 1, 23 * 60)).toBe(0);
    expect(mealsDue(fed.supply, 2, 19 * 60)).toBe(1);
    expect(mealsDue(fed.supply, 40, 19 * 60)).toBe(MAX_CATCH_UP);
    expect(initialSupply(9, 20 * 60)).toEqual({ mood: START_MOOD, day: 9 });
    expect(mealsDue(initialSupply(9, 8 * 60), 9, 8 * 60)).toBe(0);
    expect(initialSupply(9, 20 * 60, { mood: 12, day: 4 })).toEqual({ mood: 12, day: 4 });
  });
  it('counts whole evenings the chest still covers', () => {
    expect(rationDays({ ...EMPTY_CHEST, meat: 7, berries: 6 }, 6)).toBe(2);
    expect(rationDays(EMPTY_CHEST, 0)).toBeNull();
  });
  it('lets camp couples share one hut while singles keep rotating', () => {
    expect(pairUnits(['a', 'm', 'w', 'z'], { w: 'm' })).toEqual([['a'], ['m', 'w'], ['z']]);
    const huts = [0, 1, 2].map(i => ({ id: `camp:${i}`, owner: 'camp' as const, x: 0, y: 0 }));
    const homes = assignResidents(huts, ['ally-0', 'nordic-m2', 'nordic-w0', 'nordic-w1'].map(id => ({ id, home: 'camp' as const })), { 'nordic-w1': 'nordic-m2' });
    expect(homes['nordic-w1']).toBe(homes['nordic-m2']);
    expect(homes).toMatchObject({ 'ally-0': 'camp:0', 'nordic-m2': 'camp:1', 'nordic-w0': 'camp:2' });
  });
});
