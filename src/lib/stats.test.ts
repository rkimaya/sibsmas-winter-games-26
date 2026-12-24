import { describe, expect, it } from 'vitest';
import type { DuelRecord, GameId, Player } from '../types';
import { computePlayerStats, leaderboard, leaders, mostPopularGame } from './stats';
import { exportDuelsCSV, exportDuelsJSON } from './storage';

const mkPlayer = (id: string, name = id): Player => ({
  id,
  name,
  color: '#722D39',
  skin: '#F2C9A4',
  hair: '#3B2416',
  accessory: 'hat',
});

let seq = 0;
const mkDuel = (
  challengerId: string,
  defenderId: string,
  winner: 'challenger' | 'defender' | 'tie',
  gameId: GameId = 'trivia',
  extra: Partial<DuelRecord> = {},
): DuelRecord => {
  seq += 1;
  return {
    id: `duel-${seq}`,
    challengerId,
    defenderId,
    gameId,
    winnerId: winner === 'tie' ? null : winner === 'challenger' ? challengerId : defenderId,
    loserId: winner === 'tie' ? null : winner === 'challenger' ? defenderId : challengerId,
    tie: winner === 'tie',
    scoreChallenger: winner === 'challenger' ? 3 : 1,
    scoreDefender: winner === 'defender' ? 3 : 1,
    giftTransferred: winner === 'challenger' ? true : false,
    timestamp: '2026-12-24T20:00:00.000Z',
    sequence: seq,
    ...extra,
  };
};

const players = [mkPlayer('a', 'Ada'), mkPlayer('b', 'Ben'), mkPlayer('c', 'Cleo'), mkPlayer('d', 'Dan')];

describe('computePlayerStats', () => {
  it('tracks played, W-L-T, win rate and challenger/defender roles', () => {
    const duels = [
      mkDuel('a', 'b', 'challenger'), // a beats b as challenger
      mkDuel('a', 'c', 'defender'), //   c defends against a
      mkDuel('b', 'a', 'tie'), //        tie
      mkDuel('c', 'a', 'defender'), //   a defends against c
    ];
    const stats = computePlayerStats(duels, players);
    const a = stats.find((s) => s.playerId === 'a')!;
    expect(a).toMatchObject({
      played: 4, wins: 2, losses: 1, ties: 1,
      asChallenger: 2, challengerWins: 1, asDefender: 2,
    });
    expect(a.winRate).toBeCloseTo(0.5);

    const b = stats.find((s) => s.playerId === 'b')!;
    expect(b).toMatchObject({ played: 2, wins: 0, losses: 1, ties: 1, asChallenger: 1, asDefender: 1 });

    const d = stats.find((s) => s.playerId === 'd')!;
    expect(d).toMatchObject({ played: 0, wins: 0, winRate: 0 });
  });

  it('returns zeroed stats for every player when there are no duels', () => {
    const stats = computePlayerStats([], players);
    expect(stats).toHaveLength(players.length);
    expect(stats.every((s) => s.played === 0 && s.winRate === 0)).toBe(true);
  });
});

