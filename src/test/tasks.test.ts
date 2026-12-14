import { describe, expect, it } from 'vitest';
import { tickTask, nextTask, TASK_CHEST_CAP, campHealActive, isGatheringTime, SALVE_MINUTES } from '@/game/tasks';
import { EMPTY_CHEST } from '@/game/storage';

describe('Stammesaufgaben', () => {
  it('Holzfäller legt pro Spielstunde 1 Holz in die Kiste', () => {
    const r = tickTask({ kind: 'wood', since: 0 }, EMPTY_CHEST, 180, true);
    expect(r.chest.wood).toBe(3);
    expect(r.task.since).toBe(180);
  });
  it('Steineklopfer bringt alle 2 Zyklen einen Feuerstein', () => {
    const r = tickTask({ kind: 'stone', since: 0 }, EMPTY_CHEST, 180, true);
    expect(r.chest.stone).toBe(2);
    expect(r.chest.flint).toBe(1);
  });
  it('wer dem Spieler folgt, arbeitet nicht', () => {
    const r = tickTask({ kind: 'forage', since: 0 }, EMPTY_CHEST, 600, false);
    expect(r.chest.berries).toBe(0);
    expect(r.task.since).toBe(600);
  });
  it('Produktion stoppt bei voller Kiste', () => {
    const r = tickTask({ kind: 'wood', since: 0 }, { ...EMPTY_CHEST, wood: TASK_CHEST_CAP - 1 }, 600, true);
    expect(r.chest.wood).toBe(TASK_CHEST_CAP);
  });
  it('Aufgaben wechseln reihum', () => {
    expect(nextTask('none')).toBe('wood');
    expect(nextTask('forage')).toBe('trap');
    expect(nextTask('heal')).toBe('none');
  });
});

describe('Stammesrollen', () => {
  it('Fallensteller bringt alle zwei Stunden 1 Fleisch', () => {
    expect(tickTask({ kind: 'trap', since: 0 }, EMPTY_CHEST, 240, true).chest.meat).toBe(2);
  });
  it('Gerber arbeitet nur mit Spannrahmen im Lager', () => {
    expect(tickTask({ kind: 'tan', since: 0 }, EMPTY_CHEST, 240, true).chest.fiber).toBe(0);
    expect(tickTask({ kind: 'tan', since: 0 }, EMPTY_CHEST, 240, true, new Set(['tannery'])).chest.fiber).toBe(4);
  });
  it('Heiler verbraucht Beeren und Fasern und hält Salben bereit', () => {
    const r = tickTask({ kind: 'heal', since: 0 }, { ...EMPTY_CHEST, berries: 1, fiber: 5 }, 240, true, new Set(['mortar']));
    expect(r.chest.berries).toBe(0);
    expect(r.chest.fiber).toBe(4);
    expect(campHealActive({ h: r.task }, 300)).toBe(true);
    expect(campHealActive({ h: r.task }, 120 + SALVE_MINUTES + 1)).toBe(false);
  });
  it('Heiler ohne Vorräte macht keine Salben', () => {
    const r = tickTask({ kind: 'heal', since: 0 }, EMPTY_CHEST, 240, true, new Set(['mortar']));
    expect(campHealActive({ h: r.task }, 240)).toBe(false);
  });
  it('Abendfeuer von 18 bis 21 Uhr', () => {
    expect(isGatheringTime(18 * 60)).toBe(true);
    expect(isGatheringTime(21 * 60)).toBe(false);
  });
});
