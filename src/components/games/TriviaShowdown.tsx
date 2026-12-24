import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Eye, Trophy } from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import { TRIVIA_QUESTIONS, type TriviaCategory, type TriviaQuestion } from '../../data/trivia';
import '../../styles/games-b.css';

// Trivia Showdown — North Pole Quiz Club.
// Host picks category + question count, reads each question aloud, reveals
// the answer, then marks who got it. One point per question. A tie at the
// end can go to sudden death or finish as a tie — host's choice.

type CategoryChoice = TriviaCategory | 'mixed';
type Phase = 'setup' | 'playing' | 'tie-choice' | 'confirm';

const CATEGORY_LABELS: Record<CategoryChoice, string> = {
  general: 'General',
  christmas: 'Christmas',
  mixed: 'Mixed',
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function poolFor(choice: CategoryChoice): TriviaQuestion[] {
  return choice === 'mixed'
    ? [...TRIVIA_QUESTIONS]
    : TRIVIA_QUESTIONS.filter((q) => q.category === choice);
}

export default function TriviaShowdown({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [category, setCategory] = useState<CategoryChoice>('mixed');
  const [count, setCount] = useState<5 | 7 | 10>(7);

  const [queue, setQueue] = useState<TriviaQuestion[]>([]);
  const [spare, setSpare] = useState<TriviaQuestion[]>([]); // for sudden death
  const [index, setIndex] = useState(0);
  const [suddenDeath, setSuddenDeath] = useState(false);
  const [sdRound, setSdRound] = useState(0);

  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [marked, setMarked] = useState<'A' | 'B' | 'none' | null>(null);

  const question: TriviaQuestion | undefined = queue[index];
  const isLast = index >= queue.length - 1;

  const start = () => {
    const shuffled = shuffle(poolFor(category));
    setQueue(shuffled.slice(0, count));
    setSpare(shuffled.slice(count));
    setIndex(0);
    setScoreA(0);
    setScoreB(0);
    setSuddenDeath(false);
    setSdRound(0);
    setPicked(null);
    setRevealed(false);
    setMarked(null);
    setPhase('playing');
  };

  const mark = (who: 'A' | 'B' | 'none') => {
    if (marked !== null) return;
    setMarked(who);
    if (who === 'A') {
      setScoreA((s) => s + 1);
      playBell();
    } else if (who === 'B') {
      setScoreB((s) => s + 1);
      playBell();
    } else {
      playBuzzer();
    }
  };

  const next = () => {
    if (suddenDeath) {
      // Someone scored in sudden death: they win on the spot.
      if (marked === 'A' || marked === 'B') {
        setPhase('confirm');
        return;
      }
      // Nobody got it: another sudden-death question.
      drawSuddenDeath();
      return;
    }
    if (!isLast) {
      setIndex((i) => i + 1);
      setPicked(null);
      setRevealed(false);
      setMarked(null);
      return;
    }
    // End of the scheduled questions.
    if (scoreA === scoreB) {
      setPhase('tie-choice');
    } else {
      setPhase('confirm');
    }
  };

  const drawSuddenDeath = () => {
    let nextSpare = spare;
    if (nextSpare.length === 0) {
      // Ran through the whole pool: reshuffle, avoiding the current question.
      nextSpare = shuffle(poolFor(category)).filter((q) => q.id !== question?.id);
    }
    const [head, ...rest] = nextSpare;
    setQueue([head]);
    setSpare(rest);
    setIndex(0);
    setSdRound((r) => r + 1);
    setPicked(null);
    setRevealed(false);
    setMarked(null);
    setPhase('playing');
  };

  const startSuddenDeath = () => {
    setSuddenDeath(true);
    setSdRound(0);
    drawSuddenDeath();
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

  const progressPct = useMemo(() => {
    if (suddenDeath || queue.length === 0) return 100;
    return Math.round(((index + (marked !== null ? 1 : 0)) / queue.length) * 100);
  }, [suddenDeath, queue.length, index, marked]);

  const optionClass = (i: number) => {
    if (!question?.options) return 'gb-option';
    const classes = ['gb-option'];
    if (revealed && i === question.correctIndex) classes.push('correct');
    else if (picked === i && revealed) classes.push('wrong-pick');
    else if (picked === i) classes.push('picked');
    return classes.join(' ');
  };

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
          <Avatar player={playerA} size={56} />
          <div>
            <div className="who">{playerA.name}</div>
            <div className="role">Challenger</div>
          </div>
          <div className="pts">{scoreA}</div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={56} />
          <div>
            <div className="who">{playerB.name}</div>
            <div className="role">Defender</div>
          </div>
          <div className="pts">{scoreB}</div>
        </div>
      </div>

      {phase === 'setup' && (
        <div className="game-stage">
          <div className="panel gb-setup">
            <div className="eyebrow">Set up the showdown</div>
            <h3>Pick a category</h3>
            <div className="gb-seg" role="group" aria-label="Category">
              {(Object.keys(CATEGORY_LABELS) as CategoryChoice[]).map((c) => (
                <button key={c} className={category === c ? 'on' : ''} onClick={() => setCategory(c)}>
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
            <h3>How many questions?</h3>
            <div className="gb-seg" role="group" aria-label="Question count">
              {([5, 7, 10] as const).map((n) => (
                <button key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>
                  {n} questions
                </button>
              ))}
            </div>
            <p className="gb-note" style={{ color: 'var(--ink)' }}>
              One point per question. The host reads each question aloud, reveals the answer,
              then marks who got it. Tied at the end? Sudden death decides it.
            </p>
            <button className="btn btn-gold btn-big" onClick={start}>
              <BookOpen size={24} /> Start the Showdown
            </button>
          </div>
        </div>
      )}

      {phase === 'playing' && question && (
        <div className="game-stage">
          {suddenDeath ? (
            <div className="gb-sudden">Sudden Death{sdRound > 1 ? ` — Round ${sdRound}` : ''}</div>
          ) : (
            <>
              <div className="round-label">
                Question {index + 1} of {queue.length} &middot;{' '}
                {question.category === 'christmas' ? 'Christmas' : 'General'} &middot;{' '}
                {question.difficulty}
              </div>
              <div className="gb-progress" aria-hidden="true">
                <div className="gb-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </>
          )}

          <div className="panel gb-qcard">
            <p className="gb-qtext">{question.question}</p>
          </div>

          {question.options ? (
            <div className="gb-options">
              {question.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  className={optionClass(i)}
                  disabled={revealed}
                  onClick={() => setPicked(i)}
                >
                  <span className="gb-opt-letter">{'ABCD'[i]}</span>
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            !revealed && (
              <p className="gb-note">Open question — competitors answer out loud, then reveal.</p>
            )
          )}

          {revealed && (
            <div className="gb-answer-reveal">
              <div className="eyebrow">The answer is</div>
              <div className="gb-answer-text">{question.answer}</div>
            </div>
          )}

          {!revealed ? (
            <button className="btn btn-gold btn-big" onClick={() => setRevealed(true)}>
              <Eye size={24} /> Reveal Answer
            </button>
          ) : marked === null ? (
            <div className="gb-control-group">
              <span className="gb-label">Host: who got it?</span>
              <div className="gb-winner-btns">
                <button className="btn btn-pine btn-big" onClick={() => mark('A')}>
                  {playerA.name} got it
                </button>
                <button className="btn btn-ghost btn-big" onClick={() => mark('none')}>
                  Nobody
                </button>
                <button className="btn btn-oxblood btn-big" onClick={() => mark('B')}>
                  {playerB.name} got it
                </button>
              </div>
            </div>
          ) : (
            <button className="btn btn-gold btn-big" onClick={next}>
              {suddenDeath
                ? marked === 'none'
                  ? 'Next Sudden-Death Question'
                  : 'See the Result'
                : isLast
                  ? 'See the Result'
                  : 'Next Question'}{' '}
              <ArrowRight size={24} />
            </button>
          )}
        </div>
      )}

      {phase === 'tie-choice' && (
        <div className="game-stage">
          <div className="panel gb-confirm">
            <div className="eyebrow">Dead even</div>
            <h3>
              Tied {scoreA} to {scoreB}!
            </h3>
            <p className="gb-note" style={{ color: 'var(--ink)' }}>
              Settle it with sudden death — first to answer one correctly wins — or call it a tie.
            </p>
            <button className="btn btn-oxblood btn-big" onClick={startSuddenDeath}>
              Sudden Death
            </button>
            <button className="btn btn-ghost" onClick={() => setPhase('confirm')} style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}>
              Finish as a Tie
            </button>
          </div>
        </div>
      )}

      {phase === 'confirm' && (
        <div className="game-stage">
          <div className="panel gb-confirm">
            <div className="eyebrow">Final score</div>
            <h3>
              {scoreA === scoreB
                ? "It's a tie!"
                : `${scoreA > scoreB ? playerA.name : playerB.name} wins Trivia Showdown!`}
            </h3>
            <div className="gb-final-score">
              <div className="gb-final-side">
                <Avatar player={playerA} size={72} />
                <span className="gb-final-name">{playerA.name}</span>
                <span className="gb-final-pts">{scoreA}</span>
              </div>
              <span className="gb-final-vs">to</span>
              <div className="gb-final-side">
                <Avatar player={playerB} size={72} />
                <span className="gb-final-name">{playerB.name}</span>
                <span className="gb-final-pts">{scoreB}</span>
              </div>
            </div>
            <button className="btn btn-gold btn-big" onClick={announce}>
              <Trophy size={24} /> Announce Winner
            </button>
            {scoreA === scoreB && (
              <button className="btn btn-ghost" onClick={() => setPhase('tie-choice')} style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}>
                Actually, Sudden Death
              </button>
            )}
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
