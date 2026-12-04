import { describe, expect, it } from 'vitest';
import { DRAGON_OUTPOSTS, DRAGON_OUTPOST_HOME, DRAGON_OUTPOST_HOUSES, DRAGON_OUTPOST_PEOPLE, DRAGON_OUTPOST_COUPLES } from '@/game/dragon-outposts';
import { FOLK_HOMES, villageTribe } from '@/game/tribe-registry';
import { FLAMMABLE_HOUSES } from '@/game/fire-art';
import { COUPLES } from '@/game/partners';
import { ADULT_WOMEN } from '@/game/bonding';
import { getProfile } from '@/game/profiles';
import { terrainAt } from '@/game/world-terrain';
import { assignResidents } from '@/game/hut-residents';

describe('dragon outposts', () => {
  it('sit after all older homes so saved village indices stay unchanged', () => {
    expect(DRAGON_OUTPOST_HOME).toBe(8);
    expect(FOLK_HOMES[8]).toBe(DRAGON_OUTPOSTS[0]);
    expect(FOLK_HOMES[9]).toBe(DRAGON_OUTPOSTS[1]);
    expect(villageTribe(8)).toBe('dragon');
    expect(villageTribe(9)).toBe('dragon');
  });
  it('stand on dry, walkable mountain ground', () => {
    for (const v of DRAGON_OUTPOSTS) for (const [dx, dy] of [[0, 0], [-80, 0], [80, 0], [0, -60], [0, 60]] as const) {
      const t = terrainAt(v.x + dx, v.y + dy);
      expect(t.biome).toBe('dragon'); expect(t.walkable).toBe(true); expect(t.water).toBe('none');
    }
  });
  it('have unique burnable huts that house every inhabitant', () => {
    const ids = DRAGON_OUTPOST_HOUSES.map(h => h.id);
    expect(new Set(FLAMMABLE_HOUSES.map(h => h.id)).size).toBe(FLAMMABLE_HOUSES.length);
    for (const id of ids) expect(FLAMMABLE_HOUSES.find(h => h.id === id)?.owner).toBe('dragon');
    const homes = assignResidents(FLAMMABLE_HOUSES, DRAGON_OUTPOST_PEOPLE.map(p => ({ id: p.id, home: p.village })));
    for (const p of DRAGON_OUTPOST_PEOPLE) expect(DRAGON_OUTPOST_HOUSES.find(h => h.id === homes[p.id])?.village).toBe(p.village);
  });
  it('give each reused look an own identity, profile and couple', () => {
    for (const p of DRAGON_OUTPOST_PEOPLE) { expect(p.id).not.toBe(p.look); expect(getProfile(p.id)?.name).toBe(p.name); }
    expect(DRAGON_OUTPOST_COUPLES).toEqual({ 'dragon-w0-f': 'dragon-m1-f', 'dragon-w1-f': 'dragon-m3-f' });
    for (const [w, m] of Object.entries(DRAGON_OUTPOST_COUPLES)) { expect(COUPLES[w]).toBe(m); expect(ADULT_WOMEN.has(w)).toBe(true); }
    expect(DRAGON_OUTPOST_PEOPLE.filter(p => p.village === 9 && !p.female && !p.captive).length).toBeGreaterThan(0);
  });
});
