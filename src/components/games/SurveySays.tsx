import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Eye, Trophy, Tv, Undo2, X } from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import { loadAsked, saveAsked } from '../../lib/storage';
import { drawSurvey, findAnswer } from '../../lib/survey';
import { SURVEY_QUESTIONS, type SurveyQuestion } from '../../data/survey';
import '../../styles/games-b.css';

// Survey Says — Family Feud Hall.
// The host picks who is answering, types their verbal answer, and submits.
// Fuzzy matching checks it against the board (answers + synonyms).

type Phase = 'playing' | 'confirm';

/** A duel is this many boards; the host can always play one more. */
const DUEL_QUESTIONS = 2;

interface Snapshot { scoreA: number; scoreB: number; strikes: number; revealed: boolean[] }

const draw = (thisDuel: SurveyQuestion[]) =>
  drawSurvey(SURVEY_QUESTIONS, loadAsked('survey'), thisDuel.map((q) => q.id));

export default function SurveySays({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [shown, setShown] = useState(() => [draw([])]); // this duel's questions, current one last
  const { question, asked } = shown[shown.length - 1];
  useEffect(() => saveAsked('survey', asked), [asked]);
  const [revealed, setRevealed] = useState<boolean[]>(() => question.answers.map(() => false));
  const [before, setBefore] = useState<Snapshot | null>(null); // what Undo goes back to
  const [answering, setAnswering] = useState<'A' | 'B'>('A');
  const [guess, setGuess] = useState('');
  const [strikes, setStrikes] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; good: boolean } | null>(null);
  const [phase, setPhase] = useState<Phase>('playing');
  const questionsPlayed = shown.length;

  const answeringPlayer = answering === 'A' ? playerA : playerB;
  const allRevealed = revealed.every(Boolean);
  const boardLocked = strikes >= 3 || allRevealed;

  const remember = () => setBefore({ scoreA, scoreB, strikes, revealed });

  const undo = () => {
    if (!before) return;
    setScoreA(before.scoreA); setScoreB(before.scoreB);
    setStrikes(before.strikes); setRevealed(before.revealed);
    setBefore(null); setFeedback(null);
  };

  const award = (points: number) => {
    if (answering === 'A') setScoreA((s) => s + points);
    else setScoreB((s) => s + points);
  };

  const revealSlot = (idx: number, withPoints: boolean) => {
    setRevealed((r) => r.map((v, i) => (i === idx ? true : v)));
    if (withPoints) award(question.answers[idx].points);
  };

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const typed = guess.trim();
    if (!typed || boardLocked) return;
    setGuess('');

    const matchIdx = findAnswer(typed, question.answers, (i) => !revealed[i]);
    if (matchIdx >= 0) {
      const ans = question.answers[matchIdx];
      remember();
      revealSlot(matchIdx, true);
      playBell();
      setFeedback({
        text: `"${ans.text}" — ${ans.points} points to ${answeringPlayer.name}!`,
        good: true,
      });
      return;
    }

    // Already on the board? No strike, just tell the host.
    const alreadyIdx = findAnswer(typed, question.answers, (i) => revealed[i]);
    if (alreadyIdx >= 0) {
      setFeedback({
        text: `"${question.answers[alreadyIdx].text}" is already on the board.`,
        good: false,
      });
      return;
    }

    remember();
    const nextStrikes = Math.min(3, strikes + 1);
    setStrikes(nextStrikes);
    playBuzzer();
    setFeedback({
      text:
        nextStrikes >= 3
          ? `Strike three! The board is locked.`
          : `Not on the board. Strike ${nextStrikes} of 3.`,
      good: false,
    });
  };

  /** Host override: click a hidden slot to reveal it and award its points. */
  const overrideSlot = (idx: number) => {
    if (revealed[idx]) return;
    const ans = question.answers[idx];
    remember();
    revealSlot(idx, true);
    playBell();
    setFeedback({
      text: `Host override: "${ans.text}" — ${ans.points} points to ${answeringPlayer.name}.`,
      good: true,
    });
  };

  const revealAll = () => {
    remember();
    setRevealed(question.answers.map(() => true));
    setFeedback({ text: 'The full board is revealed. No points for the leftovers.', good: true });
  };

  const nextQuestion = () => {
    const next = draw(shown.map((d) => d.question));
    setShown([...shown, next]);
    setRevealed(next.question.answers.map(() => false));
    setBefore(null);
    setStrikes(0);
    setGuess('');
    setFeedback(null);
  };

  const announce = () => {
    const tie = scoreA === scoreB;
    onFinish({
      scoreA,
      scoreB,
      winnerId: tie ? null : scoreA > scoreB ? playerA.id : playerB.id,
      tie,
    });
  };

  const remainingPoints = useMemo(
    () =>
      question.answers.reduce(
        (sum, ans, i) => sum + (revealed[i] ? 0 : ans.points),
        0,
      ),
    [question, revealed],
  );

  return (
    <div className="gb-wrap gb-survey">
      <header className="game-head">
        <div className="eyebrow">Family Feud Hall</div>
        <h2>Survey Says</h2>
      </header>

      <div className="scorebar">
        <div className={`score-card${scoreA > scoreB ? ' leading' : ''}`}>
          <Avatar player={playerA} size={88} />
          <div>
            <div className="who">{playerA.name}</div>
            <div className="role">Thief</div>
          </div>
          <div className="pts">{scoreA}</div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={88} />
          <div>
            <div className="who">{playerB.name}</div>
            <div className="role">Gift owner</div>
          </div>
          <div className="pts">{scoreB}</div>
        </div>
      </div>

      {phase === 'confirm' ? (
        <div className="game-stage">
          <div className="panel gb-confirm">
            <div className="eyebrow">Final score</div>
            <h3>
              {scoreA === scoreB
                ? `A tie! ${playerB.name} keeps the gift.`
                : `${scoreA > scoreB ? playerA.name : playerB.name} wins Survey Says!`}
            </h3>
            <div className="gb-final-score">
              <div className="gb-final-side">
                <Avatar player={playerA} size={112} />
                <span className="gb-final-name">{playerA.name}</span>
                <span className="gb-final-pts">{scoreA}</span>
              </div>
              <span className="gb-final-vs">to</span>
              <div className="gb-final-side">
                <Avatar player={playerB} size={112} />
                <span className="gb-final-name">{playerB.name}</span>
                <span className="gb-final-pts">{scoreB}</span>
              </div>
            </div>
            <button className="btn btn-gold btn-big" onClick={announce}>
              <Trophy size={24} /> Announce Winner
            </button>
            <button className="btn btn-ghost" onClick={() => setPhase('playing')}>
              Keep Playing
            </button>
          </div>
        </div>
      ) : (
        <div className="game-stage">
          <div className="round-label">
            Question {questionsPlayed}{questionsPlayed <= DUEL_QUESTIONS ? ` of ${DUEL_QUESTIONS}` : ''} &middot; {remainingPoints} points still on the board
          </div>

          <div className="gb-question">
            <p>{question.question}</p>
          </div>

          <div className="gb-board">
            {question.answers.map((ans, i) =>
              revealed[i] ? (
                <div key={i} className="gb-slot revealed">
                  <span className="gb-slot-num">{i + 1}</span>
                  <span className="gb-slot-answer">{ans.text}</span>
                  <span className="gb-slot-pts">{ans.points}</span>
                </div>
              ) : (
                <button
                  key={i}
                  type="button"
                  className="gb-slot"
                  title={`Host: award this to ${answeringPlayer.name}`}
                  onClick={() => overrideSlot(i)}
                >
                  <span className="gb-slot-num">{i + 1}</span>
                  <span className="gb-slot-hidden-label">Hidden answer</span>
                </button>
              ),
            )}
          </div>

          <div className="gb-strikes" aria-label={`${strikes} of 3 strikes`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`gb-strike${i < strikes ? ' on' : ''}`}>
                <X size={36} strokeWidth={3.5} />
              </span>
            ))}
          </div>

          {feedback && (
            <div className={`gb-feedback ${feedback.good ? 'good' : 'bad'}`}>{feedback.text}</div>
          )}

          <div className="gb-control-group">
            <span className="gb-label">Who is answering?</span>
            <div className="gb-turn-toggle">
              <button
                type="button"
                className={`gb-turn-btn${answering === 'A' ? ' on' : ''}`}
                onClick={() => setAnswering('A')}
              >
                <Avatar player={playerA} size={52} /> {playerA.name}
              </button>
              <button
                type="button"
                className={`gb-turn-btn${answering === 'B' ? ' on' : ''}`}
                onClick={() => setAnswering('B')}
              >
                <Avatar player={playerB} size={52} /> {playerB.name}
              </button>
            </div>
          </div>

          <form className="gb-answer-form" onSubmit={submitGuess}>
            <input
              type="text"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder={
                boardLocked
                  ? allRevealed
                    ? 'Board cleared — next question when ready'
                    : 'Three strikes — board locked'
                  : `Type ${answeringPlayer.name}'s answer…`
              }
              disabled={boardLocked}
              autoComplete="off"
            />
            <button type="submit" className="btn btn-gold btn-big" disabled={boardLocked || !guess.trim()}>
              <Tv size={22} /> Survey Says…
            </button>
          </form>

          <p className="gb-note">
            Host: if a good answer doesn&rsquo;t match, click its hidden slot to reveal it and
            award the points to {answeringPlayer.name}.
          </p>
        </div>
      )}

      <div className="gb-hostbar">
        <button className="btn btn-ghost btn-small" onClick={onExit}>
          Exit to Village
        </button>
        {phase === 'playing' && (
          <>
            <button className="btn btn-ghost btn-small" onClick={undo} disabled={!before}>
              <Undo2 size={16} /> Undo
            </button>
            <button className="btn btn-ghost btn-small" onClick={revealAll} disabled={allRevealed}>
              <Eye size={16} /> Reveal All
            </button>
            <button className={`btn btn-small ${questionsPlayed < DUEL_QUESTIONS ? 'btn-pine' : 'btn-ghost'}`} onClick={nextQuestion}>
              {questionsPlayed < DUEL_QUESTIONS ? 'Next Question' : 'One More Question'} <ArrowRight size={16} />
            </button>
            <span className="gb-spacer" />
            <button className="btn btn-gold btn-small" onClick={() => setPhase('confirm')}>
              Finish Game
            </button>
          </>
        )}
      </div>
    </div>
  );
}
