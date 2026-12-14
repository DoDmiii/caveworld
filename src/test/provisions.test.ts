import { describe, expect, it } from 'vitest';
import { initialMeatBatches, RAW_MEAT_SHELF_MINUTES, syncRawMeat } from '../game/provisions';

describe('raw meat freshness', () => {
  it('keeps raw meat for two full game days', () => {
    const batches = initialMeatBatches(2, 100);
    expect(syncRawMeat(batches, 2, 100 + RAW_MEAT_SHELF_MINUTES - 1)).toEqual({ batches, spoiled: 0, meat: 2 });
  });
  it('turns raw meat into inedible carrion after exactly two game days', () => {
    const result = syncRawMeat([{ amount: 2, acquired: 100 }], 2, 100 + RAW_MEAT_SHELF_MINUTES);
    expect(result).toEqual({ batches: [], spoiled: 2, meat: 0 });
  });
  it('tracks newly gathered meat separately from an older portion', () => {
    const old = [{ amount: 1, acquired: 0 }];
    const result = syncRawMeat(old, 2, 100);
    expect(result.batches).toEqual([{ amount: 1, acquired: 0 }, { amount: 1, acquired: 100 }]);
  });
  it('old saves start with fresh meat and no fabricated spoiled food', () => {
    expect(initialMeatBatches(3, 1500)).toEqual([{ amount: 3, acquired: 1500 }]);
  });
});
