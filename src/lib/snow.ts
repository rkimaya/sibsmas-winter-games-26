import type { DuelRecord, GameId } from '../types';

/**
 * Shops a gift owner has already defended with tonight are "snowed in" for
 * them, so nobody leans on their best game. Read straight from the duel log:
 * deleting a duel digs its shop out again. Once every shop has been used,
 * they all thaw and the owner starts over.
 */
export function snowedInShops(ownerId: string | null, duels: DuelRecord[], allShops: GameId[]): GameId[] {
  if (!ownerId) return [];
  const used = new Set<GameId>();
  [...duels].sort((a, b) => a.sequence - b.sequence).forEach((d) => {
    if (d.defenderId !== ownerId) return;
    used.add(d.gameId);
    if (allShops.every((id) => used.has(id))) used.clear();
  });
  return allShops.filter((id) => used.has(id));
}
