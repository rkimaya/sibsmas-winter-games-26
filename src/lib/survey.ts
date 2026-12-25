import type { SurveyAnswer, SurveyQuestion } from '../data/survey';
import { drawQuestion } from './quiz';

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|a|an)\s+/, '');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const cur = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return dp[n];
}

/** Does the typed guess match this candidate phrasing? */
function phraseMatches(guess: string, candidate: string): boolean {
  if (!guess || !candidate) return false;
  if (guess === candidate) return true;
  // Whole words either way ("cookies" vs "bake cookies", but not "elf" in "yourself").
  const within = (inner: string, outer: string) => inner.length >= 3 && ` ${outer} `.includes(` ${inner} `);
  if (within(guess, candidate) || within(candidate, guess)) return true;
  // Small typos, except in words so short that a typo is another word (ham, yam).
  const tolerance = candidate.length <= 3 ? 0 : candidate.length <= 5 ? 1 : candidate.length <= 10 ? 2 : 3;
  if (levenshtein(guess, candidate) <= tolerance) return true;
  // Most content words shared ("grandma house" vs "grandmas house").
  const gWords = new Set(guess.split(' '));
  const cWords = candidate.split(' ').filter((w) => w.length > 2);
  if (cWords.length > 1) {
    const shared = cWords.filter((w) => gWords.has(w)).length;
    if (shared / cWords.length >= 0.75) return true;
  }
  return false;
}

/** Index of the answer a typed guess matches, or -1. Exact wording beats a loose match. */
export function findAnswer(typed: string, answers: SurveyAnswer[], allowed: (i: number) => boolean = () => true): number {
  const guess = normalize(typed);
  const search = (matches: (phrase: string) => boolean) =>
    answers.findIndex((a, i) => allowed(i) && [a.text, ...a.synonyms].some((p) => matches(normalize(p))));
  const exact = search((p) => p === guess);
  return exact >= 0 ? exact : search((p) => phraseMatches(guess, p));
}

/** A random question nobody has had yet, of a different kind from the last one while any are left. */
export function drawSurvey(questions: SurveyQuestion[], asked: string[], thisDuel: string[], random?: () => number) {
  const last = questions.find((q) => q.id === asked[asked.length - 1])?.topic;
  const mixed = questions.filter((q) => q.topic !== last);
  const pool = mixed.some((q) => !asked.includes(q.id)) ? mixed : questions;
  return drawQuestion(pool, asked, thisDuel, random);
}
