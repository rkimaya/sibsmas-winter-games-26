import { useRef, useState } from 'react';
import { BookOpen, Trophy, Undo2 } from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { BuzzIn, Settled } from './Buzz';
import { playBell, playBuzzer, playClick } from '../../lib/sound';
import { QUIZ_MAX, QUIZ_TARGET, drawQuestion, quizOver, scoreOf, type Points, type Side } from '../../lib/quiz';
import { loadAsked, saveAsked } from '../../lib/storage';
import { TRIVIA_QUESTIONS, type TriviaCategory, type TriviaQuestion } from '../../data/trivia';
import '../../styles/games-b.css';

// Trivia Showdown — North Pole Quiz Club.
// Players shout their own name to buzz in and the host taps who was first.
// They get one guess, and the game marks it; a miss gives the other player one
// guess at what's left. First to three, five questions at most, and a tie goes
// to the gift owner.

type CategoryChoice = TriviaCategory | 'mixed';
type Phase = 'setup' | 'playing' | 'confirm';

const CATEGORY_LABELS: Record<CategoryChoice, string> = {
  general: 'General',
  christmas: 'Christmas',
  mixed: 'Mixed',
};

export default function TriviaShowdown({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [category, setCategory] = useState<CategoryChoice>('mixed');
  const [question, setQuestion] = useState<TriviaQuestion | null>(null);
  /** one entry per finished question; the scores are counted from it */
  const [points, setPoints] = useState<Points>([]);
  const [answering, setAnswering] = useState<Side | null>(null);
  const [misses, setMisses] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const thisDuel = useRef<string[]>([]);

  const scoreA = scoreOf(points, 'A');
  const scoreB = scoreOf(points, 'B');
  const last = points[points.length - 1] ?? null;
  const nameOf = (side: Side) => (side === 'A' ? playerA.name : playerB.name);

  const ask = () => {
    const pool = TRIVIA_QUESTIONS.filter((q) => category === 'mixed' || q.category === category);
    const drawn = drawQuestion(pool, loadAsked('trivia'), thisDuel.current);
    saveAsked('trivia', drawn.asked);
    thisDuel.current.push(drawn.question.id);
    setQuestion(drawn.question);
    setAnswering(null);
    setMisses([]);
    setDone(false);
  };

  const start = () => {
    ask();
    setPhase('playing');
  };

  const buzz = (side: Side) => {
    playClick();
    setAnswering(side);
  };

  const settle = (winner: Side | null) => {
    setPoints((p) => [...p, winner]);
    setAnswering(null);
    setDone(true);
    if (winner) playBell();
    else playBuzzer();
  };

  const guess = (i: number) => {
    if (!question || !answering) return;
    if (i === question.correct) {
      settle(answering);
      return;
    }
    setMisses((m) => [...m, i]);
    if (misses.length) settle(null);
    else {
      playBuzzer();
      setAnswering(answering === 'A' ? 'B' : 'A');
    }
  };

  const next = () => {
    if (quizOver(points)) setPhase('confirm');
    else ask();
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

  const optionClass = (i: number) =>
    `gb-option${done && i === question?.correct ? ' correct' : ''}${misses.includes(i) ? ' wrong-pick' : ''}`;

  return (
    <div className="gb-wrap gb-trivia">
      <span className="gb-qmark" style={{ fontSize: '26rem', left: '-3rem', top: '6rem' }} aria-hidden="true">?</span>
      <span className="gb-qmark" style={{ fontSize: '18rem', right: '-1rem', bottom: '2rem' }} aria-hidden="true">?</span>

      <header className="game-head">
        <div className="eyebrow">North Pole Quiz Club</div>
        <h2>Trivia Showdown</h2>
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

      {phase === 'setup' && (
        <div className="game-stage">
          <div className="panel gb-setup">
            <div className="eyebrow">First to {QUIZ_TARGET}</div>
            <h3>Pick a category</h3>
            <div className="gb-seg" role="group" aria-label="Category">
              {(Object.keys(CATEGORY_LABELS) as CategoryChoice[]).map((c) => (
                <button key={c} className={category === c ? 'on' : ''} aria-pressed={category === c} onClick={() => setCategory(c)}>
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
            <ul className="gb-howto">
              <li><strong>Shout your own name</strong> to buzz in.</li>
              <li><strong>One guess each.</strong> If you miss, your rival gets a try.</li>
              <li><strong>{QUIZ_MAX} questions at most.</strong> {playerB.name} keeps the gift if it&rsquo;s a tie.</li>
            </ul>
            <button className="btn btn-gold btn-big" onClick={start}>
              <BookOpen size={24} /> Start the Showdown
            </button>
          </div>
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="game-stage" key={question.id}>
          <div className="round-label">
            Question {points.length + (done ? 0 : 1)} of {QUIZ_MAX} &middot; First to {QUIZ_TARGET}
          </div>

          <div className="panel gb-qcard">
            <p className="gb-qtext">{question.question}</p>
          </div>

          <div className="gb-options">
            {question.options.map((opt, i) => (
              <button key={opt} type="button" className={optionClass(i)}
                disabled={!answering || misses.includes(i)} onClick={() => guess(i)}>
                <span className="gb-opt-letter">{'ABCD'[i]}</span>
                {opt}
              </button>
            ))}
          </div>

          <div className="gb-quiz-turn" aria-live="polite">
            {!done && !answering && (
              <BuzzIn playerA={playerA} playerB={playerB} onBuzz={buzz}>
                <button className="btn btn-ghost btn-big" onClick={() => settle(null)}>Nobody knows</button>
              </BuzzIn>
            )}
            {answering && (
              <>
                <p className="gb-feedback">
                  {misses.length ? `Not that one! ${nameOf(answering)}, one guess` : `${nameOf(answering)}, what’s your answer?`}
                </p>
                <div className="gb-winner-btns">
                  {misses.length
                    ? <button className="btn btn-ghost" onClick={() => settle(null)}>Pass</button>
                    : <button className="btn btn-ghost" onClick={() => setAnswering(null)}><Undo2 size={18} aria-hidden /> Wrong person</button>}
                </div>
              </>
            )}
            {done && (
              <Settled playerA={playerA} playerB={playerB} winner={last}
                nextLabel={quizOver(points) ? 'See the Result' : 'Next Question'}
                onNext={next} onFix={(who) => setPoints((p) => [...p.slice(0, -1), who])} />
            )}
          </div>
        </div>
      )}

      {phase === 'confirm' && (
        <div className="game-stage">
          <div className="panel gb-confirm">
            <div className="eyebrow">Final score</div>
            <h3>
              {scoreA === scoreB
                ? `A tie! ${playerB.name} keeps the gift.`
                : `${scoreA > scoreB ? playerA.name : playerB.name} wins Trivia Showdown!`}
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
          </div>
        </div>
      )}

      <div className="gb-hostbar">
        <button className="btn btn-ghost btn-small" onClick={onExit}>
          Exit to Village
        </button>
        {phase === 'playing' && (
          <>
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
