import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import { SPELLING_WORDS, type Difficulty, type SpellingWord } from '../../data/spelling';
import '../../styles/games-a.css';

type DifficultyChoice = Difficulty | 'mixed';
type Who = 'A' | 'B';

interface Turn {
  who: Who;
  word: SpellingWord;
  difficulty: Difficulty;
  round: number; // 1-based paired round
  suddenDeath: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const DIFF_LABELS: Record<DifficultyChoice, string> = {
  easy: 'Easy', medium: 'Medium', hard: 'Hard', mixed: 'Mixed',
};

export default function SpellingBee({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<'setup' | 'play' | 'tie' | 'confirm'>('setup');
  const [choice, setChoice] = useState<DifficultyChoice>('mixed');
  const [roundsPerPlayer, setRoundsPerPlayer] = useState(3);
  const [queue, setQueue] = useState<Turn[]>([]);
  const [turnIdx, setTurnIdx] = useState(0);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [judged, setJudged] = useState<null | 'correct' | 'incorrect'>(null);
  const [hostVisible, setHostVisible] = useState(true);
  const [showDef, setShowDef] = useState(false);
  const [showPos, setShowPos] = useState(false);
  const [showSentence, setShowSentence] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());

  // 30s timer
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);
  const buzzedRef = useRef(false);

