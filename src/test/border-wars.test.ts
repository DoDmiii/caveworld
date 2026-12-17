import { describe, expect, it } from 'vitest';
import { AID_CAP, CLASH_PAUSE_MIN, CLASH_PAUSE_SPAN, FRONTS, FRONT_IDS, HOLD_MINUTES, MAX_SPOILS, SQUAD_MAX, advanceClash, battlefieldSpoils, beginFight, clashVerdict, dueFront, expireSpoils, findFront, finishClash, frontReport, lineUp, newBorderState, pickVillage, postponeClash, recordAid, recordFall, resolveClash, restoreClash, squadSize, startClash, strikeDamage, takeSpoils } from '@/game/border-wars';
import { VILLAGE_TRIBES } from '@/game/tribe-registry';
import { biomeAt } from '@/game/biomes';
import { onLand } from '@/game/coast';
import { recordBorderAid, reputationOf, EMPTY_REPUTATION } from '@/game/reputation';

const fighting = () => beginFight(startClash(newBorderState(0), 'yamar', [18, 1], 1000), 1100);

describe('border feuds', () => {
  it('pits Velka against Nordics and Aruun against Afrikaans, each with its own villages', () => {
    expect(FRONTS.yamar.sides.map(s => s.tribe)).toEqual(['velka', 'nordics']);
    expect(FRONTS.wald.sides.map(s => s.tribe)).toEqual(['aruun', 'afrikaans']);
    for (const id of FRONT_IDS) for (const side of FRONTS[id].sides) for (const v of side.villages) expect(VILLAGE_TRIBES[v]).toBe(side.tribe);
  });
  it('puts the contested points on dry land at the border of the two peoples', () => {
    for (const id of FRONT_IDS) expect(onLand(FRONTS[id].x, FRONTS[id].y)).toBe(true);
    expect(['velka', 'nordics']).toContain(biomeAt(FRONTS.yamar.x, FRONTS.yamar.y));
    expect(['wenjaEast', 'jungle']).toContain(biomeAt(FRONTS.wald.x, FRONTS.wald.y));
  });
  it('musters only by day, one clash at a time, the earliest front first', () => {
    const s = newBorderState(0);
    expect(dueFront(s, 100, 600)).toBeUndefined();
    expect(dueFront(s, 2000, 23 * 60)).toBeUndefined();
    expect(dueFront(s, 2000, 600)).toBe('yamar');
    expect(dueFront(startClash(s, 'yamar', [18, 1], 2000), 5000, 600)).toBeUndefined();
  });
  it('sends the village with the most free warriors and needs at least two', () => {
    const side = FRONTS.yamar.sides[0];
    expect(pickVillage(side, v => (v === 19 ? 3 : 2))).toBe(19);
    expect(pickVillage(side, () => 2)).toBe(18);
    expect(pickVillage(side, () => 1)).toBeUndefined();
    expect(squadSize(5)).toBe(SQUAD_MAX);
    expect(postponeClash(newBorderState(0), 'wald', 3000).next['wald']).toBeGreaterThan(3000);
  });
  it('routs a side that has nobody standing or as many falls as warriors', () => {
    let s = fighting();
    expect(clashVerdict(s.active!, [3, 3], [3, 3], 1100)).toBeUndefined();
    expect(clashVerdict(s.active!, [0, 2], [3, 3], 1100)).toBe(1);
    s = recordFall(recordFall(recordFall(s, 1), 1), 1);
    expect(clashVerdict(s.active!, [3, 2], [3, 3], 1100)).toBe(0);
  });
  it('lets the side with fewer falls win when time runs out, and ends even fights without a winner', () => {
    const s = recordFall(fighting(), 0);
    expect(clashVerdict(s.active!, [3, 3], [3, 3], s.active!.until)).toBe(1);
    expect(clashVerdict(fighting().active!, [3, 3], [3, 3], 99999)).toBe('draw');
  });
  it('hands the point to the winners, counts the win and leaves weapons behind', () => {
    const won = resolveClash(recordFall(recordFall(fighting(), 1), 1), 0, 1200);
    expect(won.holder['yamar']).toBe(0);
    expect(won.wins['yamar']).toEqual([1, 0]);
    expect(won.active).toMatchObject({ phase: 'hold', winner: 0, until: 1200 + HOLD_MINUTES });
    expect(won.spoils).toMatchObject({ front: 'yamar', n: 2 });
    expect(frontReport(won, 'yamar')).toMatchObject({ holder: 'Velka', line: 'Gehalten von den Velka · Velka 1 : 0 Nordics' });
    const draw = resolveClash(fighting(), 'draw', 1200);
    expect(draw.holder['yamar']).toBeUndefined();
    expect(draw.active?.phase).toBe('return');
    expect(draw.spoils).toBeUndefined();
  });
  it('sends holders home after their watch and rests the front for one to two days', () => {
    const won = resolveClash(recordFall(fighting(), 1), 0, 1200);
    const home = advanceClash(won, 1200 + HOLD_MINUTES, () => 0.5);
    expect(home.active?.phase).toBe('return');
    const done = finishClash(home, 2000, () => 0.5);
    expect(done.active).toBeUndefined();
    expect(done.next['yamar']).toBe(2000 + CLASH_PAUSE_MIN + CLASH_PAUSE_SPAN / 2);
    expect(done.holder['yamar']).toBe(0);
  });
  it('never ends a running fight by the clock alone and calls off a march that never arrives', () => {
    const f = fighting();
    expect(advanceClash(f, 99999, () => 0)).toBe(f);
    const m = startClash(newBorderState(0), 'wald', [7, 14], 0);
    expect(advanceClash(m, m.active!.until, () => 0).active).toBeUndefined();
  });
  it('restarts a saved fight as a march and sends saved holders home', () => {
    expect(restoreClash(recordFall(fighting(), 0), 5000).active).toMatchObject({ phase: 'march', falls: [1, 0] });
    expect(restoreClash(resolveClash(recordFall(fighting(), 1), 0, 1200), 5000).active?.phase).toBe('return');
  });
  it('rewards the player only for the first blows he strikes for a side', () => {
    let s = fighting(), rewarded = 0;
    for (let i = 0; i < AID_CAP + 2; i++) { const r = recordAid(s, 0); s = r.state; if (r.rewarded) rewarded++; }
    expect(rewarded).toBe(AID_CAP);
    expect(s.active?.aid).toEqual([AID_CAP, 0]);
    const rep = reputationOf(recordBorderAid(EMPTY_REPUTATION, 'velgrad'), 'velgrad');
    expect(rep).toMatchObject({ honor: 6, goodwill: 6, blood: 0, terror: 0 });
  });
  it('lets dropped weapons be taken once and rot away after half a day', () => {
    const won = resolveClash(recordFall(recordFall(fighting(), 1), 0), 'draw', 1200);
    const taken = takeSpoils(won);
    expect(taken.loot).toEqual({ flint: 2, fiber: 4, xp: 20 });
    expect(taken.state.spoils).toBeUndefined();
    expect(expireSpoils(won, won.spoils!.until).spoils).toBeUndefined();
    expect(battlefieldSpoils(99).flint).toBe(MAX_SPOILS);
  });
  it('wounds without ever being strong enough to kill outright, and lines squads up on their own side', () => {
    for (const r of [0, 0.5, 0.999]) { const d = strikeDamage(() => r); expect(d).toBeGreaterThanOrEqual(6); expect(d).toBeLessThanOrEqual(10); }
    const f = FRONTS.yamar, west = lineUp(f, { x: -1750, y: -950 }, 0), east = lineUp(f, { x: -560, y: -1050 }, 0);
    expect(west.x).toBeLessThan(f.x); expect(east.x).toBeGreaterThan(f.x);
    expect(findFront('grenzstein')).toBe('yamar'); expect(findFront('dschungel')).toBe('wald'); expect(findFront('mond')).toBeUndefined();
  });
});
