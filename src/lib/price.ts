import type { PriceProduct } from '../data/prices';

export const PRICE_ROUNDS = 3;

/** Prices climb: round 1 draws from the cheapest third, round 3 (and any bonus round) from the dearest, which takes any left over. */
export function roundPool(products: PriceProduct[], round: number): PriceProduct[] {
  const sorted = [...products].sort((a, b) => a.price - b.price);
  const size = Math.floor(sorted.length / PRICE_ROUNDS);
  const step = Math.min(round, PRICE_ROUNDS) - 1;
  return sorted.slice(step * size, step === PRICE_ROUNDS - 1 ? undefined : (step + 1) * size);
}

export type PriceWinner = 'A' | 'B' | 'both' | null;

/** Closest without going over. Equally close guesses both score; nobody does if both are over. */
export function judgePrice(guessA: number, guessB: number, price: number): PriceWinner {
  const a = guessA <= price;
  const b = guessB <= price;
  if (!a && !b) return null;
  if (!a || !b) return a ? 'A' : 'B';
  if (Math.abs(guessA - guessB) < 0.005) return 'both';
  return guessA > guessB ? 'A' : 'B';
}
