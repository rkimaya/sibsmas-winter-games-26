import { describe, expect, it } from 'vitest';
import type { DuelRecord, GameId } from '../types';
import { snowedInShops } from './snow';

const ALL: GameId[] = ['logo', 'spelling', 'price', 'sing', 'survey', 'trivia'];
const duel = (sequence: number, defenderId: string, gameId: GameId): DuelRecord => ({
  id: `d${sequence}`, challengerId: 'thief', defenderId, gameId, winnerId: defenderId, loserId: 'thief', tie: false,
  scoreChallenger: 0, scoreDefender: 1, giftTransferred: false, timestamp: '2026-12-24T20:00:00.000Z', sequence,
});

describe('snowedInShops', () => {
  it('closes only the shops this owner already defended with', () => {
    const log = [duel(1, 'kimaya', 'spelling'), duel(2, 'omkar', 'trivia'), duel(3, 'kimaya', 'price')];
    expect(snowedInShops('kimaya', log, ALL)).toEqual(['spelling', 'price']);
    expect(snowedInShops('omkar', log, ALL)).toEqual(['trivia']);
    expect(snowedInShops('thief', log, ALL)).toEqual([]);
    expect(snowedInShops(null, log, ALL)).toEqual([]);
  });

  it('thaws every shop once all six have been used, then starts again', () => {
    const log = ALL.map((g, i) => duel(i + 1, 'kimaya', g));
    expect(snowedInShops('kimaya', log.slice(0, 5), ALL)).toHaveLength(5);
    expect(snowedInShops('kimaya', log, ALL)).toEqual([]);
    expect(snowedInShops('kimaya', [...log, duel(7, 'kimaya', 'sing')], ALL)).toEqual(['sing']);
  });
});
