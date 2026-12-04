import { describe, expect, it } from 'vitest';
import { OSHKORA_OUTPOSTS, SALZ_HOME, HIRTEN_HOME, OSHKORA_OUTPOST_HOUSES, OSHKORA_OUTPOST_PEOPLE, OSHKORA_OUTPOST_PROPS, OSHKORA_OUTPOST_COUPLES, SALT_BEDS } from '@/game/oshkora-outposts';
import { FOLK_HOMES, TRIBES, villageTribe } from '@/game/tribe-registry';
import { FLAMMABLE_HOUSES, doorPoint } from '@/game/fire-art';
import { NORDIC_FOLK, isWarrior } from '@/game/nordic-folk';
import { assignResidents } from '@/game/hut-residents';
import { furnishHut, styleOf, hutOptions } from '@/game/interiors';
import { COUPLES } from '@/game/partners';
import { ADULT_WOMEN } from '@/game/bonding';
import { getProfile, relationName } from '@/game/profiles';
import { terrainAt } from '@/game/world-terrain';
import { oshkoraAt, oshkoraSettlementAt, oshkoraGround, pieceBody } from '@/game/oshkora';
import { thornbushes } from '@/game/desert-flora';
import { ignite, rebuildDue, EMPTY_FIRES, SMOLDER_MINUTES, BLAZE_MINUTES, REBUILD_MINUTES } from '@/game/arson';

