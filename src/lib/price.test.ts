import { describe, expect, it } from 'vitest';
import { PRICE_PRODUCTS } from '../data/prices';
import { judgePrice, roundPool } from './price';

describe('roundPool', () => {
  it('splits every product into three rounds that get pricier', () => {
    const rounds = [1, 2, 3].map((r) => roundPool(PRICE_PRODUCTS, r));
    expect(new Set(rounds.flat().map((p) => p.id)).size).toBe(PRICE_PRODUCTS.length);
    const top = (i: number) => Math.max(...rounds[i].map((p) => p.price));
    const low = (i: number) => Math.min(...rounds[i].map((p) => p.price));
    expect(top(0)).toBeLessThanOrEqual(low(1));
    expect(top(1)).toBeLessThanOrEqual(low(2));
    expect(roundPool(PRICE_PRODUCTS, 4)).toEqual(rounds[2]);
  });
});

describe('judgePrice', () => {
  it('gives the point to the closest guess that is not over', () => {
    expect(judgePrice(90, 80, 100)).toBe('A');
    expect(judgePrice(101, 1, 100)).toBe('B');
    expect(judgePrice(100, 99.99, 100)).toBe('A');
    expect(judgePrice(101, 150, 100)).toBe(null);
    expect(judgePrice(50, 50, 100)).toBe('both');
  });
});
