import { describe, expect, it } from 'vitest';
import { TRIVIA_QUESTIONS } from '../data/trivia';
import { drawQuestion, quizOver, scoreOf } from './quiz';

describe('quiz questions', () => {
  it('have unique ids and four different choices', () => {
    expect(new Set(TRIVIA_QUESTIONS.map((q) => q.id)).size).toBe(TRIVIA_QUESTIONS.length);
    TRIVIA_QUESTIONS.forEach((q) => {
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.options[q.correct], q.id).toBeTruthy();
    });
  });
});

describe('quizOver', () => {
  it('stops at three points or five questions', () => {
    expect(quizOver(['A', 'A'])).toBe(false);
    expect(quizOver(['A', 'A', 'A'])).toBe(true);
    expect(quizOver(['A', 'B', 'A', 'B'])).toBe(false);
    expect(quizOver(['A', 'B', null, null, null])).toBe(true);
    expect(scoreOf(['A', null, 'B', 'A'], 'A')).toBe(2);
  });
});

describe('drawQuestion', () => {
  const pool = TRIVIA_QUESTIONS.filter((q) => q.category === 'christmas');

  it('asks everything once before repeating', () => {
    let asked: string[] = [];
    for (let i = 0; i < pool.length; i++) asked = drawQuestion(pool, asked, []).asked;
    expect(new Set(asked).size).toBe(pool.length);
  });

  it('starts over when the pool runs dry, without repeating inside a duel', () => {
    const all = ['g-gold', ...pool.map((q) => q.id)];
    const duel = pool.slice(0, 3).map((q) => q.id);
    for (let i = 0; i < 50; i++) {
      const { question, asked } = drawQuestion(pool, all, duel);
      expect(duel).not.toContain(question.id);
      expect([...asked].sort()).toEqual(['g-gold', ...duel, question.id].sort());
    }
  });
});
