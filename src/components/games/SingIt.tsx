import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Mic, RotateCcw, Shuffle, Timer, Trophy } from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import '../../styles/games-b.css';

// Sing It — North Pole Karaoke Club.
// A random letter appears; each competitor sings a lyric whose FIRST WORD
// starts with that letter. The host judges and marks the round winner.
// First to the target (3 or 5) wins the duel. No lyrics are shown anywhere.

// Pool intentionally excludes Q, X, Z (too few singable openers); J stays in.
export const LETTER_POOL = 'ABCDEFGHIJKLMNOPRSTUVWY'.split('');

const TIMER_CHOICES = [10, 20, 30];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Phase = 'playing' | 'confirm';

export default function SingIt({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [target, setTarget] = useState<3 | 5>(3);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [round, setRound] = useState(1);
  const [deck, setDeck] = useState<string[]>(() => shuffle(LETTER_POOL));
  const [deckIndex, setDeckIndex] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>('playing');
  const [naturalEnd, setNaturalEnd] = useState(false);
  const [lastResult, setLastResult] = useState('');

  const [timerLength, setTimerLength] = useState(20);
  const [timeLeft, setTimeLeft] = useState(20);
  const [timerRunning, setTimerRunning] = useState(false);
  const buzzedRef = useRef(false);

  const letter = deck[deckIndex % deck.length];

  const resetTimer = useCallback(
    (length = timerLength) => {
      setTimerRunning(false);
      setTimeLeft(length);
      buzzedRef.current = false;
    },
    [timerLength],
  );

  // Countdown tick.
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => Math.max(0, +(t - 0.1).toFixed(2)));
    }, 100);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Buzzer exactly once when the clock hits zero.
  useEffect(() => {
    if (timerRunning && timeLeft <= 0 && !buzzedRef.current) {
      buzzedRef.current = true;
      setTimerRunning(false);
      playBuzzer();
    }
  }, [timeLeft, timerRunning]);

  const advanceLetter = useCallback(() => {
    setUsed((u) => (u.includes(letter) ? u : [...u, letter]));
    if (deckIndex + 1 >= deck.length) {
      // Pool exhausted: reshuffle a fresh deck (letters may repeat only now).
      setDeck(shuffle(LETTER_POOL));
      setDeckIndex(0);
      setUsed([]);
    } else {
      setDeckIndex(deckIndex + 1);
    }
    resetTimer();
  }, [deck, deckIndex, letter, resetTimer]);

  const markRound = (winner: 'A' | 'B' | 'tie') => {
    const nextA = scoreA + (winner === 'A' ? 1 : 0);
    const nextB = scoreB + (winner === 'B' ? 1 : 0);
    setScoreA(nextA);
    setScoreB(nextB);
    if (winner === 'tie') {
      setLastResult(`Round ${round} tied — nobody takes the point.`);
    } else {
      playBell();
      setLastResult(`${winner === 'A' ? playerA.name : playerB.name} takes round ${round}!`);
    }
    if (nextA >= target || nextB >= target) {
      setNaturalEnd(true);
      setPhase('confirm');
      resetTimer();
      return;
    }
    setRound((r) => r + 1);
    advanceLetter();
  };

  const finishEarly = () => {
    setNaturalEnd(false);
    setPhase('confirm');
    resetTimer();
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

  const bulbs = useMemo(() => {
    // Marquee bulbs spaced around the frame edge (percent positions).
    const pts: { left: string; top: string; dim: boolean }[] = [];
    const per = 14;
    for (let i = 0; i < per; i++) {
      const x = (i / (per - 1)) * 100;
      pts.push({ left: `calc(${x}% - 7px)`, top: '-7px', dim: i % 2 === 0 });
      pts.push({ left: `calc(${x}% - 7px)`, top: 'calc(100% - 7px)', dim: i % 2 === 1 });
    }
    const side = 6;
    for (let i = 1; i < side - 1; i++) {
      const y = (i / (side - 1)) * 100;
      pts.push({ left: '-7px', top: `calc(${y}% - 7px)`, dim: i % 2 === 0 });
      pts.push({ left: 'calc(100% - 7px)', top: `calc(${y}% - 7px)`, dim: i % 2 === 1 });
    }
    return pts;
  }, []);

  const ringR = 44;
  const ringC = 2 * Math.PI * ringR;
  const ringFrac = timerLength > 0 ? timeLeft / timerLength : 0;

  const pips = (score: number) => (
    <div className="gb-pips" aria-label={`${score} of ${target} rounds won`}>
      {Array.from({ length: target }, (_, i) => (
        <span key={i} className={`gb-pip${i < score ? ' won' : ''}`} />
      ))}
    </div>
  );

  return (
    <div className="gb-wrap gb-sing">
      <header className="game-head">
        <div className="eyebrow">North Pole Karaoke Club</div>
        <h2>Sing It</h2>
      </header>

      <div className="scorebar">
        <div className={`score-card${scoreA > scoreB ? ' leading' : ''}`}>
          <Avatar player={playerA} size={88} />
          <div>
            <div className="who">{playerA.name}</div>
            <div className="role">Thief</div>
            {pips(scoreA)}
          </div>
          <div className="pts">{scoreA}</div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={88} />
          <div>
            <div className="who">{playerB.name}</div>
            <div className="role">Gift owner</div>
            {pips(scoreB)}
          </div>
          <div className="pts">{scoreB}</div>
        </div>
      </div>

      {phase === 'confirm' ? (
        <div className="game-stage">
          <div className="panel gb-confirm">
            <div className="eyebrow">{naturalEnd ? 'We have a winner' : 'Final score'}</div>
            <h3>
              {scoreA === scoreB
                ? `A tie! ${playerB.name} keeps the gift.`
                : `${scoreA > scoreB ? playerA.name : playerB.name} wins Sing It!`}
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
            {!naturalEnd && (
              <button className="btn btn-ghost" onClick={() => setPhase('playing')}>
                Keep Playing
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="game-stage">
          <div className="round-label">
            Round {round} &middot; First to {target} wins
          </div>

          <div className="gb-marquee">
            <div className="gb-bulbs" aria-hidden="true">
              {bulbs.map((b, i) => (
                <span
                  key={i}
                  className={`gb-bulb${b.dim ? ' dim' : ''}`}
                  style={{ left: b.left, top: b.top, animationDelay: b.dim ? '0.5s' : '0s' }}
                />
              ))}
            </div>
            <div className="gb-mic-row">
              <Mic size={26} />
              <span className="eyebrow">Your letter is</span>
              <Mic size={26} />
            </div>
            <div className="gb-letter" aria-label={`Letter ${letter}`}>
              {letter}
            </div>
            <p className="gb-sing-prompt">
              Sing a lyric whose <strong>first word</strong> starts with{' '}
              <strong>&ldquo;{letter}&rdquo;</strong>
            </p>
          </div>

          <p className="gb-note">
            The same lyric can&rsquo;t be reused in this duel — host, keep them honest.
          </p>
          {lastResult && <div className="gb-feedback good">{lastResult}</div>}

          <div className="gb-timer">
            <div className={`gb-timer-ring${timeLeft <= 5 && timeLeft > 0 ? ' low' : ''}`}>
              <svg width="104" height="104" viewBox="0 0 104 104">
                <circle className="gb-ring-bg" cx="52" cy="52" r={ringR} fill="none" strokeWidth="9" />
                <circle
                  className="gb-ring-fg"
                  cx="52"
                  cy="52"
                  r={ringR}
                  fill="none"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringC * (1 - ringFrac)}
                />
              </svg>
              <div className="gb-timer-num">{Math.ceil(timeLeft)}</div>
            </div>
            <div className="host-row">
              <button
                className="btn btn-gold"
                onClick={() => {
                  if (timeLeft <= 0) resetTimer();
                  setTimerRunning((r) => !r);
                }}
              >
                <Timer size={20} /> {timerRunning ? 'Pause Timer' : timeLeft < timerLength && timeLeft > 0 ? 'Resume Timer' : 'Start Timer'}
              </button>
              <button className="btn btn-ghost" onClick={() => resetTimer()}>
                <RotateCcw size={18} /> Reset
              </button>
              <div className="gb-seg" role="group" aria-label="Timer length">
                {TIMER_CHOICES.map((s) => (
                  <button
                    key={s}
                    className={timerLength === s ? 'on' : ''}
                    onClick={() => {
                      setTimerLength(s);
                      resetTimer(s);
                    }}
                  >
                    {s}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="gb-control-group">
            <span className="gb-label">Host: who won the round?</span>
            <div className="gb-winner-btns">
              <button className="btn btn-pine btn-big" onClick={() => markRound('A')}>
                {playerA.name} wins
              </button>
              <button className="btn btn-ghost btn-big" onClick={() => markRound('tie')}>
                Tie round
              </button>
              <button className="btn btn-oxblood btn-big" onClick={() => markRound('B')}>
                {playerB.name} wins
              </button>
            </div>
          </div>

          {(used.length > 0 || letter) && (
            <div className="gb-control-group">
              <span className="gb-label">Letters this duel</span>
              <div className="gb-used">
                {used.map((l) => (
                  <span key={l} className="gb-used-chip spent">
                    {l}
                  </span>
                ))}
                <span className="gb-used-chip current">{letter}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="gb-hostbar">
        <button className="btn btn-ghost btn-small" onClick={onExit}>
          Exit to Village
        </button>
        {phase === 'playing' && (
          <>
            <button className="btn btn-ghost btn-small" onClick={advanceLetter}>
              <Shuffle size={16} /> New Letter
            </button>
            <div className="gb-control-group">
              <span className="gb-label">First to</span>
              <div className="gb-seg" role="group" aria-label="Rounds to win">
                {([3, 5] as const).map((n) => (
                  <button
                    key={n}
                    className={target === n ? 'on' : ''}
                    disabled={scoreA >= n || scoreB >= n}
                    onClick={() => setTarget(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <span className="gb-spacer" />
            <button className="btn btn-gold btn-small" onClick={finishEarly}>
              Finish Game
            </button>
          </>
        )}
      </div>
    </div>
  );
}
