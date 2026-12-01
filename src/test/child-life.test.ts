import { describe, expect, it } from 'vitest';
import { CHILD_HP, canStrikeChild, childPose, dropChild, hitChild, interactChild, savedFate, shouldKneel } from '@/game/child-life';

describe('child life', () => {
  it('children have 20 hit points and die at zero', () => {
    expect(CHILD_HP).toBe(20);
    expect(hitChild({}, 10)).toEqual({ hp: 10, fate: 'kneel', died: false });
    expect(hitChild({ hp: 10, fate: 'kneel' }, 10)).toEqual({ hp: 0, fate: 'dead', died: true });
    expect(hitChild({}, 24).died).toBe(true);
  });
  it('dead or carried children cannot be hit again', () => {
    expect(hitChild({ fate: 'dead', hp: 0 }, 10).died).toBe(false);
    expect(hitChild({ fate: 'carried', hp: 5 }, 10).fate).toBe('carried');
  });
  it('kneel → bound → carried, dropped bound outside and adopted in camp', () => {
    expect(interactChild({ fate: 'kneel' }, false)).toBe('bound');
    expect(interactChild({ fate: 'bound' }, false)).toBe('carried');
    expect(interactChild({ fate: 'bound' }, true)).toBe('bound');
    expect(dropChild({ fate: 'carried' }, false)).toBe('bound');
    expect(dropChild({ fate: 'carried' }, true)).toBe('camp');
    expect(savedFate('carried')).toBe('bound');
  });
  it('kneels when the mother is gone, captured or in panic', () => {
    expect(shouldKneel({}, { alive: true, free: true }, false)).toBe(false);
    expect(shouldKneel({}, { alive: false, free: true }, false)).toBe(true);
    expect(shouldKneel({}, { alive: true, free: false }, false)).toBe(true);
    expect(shouldKneel({}, { alive: true, free: true }, true)).toBe(true);
  });
  it('sleeps at night, inside with an indoor mother', () => {
    expect(childPose({}, { night: true, motherIndoors: true, moving: false })).toBe('hidden');
    expect(childPose({}, { night: true, motherIndoors: false, moving: true })).toBe('sleep');
    expect(childPose({}, { night: false, motherIndoors: false, moving: true })).toBe('walk');
    expect(childPose({ fate: 'bound' }, { night: true, motherIndoors: true, moving: false })).toBe('bound');
    expect(canStrikeChild('hidden', {})).toBe(false);
    expect(canStrikeChild('sleep', {})).toBe(true);
  });
});