describe('Oshkora side settlements', () => {
  it('appends homes without moving the existing Oshkora or dragon settlements', () => {
    expect(SALZ_HOME).toBe(10); expect(HIRTEN_HOME).toBe(11);
    expect(FOLK_HOMES[4].name).toBe('Oshkora'); expect(FOLK_HOMES[8].name).toBe('Flussterrassen'); expect(FOLK_HOMES[9].name).toBe('Nebelpass');
    expect(FOLK_HOMES[10]).toBe(OSHKORA_OUTPOSTS[0]); expect(FOLK_HOMES[11]).toBe(OSHKORA_OUTPOSTS[1]);
    expect(TRIBES.oshkora.villages).toEqual([4, 10, 11, 12, 13]);
    expect(FOLK_HOMES[12].name).toBe('Ockergrube'); expect(FOLK_HOMES[13].name).toBe('Akazienrast');
    expect(villageTribe(10)).toBe('oshkora'); expect(villageTribe(11)).toBe('oshkora');
  });
  it('has four coastal villagers and two herders with four houses and one shelter', () => {
    expect(OSHKORA_OUTPOST_PEOPLE.filter(p => p.village === 10)).toHaveLength(4);
    expect(OSHKORA_OUTPOST_PEOPLE.filter(p => p.village === 11)).toHaveLength(2);
    expect(OSHKORA_OUTPOST_HOUSES.filter(h => h.village === 10)).toHaveLength(4);
    expect(OSHKORA_OUTPOST_HOUSES.filter(h => h.village === 11)).toHaveLength(1);
    expect(OSHKORA_OUTPOST_PEOPLE.filter(p => p.village === 12)).toHaveLength(3);
    expect(OSHKORA_OUTPOST_PEOPLE.filter(p => p.village === 13)).toHaveLength(2);
  });
  it('keeps houses, doors, residents and salt beds on walkable dry land', () => {
    const spots = [...OSHKORA_OUTPOST_HOUSES.flatMap(h => [h, doorPoint(h)]), ...OSHKORA_OUTPOST_PEOPLE.map(p => ({ x: FOLK_HOMES[p.village].x + p.dx, y: FOLK_HOMES[p.village].y + p.dy })), ...SALT_BEDS.flatMap(r => [r, { x: r.x + r.w, y: r.y + r.h }])];
    for (const s of spots) {
      const t = terrainAt(s.x, s.y); expect(t.biome).toBe('dry'); expect(t.walkable).toBe(true); expect(t.water).toBe('none');
    }
  });
  it('leaves every hut door and initial resident outside fences and hut bodies', () => {
    const blocks = [...OSHKORA_OUTPOST_HOUSES, ...OSHKORA_OUTPOST_PROPS].map(pieceBody);
    const spots = [...OSHKORA_OUTPOST_HOUSES.map(doorPoint), ...OSHKORA_OUTPOST_PEOPLE.map(p => ({ x: FOLK_HOMES[p.village].x + p.dx, y: FOLK_HOMES[p.village].y + p.dy }))];
    for (const s of spots) expect(blocks.some(b => s.x + 5 > b.l && s.x - 5 < b.r && s.y + 14 > b.t && s.y + 7 < b.b)).toBe(false);
  });
  it('recognizes the local centre and keeps wild thornbushes out of the new settlements', () => {
    for (const v of OSHKORA_OUTPOSTS) {
      expect(oshkoraAt(v.x, v.y)).toBe(true); expect(oshkoraSettlementAt(v.x, v.y)).toBe(v); expect(oshkoraGround(v.x, v.y)).not.toBeNull();
    }
    expect(thornbushes().some(b => OSHKORA_OUTPOSTS.some(v => Math.hypot(b.x-v.x,b.y-v.y)<v.r+20))).toBe(false);
  });
  it('reuses only desert artwork with independent profiles and fighter identities', () => {
    expect(new Set(NORDIC_FOLK.map(p => p.id)).size).toBe(NORDIC_FOLK.length);
    for (const p of OSHKORA_OUTPOST_PEOPLE) {
      const t = NORDIC_FOLK.find(t => t.id === p.id); expect(t?.tex).toBe(p.look); expect(p.id).not.toBe(p.look);
      if (!t) throw new Error(`Missing resident ${p.id}`);
      expect(isWarrior(t)).toBe(!p.female); expect(getProfile(p.id)?.name).toBe(p.name); expect(relationName(p.id)).toBe(p.name);
      expect(getProfile(p.id)?.origin).toBe(FOLK_HOMES[p.village].name);
    }
  });
  it('uses separate local couples and adult participation without touching old couples', () => {
    expect(OSHKORA_OUTPOST_COUPLES).toEqual({ 'desert-w0-s': 'desert-m0-s', 'desert-w1-s': 'desert-m2-s', 'desert-w3-h': 'desert-m1-h', 'desert-w1-o': 'desert-m2-o', 'desert-w3-a': 'desert-m1-a' });
    for (const [w, m] of Object.entries(OSHKORA_OUTPOST_COUPLES)) { expect(COUPLES[w]).toBe(m); expect(ADULT_WOMEN.has(w)).toBe(true); }
    expect(COUPLES['desert-w0']).toBe('desert-m0'); expect(COUPLES['desert-w1']).toBe('desert-m2');
  });
  it('assigns every adult a local hut with a bed', () => {
    const homes = assignResidents(FLAMMABLE_HOUSES, OSHKORA_OUTPOST_PEOPLE.map(p => ({ id: p.id, home: p.village })));
    for (const p of OSHKORA_OUTPOST_PEOPLE) {
      const h = FLAMMABLE_HOUSES.find(h => h.id === homes[p.id]); expect(h?.village).toBe(p.village); expect(h?.owner).toBe('desert');
      if (!h) throw new Error(`Missing hut ${p.id}`);
      expect(furnishHut(h.id, styleOf(h.owner), hutOptions(h.id, h.owner, false)).some(i => i.kind === 'bed')).toBe(true);
    }
  });
  it('rebuilds the new desert huts two days after a fire without affecting the main kraal', () => {
    const fire = ignite(EMPTY_FIRES, 'Salzlagune:0', 'desert', 0, 10);
    const due = SMOLDER_MINUTES + BLAZE_MINUTES + REBUILD_MINUTES;
    expect(rebuildDue(fire, due-1, () => false)).toEqual([]);
    expect(rebuildDue(fire, due, () => false)).toEqual(['Salzlagune:0']);
    expect(fire['Salzlagune:0']?.village).toBe(10); expect(fire['Oshkora:0']).toBeUndefined();
  });
});