describe('leaders', () => {
  it('returns all tied leaders', () => {
    const duels = [
      mkDuel('a', 'b', 'challenger'),
      mkDuel('c', 'd', 'challenger'),
      mkDuel('a', 'c', 'tie'),
    ];
    const result = leaders(duels, players, 1);
    // a and c both have 1 win; a and c both played twice.
    expect(result.mostWins.map((s) => s.playerId).sort()).toEqual(['a', 'c']);
    expect(result.mostPlayed.map((s) => s.playerId).sort()).toEqual(['a', 'c']);
    // b and d each lost once.
    expect(result.mostLosses.map((s) => s.playerId).sort()).toEqual(['b', 'd']);
    // a and c each won once as challenger.
    expect(result.bestChallenger.map((s) => s.playerId).sort()).toEqual(['a', 'c']);
  });

  it('counts mostChallenged by times as defender', () => {
    const duels = [
      mkDuel('a', 'b', 'challenger'),
      mkDuel('c', 'b', 'defender'),
      mkDuel('d', 'b', 'tie'),
      mkDuel('a', 'c', 'challenger'),
    ];
    const result = leaders(duels, players, 3);
    expect(result.mostChallenged.map((s) => s.playerId)).toEqual(['b']);
    expect(result.mostChallenged[0].asDefender).toBe(3);
  });

  it('enforces the minimum-games threshold for best win rate', () => {
    const duels = [
      mkDuel('a', 'b', 'challenger'), // a: 1/1 = 100% but only 1 game
      mkDuel('c', 'd', 'challenger'),
      mkDuel('c', 'd', 'challenger'),
      mkDuel('d', 'c', 'challenger'), // c: 2/3, d: 1/3
    ];
    // With min 3, a is ineligible despite the perfect record.
    expect(leaders(duels, players, 3).bestWinRate.map((s) => s.playerId)).toEqual(['c']);
    // With min 1, a takes it.
    expect(leaders(duels, players, 1).bestWinRate.map((s) => s.playerId)).toEqual(['a']);
    // Nobody qualifies when the threshold exceeds all game counts.
    expect(leaders(duels, players, 99).bestWinRate).toEqual([]);
  });

  it('returns empty arrays when there is no data or all values are zero', () => {
    const empty = leaders([], players, 3);
    expect(empty).toEqual({
      mostPlayed: [], mostWins: [], bestWinRate: [],
      mostChallenged: [], mostLosses: [], bestChallenger: [],
    });

    // One tie: played leaders exist, but wins/losses/challenger-wins are all zero.
    const tied = leaders([mkDuel('a', 'b', 'tie')], players, 1);
    expect(tied.mostPlayed.map((s) => s.playerId).sort()).toEqual(['a', 'b']);
    expect(tied.mostWins).toEqual([]);
    expect(tied.mostLosses).toEqual([]);
    expect(tied.bestChallenger).toEqual([]);
    expect(tied.bestWinRate).toEqual([]);
  });
});

describe('mostPopularGame', () => {
  it('returns every game tied at the top, empty with no duels', () => {
    expect(mostPopularGame([])).toEqual([]);
    const duels = [
      mkDuel('a', 'b', 'challenger', 'logo'),
      mkDuel('a', 'b', 'challenger', 'trivia'),
      mkDuel('a', 'b', 'challenger', 'logo'),
      mkDuel('a', 'b', 'challenger', 'trivia'),
      mkDuel('a', 'b', 'challenger', 'sing'),
    ];
    expect(mostPopularGame(duels)).toEqual([
      { gameId: 'logo', count: 2 },
      { gameId: 'trivia', count: 2 },
    ]);
  });
});

describe('leaderboard', () => {
  it('sorts by wins, then win rate, then played; excludes non-players', () => {
    const duels = [
      mkDuel('a', 'b', 'challenger'),
      mkDuel('a', 'b', 'challenger'), // a: 2W, 100%
      mkDuel('c', 'b', 'challenger'),
      mkDuel('c', 'b', 'defender'), //   c: 1W, 50%; b: 1W in 4, 25%
    ];
    const board = leaderboard(duels, players);
    expect(board.map((s) => s.playerId)).toEqual(['a', 'c', 'b']);
  });
});

describe('exportDuelsCSV', () => {
  it('resolves names, writes a header, and quotes commas/quotes/newlines', () => {
    const tricky = [
      mkPlayer('a', 'Ada "The Ace", Jr.'),
      mkPlayer('b', 'Ben\nBenny'),
    ];
    const duels = [
      mkDuel('a', 'b', 'challenger', 'logo', { sequence: 1, giftTransferred: true }),
      mkDuel('b', 'a', 'tie', 'sing', { sequence: 2, giftTransferred: null }),
    ];
    const csv = exportDuelsCSV(duels, tricky);
    const lines = csv.trimEnd().split('\n');
    expect(lines[0]).toBe(
      'Sequence,Timestamp,Game,Challenger,Defender,Score Challenger,Score Defender,Winner,Tie,Gift Transferred',
    );
    // Embedded quotes are doubled and the whole field is quoted.
    expect(csv).toContain('"Ada ""The Ace"", Jr."');
    // Embedded newline stays inside a quoted field.
    expect(csv).toContain('"Ben\nBenny"');
    expect(csv).toContain('Logo Showdown');
    expect(csv).toContain(',Tie,yes,not recorded');
    expect(csv.endsWith('\n')).toBe(true);
  });

  it('exports JSON that round-trips', () => {
    const duels = [mkDuel('a', 'b', 'defender')];
    expect(JSON.parse(exportDuelsJSON(duels))).toEqual(duels);
  });
});
