export const QUIZ_TARGET = 3;
export const QUIZ_MAX = 5;

export type Side = 'A' | 'B';
/** Who took each question so far; null when nobody did. */
export type Points = (Side | null)[];

export const scoreOf = (points: Points, side: Side) => points.filter((p) => p === side).length;

export const quizOver = (points: Points) =>
  points.length >= QUIZ_MAX || scoreOf(points, 'A') >= QUIZ_TARGET || scoreOf(points, 'B') >= QUIZ_TARGET;

/**
 * Pick the next question: one nobody has been asked tonight, or, once the pool
 * has run dry, any that hasn't come up in this duel. Returns the updated list
 * of asked ids along with it.
 */
export function drawQuestion<T extends { id: string }>(
  pool: T[], asked: string[], thisDuel: string[], random: () => number = Math.random,
): { question: T; asked: string[] } {
  let fresh = pool.filter((q) => !asked.includes(q.id) && !thisDuel.includes(q.id));
  let kept = asked;
  if (!fresh.length) {
    const inPool = new Set(pool.map((q) => q.id));
    kept = asked.filter((id) => !inPool.has(id) || thisDuel.includes(id));
    fresh = pool.filter((q) => !thisDuel.includes(q.id));
  }
  const question = fresh[Math.floor(random() * fresh.length)];
  return { question, asked: [...kept, question.id] };
}
