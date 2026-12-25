import { describe, expect, it } from 'vitest';
import { SURVEY_QUESTIONS } from '../data/survey';
import { drawSurvey, findAnswer } from './survey';

const board = (id: string) => SURVEY_QUESTIONS.find((q) => q.id === id)!.answers;
const hit = (id: string, guess: string) => board(id)[findAnswer(guess, board(id))]?.text;

describe('survey answers', () => {
  it('match every listed wording to the right answer, highest points first', () => {
    SURVEY_QUESTIONS.forEach((q) => q.answers.forEach((a, i) => {
      [a.text, ...a.synonyms].forEach((p) => expect(q.answers[findAnswer(p, q.answers)]?.text, `${q.id}: ${p}`).toBe(a.text));
      if (i) expect(a.points, q.id).toBeLessThan(q.answers[i - 1].points);
    }));
  });

  it('forgive typos but not different words', () => {
    expect(hit('christmas-dinner', 'Turky')).toBe('Turkey');
    expect(hit('christmas-dinner', 'yam')).toBeUndefined();
    expect(hit('christmas-movie', 'the polar express')).toBe('The Polar Express');
    expect(hit('christmas-movie', 'be yourself')).toBeUndefined();
    expect(hit('late', 'lost my keys')).toBe('Couldn’t find something');
  });
});

describe('drawSurvey', () => {
  it('uses all 25 before repeating and mixes up the topics', () => {
    let asked: string[] = [];
    for (let i = 0; i < 25; i++) asked = drawSurvey(SURVEY_QUESTIONS, asked, []).asked;
    expect(new Set(asked).size).toBe(25);
    const topics = asked.slice(0, 10).map((id) => SURVEY_QUESTIONS.find((q) => q.id === id)!.topic);
    topics.slice(1).forEach((t, i) => expect(t).not.toBe(topics[i]));
    expect(asked).toContain(drawSurvey(SURVEY_QUESTIONS, asked, asked.slice(-2)).question.id);
  });
});
