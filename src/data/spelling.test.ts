import { describe, expect, it } from 'vitest';
import { SPELLING_WORDS, gapSentence } from './spelling';

describe('spelling words', () => {
  it('never give away the spelling in the sentence or definition', () => {
    Object.values(SPELLING_WORDS).flat().forEach((w) => {
      expect(gapSentence(w), w.word).toContain('_____');
      expect(`${gapSentence(w)} ${w.definition}`.toLowerCase(), w.word).not.toContain(w.word);
    });
  });
});
