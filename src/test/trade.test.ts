import { describe, expect, it } from 'vitest';
import { applyTrade, goodsValue, quoteTrade, stockForDay, tradeError, wareValue } from '../game/trade';

const tribe = 'nordics' as const;
describe('regional barter', () => {
  it('values one salt at three times its base value in the north', () => {
    expect(wareValue('salt', 'nordics')).toBe(12);
    expect(wareValue('salt', 'oshkora')).toBeCloseTo(2.6);
  });
  it('makes heavy furs almost worthless in the Oshkora dry lands', () => {
    expect(wareValue('winterFur', 'oshkora')).toBeCloseTo(3.15);
    expect(wareValue('winterFur', 'nordics')).toBeCloseTo(6.3);
  });
  it('requires at least the full requested local value', () => {
    expect(quoteTrade({ flint: 5 }, { salt: 1 }, tribe).accepted).toBe(false);
    expect(quoteTrade({ flint: 6 }, { salt: 1 }, tribe).accepted).toBe(true);
  });
  it('Ymra improves the offer by exactly 25 percent', () => {
    expect(goodsValue({ flint: 5 }, tribe)).toBe(10);
    expect(quoteTrade({ flint: 5 }, { salt: 1 }, tribe, true).accepted).toBe(true);
  });
  it('rejects unavailable goods without changing either side', () => {
    const bag = { flint: 1 }, stock = { salt: 1 };
    expect(tradeError(bag, stock, { flint: 2 }, { salt: 1 }, tribe)).toContain('Dir fehlt');
    expect(bag).toEqual({ flint: 1 });
    expect(stock).toEqual({ salt: 1 });
  });
  it('applies a fair trade exactly once and reduces finite stock', () => {
    const result = applyTrade({ flint: 8 }, { salt: 2 }, { flint: 6 }, { salt: 1 });
    expect(result.bag).toEqual({ flint: 2, salt: 1 });
    expect(result.stock).toEqual({ salt: 1 });
  });
  it('does not replenish a village by reloading on the same game day', () => {
    const first = stockForDay({}, '4', 'oshkora', 'Salzlagune', 2);
    const bought = { ...first.stock, goods: { ...first.stock.goods, salt: 2 } };
    const book = { ...first.book, '4': bought };
    expect(stockForDay(book, '4', 'oshkora', 'Salzlagune', 2).stock.goods.salt).toBe(2);
    expect(stockForDay(book, '4', 'oshkora', 'Salzlagune', 3).stock.goods.salt).toBe(10);
  });
});
