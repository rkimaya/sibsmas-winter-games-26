import type { DuelRecord, GameId, Player } from '../types';

export interface PlayerStats {
  playerId: string;
  played: number;
  wins: number;
  losses: number;
  ties: number;
  winRate: number;
  asChallenger: number;
  challengerWins: number;
  asDefender: number;
}

export function computePlayerStats(duels: DuelRecord[], players: Player[]): PlayerStats[] {
  const byId = new Map<string, PlayerStats>(
    players.map((p) => [
      p.id,
      {
        playerId: p.id,
        played: 0,
        wins: 0,
        losses: 0,
        ties: 0,
        winRate: 0,
        asChallenger: 0,
        challengerWins: 0,
        asDefender: 0,
      },
    ]),
  );

  for (const duel of duels) {
    const challenger = byId.get(duel.challengerId);
    const defender = byId.get(duel.defenderId);

    if (challenger) {
      challenger.played += 1;
      challenger.asChallenger += 1;
    }
    if (defender) {
      defender.played += 1;
      defender.asDefender += 1;
    }

    if (duel.tie) {
      if (challenger) challenger.ties += 1;
      if (defender) defender.ties += 1;
    } else if (duel.winnerId) {
      const winner = byId.get(duel.winnerId);
      if (winner) winner.wins += 1;
      if (duel.winnerId === duel.challengerId && challenger) {
        challenger.challengerWins += 1;
      }
      const loserId =
        duel.loserId ??
        (duel.winnerId === duel.challengerId ? duel.defenderId : duel.challengerId);
      const loser = byId.get(loserId);
      if (loser && loserId !== duel.winnerId) loser.losses += 1;
    }
  }

  for (const stats of byId.values()) {
    stats.winRate = stats.played > 0 ? stats.wins / stats.played : 0;
  }
  return players.map((p) => byId.get(p.id)!);
}

/** All players tied at the top value; empty when the top value is zero. */
function topBy(
  stats: PlayerStats[],
  value: (s: PlayerStats) => number,
  eligible: (s: PlayerStats) => boolean = () => true,
): PlayerStats[] {
  const pool = stats.filter(eligible);
  if (pool.length === 0) return [];
  const max = Math.max(...pool.map(value));
  if (!(max > 0)) return [];
  return pool.filter((s) => Math.abs(value(s) - max) < 1e-9);
}

export interface Leaders {
  mostPlayed: PlayerStats[];
  mostWins: PlayerStats[];
  bestWinRate: PlayerStats[];
  mostChallenged: PlayerStats[];
  mostLosses: PlayerStats[];
  bestChallenger: PlayerStats[];
}

export function leaders(
  duels: DuelRecord[],
  players: Player[],
  minWinRateGames: number,
): Leaders {
  const stats = computePlayerStats(duels, players);
  return {
    mostPlayed: topBy(stats, (s) => s.played),
    mostWins: topBy(stats, (s) => s.wins),
    bestWinRate: topBy(stats, (s) => s.winRate, (s) => s.played >= minWinRateGames),
    mostChallenged: topBy(stats, (s) => s.asDefender),
    mostLosses: topBy(stats, (s) => s.losses),
    bestChallenger: topBy(stats, (s) => s.challengerWins),
  };
}

export function mostPopularGame(
  duels: DuelRecord[],
): { gameId: GameId; count: number }[] {
  if (duels.length === 0) return [];
  const counts = new Map<GameId, number>();
  for (const duel of duels) {
    counts.set(duel.gameId, (counts.get(duel.gameId) ?? 0) + 1);
  }
  const max = Math.max(...counts.values());
  return [...counts.entries()]
    .filter(([, count]) => count === max)
    .map(([gameId, count]) => ({ gameId, count }));
}

export function leaderboard(duels: DuelRecord[], players: Player[]): PlayerStats[] {
  return computePlayerStats(duels, players)
    .filter((s) => s.played > 0)
    .sort(
      (a, b) =>
        b.wins - a.wins || b.winRate - a.winRate || b.played - a.played,
    );
}