  const turn = queue[turnIdx];
  const currentPlayer = turn?.who === 'A' ? playerA : playerB;
  const winnerName = scoreA === scoreB ? null : scoreA > scoreB ? playerA.name : playerB.name;
  const inSuddenDeath = !!turn?.suddenDeath;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, +(s - 0.1).toFixed(2)));
    }, 100);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (secondsLeft <= 0 && timerRunning && !buzzedRef.current) {
      buzzedRef.current = true;
      setTimerRunning(false);
      playBuzzer();
      setFeedback("Time's up!");
    }
  }, [secondsLeft, timerRunning]);

  const resetTimer = () => {
    setSecondsLeft(30);
    setTimerRunning(false);
    buzzedRef.current = false;
  };

  /** Build one balanced pair: both players, same difficulty, unused words. */
  const makePair = (round: number, suddenDeath: boolean, used: Set<string>): Turn[] => {
    const diff: Difficulty = choice === 'mixed'
      ? (['easy', 'medium', 'hard'] as Difficulty[])[(round - 1) % 3]
      : choice;
    let pool = shuffle(SPELLING_WORDS[diff].filter((w) => !used.has(w.word)));
    if (pool.length < 2) pool = shuffle(SPELLING_WORDS[diff]); // recycle only if exhausted
    const [wA, wB] = pool;
    used.add(wA.word); used.add(wB.word);
    return [
      { who: 'A', word: wA, difficulty: diff, round, suddenDeath },
      { who: 'B', word: wB, difficulty: diff, round, suddenDeath },
    ];
  };

  const start = () => {
    const used = new Set<string>();
    const turns: Turn[] = [];
    // Mixed: cycle difficulties evenly across rounds for fairness.
    for (let r = 1; r <= roundsPerPlayer; r++) turns.push(...makePair(r, false, used));
    setUsedWords(used);
    setQueue(turns);
    setTurnIdx(0); setScoreA(0); setScoreB(0);
    setJudged(null); setFeedback('');
    setHostVisible(true); setShowDef(false); setShowPos(false); setShowSentence(false);
    resetTimer();
    setPhase('play');
  };

  const judge = (correct: boolean) => {
    if (!turn || judged) return;
    setTimerRunning(false);
    setJudged(correct ? 'correct' : 'incorrect');
    if (correct) {
      playBell();
      if (turn.who === 'A') setScoreA((s) => s + 1); else setScoreB((s) => s + 1);
      setFeedback(`Correct — point to ${currentPlayer.name}!`);
    } else {
      playBuzzer();
      setFeedback(`Not quite, ${currentPlayer.name}.`);
    }
  };

  const next = () => {
    setJudged(null);
    setShowDef(false); setShowPos(false); setShowSentence(false);
    setHostVisible(true);
    setFeedback('');
    resetTimer();
    if (turnIdx + 1 < queue.length) {
      setTurnIdx(turnIdx + 1);
    } else if (scoreA === scoreB) {
      setPhase('tie');
    } else {
      setPhase('confirm');
    }
  };

  const suddenDeath = () => {
    const used = new Set(usedWords);
    const pair = makePair((turn?.round ?? roundsPerPlayer) + 1, true, used);
    setUsedWords(used);
    setQueue((q) => [...q, ...pair]);
    setTurnIdx(queue.length);
    setJudged(null); setFeedback('Sudden death — next point advantage wins!');
    setHostVisible(true); setShowDef(false); setShowPos(false); setShowSentence(false);
    resetTimer();
    setPhase('play');
  };

  return (
    <div className="ga-screen ga-spell-bg">
      <header className="game-head">
        <div className="eyebrow">The Cozy Lodge</div>
        <h2>Spelling Bee</h2>
      </header>

      <div className="scorebar">
        <div className={`score-card${scoreA > scoreB ? ' leading' : ''}`}>
          <Avatar player={playerA} size={54} />
          <div><div className="who">{playerA.name}</div><div className="role">Challenger</div></div>
          <div className="pts"><span key={scoreA} className="ga-pop">{scoreA}</span></div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={54} />
          <div><div className="who">{playerB.name}</div><div className="role">Defender</div></div>
          <div className="pts"><span key={scoreB} className="ga-pop">{scoreB}</span></div>
        </div>
      </div>

      <main className="game-stage">
        {phase === 'setup' && (
          <section className="panel ga-setup ga-rise">
            <div className="eyebrow" style={{ color: 'var(--pine)' }}>Host Setup</div>
            <h3>Take your places by the chalkboard</h3>
            <p>
              Players take turns spelling aloud. Each round both players get a word of the
              same difficulty, so it stays fair. The word stays on the host card only —
              never big on stage until after the attempt.
            </p>
            <div className="ga-setup-group">
              <div className="ga-setup-label" style={{ color: 'var(--pine)' }}>Difficulty</div>
              <div className="ga-chips">
                {(Object.keys(DIFF_LABELS) as DifficultyChoice[]).map((d) => (
                  <button key={d} type="button" className={`ga-chip${choice === d ? ' on' : ''}`}
                    onClick={() => setChoice(d)}>{DIFF_LABELS[d]}</button>
                ))}
              </div>
            </div>
            <div className="ga-setup-group">
              <div className="ga-setup-label" style={{ color: 'var(--pine)' }}>Words per player</div>
              <div className="ga-chips">
                {[3, 5].map((n) => (
                  <button key={n} type="button" className={`ga-chip${roundsPerPlayer === n ? ' on' : ''}`}
                    onClick={() => setRoundsPerPlayer(n)}>{n}</button>
                ))}
              </div>
            </div>
            <div className="host-row" style={{ marginTop: '1.4rem' }}>
              <button type="button" className="btn btn-pine btn-big" onClick={start}>Start the Bee</button>
            </div>
          </section>
        )}

        {phase === 'play' && turn && (
          <>
            <div className="round-label">
              {inSuddenDeath ? 'Sudden Death' : `Round ${turn.round} of ${roundsPerPlayer}`} · {DIFF_LABELS[turn.difficulty]} word
            </div>

            <section className="ga-board ga-rise" key={turnIdx}>
              <div className="ga-board-inner">
                <div className="ga-turn">
                  <span className="ga-turn-name">{currentPlayer.name}</span>, your word is…
                </div>
                <div className="ga-tiles" aria-label={judged ? turn.word.word : 'Word hidden until after the attempt'}>
                  {turn.word.word.split('').map((letter, i) => (
                    <span key={i}
                      className={`ga-tile ga-flip${judged ? (judged === 'correct' ? ' good' : ' bad') : ' blank'}`}
                      style={{ animationDelay: `${i * 45}ms` }}>
                      {judged ? letter : '?'}
                    </span>
                  ))}
                </div>
                <div className="ga-board-note">
                  {judged
                    ? `The word was “${turn.word.word}”.`
                    : `${turn.word.word.length} letters — spell it aloud, ${currentPlayer.name}!`}
                </div>
              </div>
            </section>

            <section className="ga-host-card">
              <div className="ga-host-tag">Host only — read aloud, do not show the spelling</div>
              <div className={`ga-host-word${hostVisible ? '' : ' ga-hidden-word'}`}>
                {hostVisible ? turn.word.word : '• • • • •'}
              </div>
              {showPos && <div className="ga-host-line"><b>Part of speech:</b> {turn.word.partOfSpeech}</div>}
              {showDef && <div className="ga-host-line"><b>Definition:</b> {turn.word.definition}</div>}
              {showSentence && <div className="ga-host-line"><b>In a sentence:</b> {turn.word.sentence}</div>}
              <div className="host-row" style={{ marginTop: '.7rem' }}>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setHostVisible((v) => !v)}>
                  {hostVisible ? 'Hide Word' : 'Show Word'}
                </button>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setShowPos((v) => !v)}>
                  {showPos ? 'Hide' : 'Reveal'} Part of Speech
                </button>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setShowDef((v) => !v)}>
                  {showDef ? 'Hide' : 'Reveal'} Definition
                </button>
                <button type="button" className="btn btn-ghost btn-small" onClick={() => setShowSentence((v) => !v)}>
                  {showSentence ? 'Hide' : 'Reveal'} Sentence
                </button>
              </div>
            </section>

            <div className="ga-timer">
              <div className="ga-timer-bar">
                <div className={`ga-timer-fill${secondsLeft <= 10 ? ' low' : ''}`}
                  style={{ width: `${(secondsLeft / 30) * 100}%` }} />
              </div>
              <div className="ga-timer-num">{Math.ceil(secondsLeft)}s</div>
              <div className="host-row">
                <button type="button" className="btn btn-ghost btn-small" disabled={timerRunning || !!judged}
                  onClick={() => { buzzedRef.current = false; setTimerRunning(true); }}>
                  Start 30s Timer
                </button>
                <button type="button" className="btn btn-ghost btn-small" onClick={resetTimer}>Reset Timer</button>
              </div>
            </div>

            {feedback && <div className="ga-feedback" aria-live="polite">{feedback}</div>}

            <div className="host-row">
              {!judged ? (
                <>
                  <button type="button" className="btn btn-pine btn-big" onClick={() => judge(true)}>Correct</button>
                  <button type="button" className="btn btn-oxblood btn-big" onClick={() => judge(false)}>Incorrect</button>
                </>
              ) : (
                <button type="button" className="btn btn-gold btn-big" onClick={next}>
                  {turnIdx + 1 < queue.length ? 'Next Speller' : 'See the Result'}
                </button>
              )}
            </div>
          </>
        )}

        {phase === 'tie' && (
          <section className="panel ga-confirm ga-rise">
            <div className="eyebrow" style={{ color: 'var(--pine)' }}>All Tied Up</div>
            <h3>{scoreA} — {scoreB}. One more pair?</h3>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.5 }}>
              Sudden death: each player spells one more word of the same difficulty.
              Repeat until someone leads — or call it a tie right here.
            </p>
            <div className="host-row" style={{ marginTop: '1.3rem' }}>
              <button type="button" className="btn btn-pine btn-big" onClick={suddenDeath}>Sudden Death</button>
              <button type="button" className="btn btn-ghost" style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}
                onClick={() => setPhase('confirm')}>
                Finish as a Tie
              </button>
            </div>
          </section>
        )}

        {phase === 'confirm' && (
          <section className="panel ga-confirm ga-rise">
            <div className="eyebrow" style={{ color: 'var(--pine)' }}>Final Score</div>
            <h3>{winnerName ? `${winnerName} spells victory!` : 'A perfectly spelled tie!'}</h3>
            <div className="ga-final-score">
              <div className="ga-final-side">
                <Avatar player={playerA} size={72} />
                <div className="ga-final-name">{playerA.name}</div>
                <div className="ga-final-pts" style={{ color: 'var(--pine)' }}>{scoreA}</div>
              </div>
              <div className="ga-final-dash">—</div>
              <div className="ga-final-side">
                <Avatar player={playerB} size={72} />
                <div className="ga-final-name">{playerB.name}</div>
                <div className="ga-final-pts" style={{ color: 'var(--pine)' }}>{scoreB}</div>
              </div>
            </div>
            <div className="host-row">
              <button type="button" className="btn btn-ghost" style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}
                onClick={() => setPhase(queue.length ? 'play' : 'setup')}>
                Back
              </button>
              <button type="button" className="btn btn-gold btn-big"
                onClick={() => onFinish({
                  scoreA, scoreB,
                  winnerId: scoreA === scoreB ? null : scoreA > scoreB ? playerA.id : playerB.id,
                  tie: scoreA === scoreB,
                })}>
                Announce Winner
              </button>
            </div>
          </section>
        )}

        <div className="host-row">
          <button type="button" className="btn btn-ghost btn-small" onClick={onExit}>Exit to Village</button>
          {phase === 'play' && (
            <button type="button" className="btn btn-ghost btn-small" onClick={() => { setTimerRunning(false); setPhase('confirm'); }}>
              Finish Game
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
