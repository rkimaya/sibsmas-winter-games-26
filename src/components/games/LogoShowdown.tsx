import { useRef, useState } from 'react';
import { Check, ShoppingBag, Trophy, Undo2, X, ZoomOut } from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import LogoArt, { ZOOMS } from '../LogoArt';
import { BuzzIn, Settled } from './Buzz';
import { playBell, playBuzzer, playClick } from '../../lib/sound';
import { QUIZ_MAX, QUIZ_TARGET, drawQuestion, quizOver, scoreOf, type Points, type Side } from '../../lib/quiz';
import { loadAsked, saveAsked } from '../../lib/storage';
import {
  LOGO_CLUES, TAGLINE_CLUES,
  type LogoClue, type LogoRoundType, type TaglineClue,
} from '../../data/logo';
import '../../styles/games-a.css';
import '../../styles/games-b.css';

// Logo Showdown — North Pole Department Store.
// Logos start as an extreme close-up and the host zooms out until somebody
// buzzes in by shouting their own name. One guess each, judged by the host.
// First to three, five clues at most, and a tie goes to the gift owner.

type Clue =
  | ({ kind: 'logo' } & LogoClue)
  | ({ kind: 'tagline' } & TaglineClue);

const DECKS: Record<LogoRoundType, Clue[]> = {
  logo: LOGO_CLUES.map((c) => ({ kind: 'logo', ...c })),
  tagline: TAGLINE_CLUES.map((c) => ({ kind: 'tagline', ...c })),
};

const TYPE_LABELS: Record<LogoRoundType, string> = {
  logo: 'Zoomed-in Logos', tagline: 'Finish the Tagline',
};
const TYPES = Object.keys(TYPE_LABELS) as LogoRoundType[];

/** With both kinds open, logos and taglines take turns, logos first. */
const kindFor = (round: number, open: LogoRoundType[]) => open[round % open.length];

export default function LogoShowdown({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'confirm'>('setup');
  const [types, setTypes] = useState<LogoRoundType[]>(TYPES);
  const [clue, setClue] = useState<Clue | null>(null);
  const [step, setStep] = useState(0);
  const [points, setPoints] = useState<Points>([]);
  const [answering, setAnswering] = useState<Side | null>(null);
  const [missed, setMissed] = useState(false);
  const [done, setDone] = useState(false);
  const thisDuel = useRef<string[]>([]);

  const scoreA = scoreOf(points, 'A');
  const scoreB = scoreOf(points, 'B');
  const last = points[points.length - 1] ?? null;
  const nameOf = (side: Side) => (side === 'A' ? playerA.name : playerB.name);

  const ask = () => {
    const kind = kindFor(points.length, TYPES.filter((t) => types.includes(t)));
    const drawn = drawQuestion(DECKS[kind], loadAsked('logo'), thisDuel.current);
    saveAsked('logo', drawn.asked);
    thisDuel.current.push(drawn.question.id);
    setClue(drawn.question);
    setStep(0);
    setAnswering(null);
    setMissed(false);
    setDone(false);
  };

  const settle = (winner: Side | null) => {
    setPoints((p) => [...p, winner]);
    setAnswering(null);
    setDone(true);
    if (winner) playBell();
    else playBuzzer();
  };

  const wrong = () => {
    if (missed) { settle(null); return; }
    playBuzzer();
    setMissed(true);
    setAnswering(answering === 'A' ? 'B' : 'A');
  };

  return (
    <div className="gb-wrap ga-logo">
      <header className="game-head">
        <div className="eyebrow">North Pole Department Store</div>
        <h2>Logo Showdown</h2>
      </header>

      <div className="scorebar">
        <div className={`score-card${scoreA > scoreB ? ' leading' : ''}`}>
          <Avatar player={playerA} size={88} />
          <div><div className="who">{playerA.name}</div><div className="role">Thief</div></div>
          <div className="pts">{scoreA}</div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={88} />
          <div><div className="who">{playerB.name}</div><div className="role">Gift owner</div></div>
          <div className="pts">{scoreB}</div>
        </div>
      </div>

      {phase === 'setup' && (
        <div className="game-stage">
          <div className="panel gb-setup">
            <div className="eyebrow">First to {QUIZ_TARGET}</div>
            <h3>What&rsquo;s in the window?</h3>
            <div className="gb-seg" role="group" aria-label="Clue types">
              {TYPES.map((t) => {
                const on = types.includes(t);
                return (
                  <button key={t} className={on ? 'on' : ''} aria-pressed={on} disabled={on && types.length === 1}
                    onClick={() => setTypes(on ? types.filter((x) => x !== t) : [...types, t])}>{TYPE_LABELS[t]}</button>
                );
              })}
            </div>
            <ul className="gb-howto">
              <li><strong>Logos start zoomed in.</strong> The host zooms out until somebody knows.</li>
              <li><strong>Shout your own name</strong> to buzz in. One guess each.</li>
              <li><strong>{QUIZ_MAX} clues at most.</strong> {playerB.name} keeps the gift if it&rsquo;s a tie.</li>
            </ul>
            <button className="btn btn-gold btn-big" onClick={() => { ask(); setPhase('playing'); }}>
              <ShoppingBag size={24} /> Open the Store
            </button>
          </div>
        </div>
      )}

      {phase === 'playing' && clue && (
        <div className="game-stage">
          <div className="round-label">
            Clue {points.length + (done ? 0 : 1)} of {QUIZ_MAX} &middot; {TYPE_LABELS[clue.kind]}
          </div>

          <div className="ga-window ls-window" key={clue.id}>
            {clue.kind === 'logo' && <LogoArt clue={clue} zoom={done ? 1 : ZOOMS[step]} alt={done ? clue.brand : undefined} />}
            {clue.kind === 'tagline' && (
              <p className="ls-words">&ldquo;{done ? clue.beginning.replace('___', clue.completion) : clue.beginning}&rdquo;</p>
            )}
            {done && (
              <div className="ls-answer"><strong>{clue.brand}</strong></div>
            )}
          </div>

          <div className="gb-quiz-turn" aria-live="polite">
            {!done && !answering && (
              <BuzzIn playerA={playerA} playerB={playerB} onBuzz={(side) => { playClick(); setAnswering(side); }}>
                {clue.kind === 'logo' && step < ZOOMS.length - 1
                  ? <button className="btn btn-gold btn-big" onClick={() => { playClick(); setStep((n) => Math.min(n + 1, ZOOMS.length - 1)); }}><ZoomOut size={22} aria-hidden /> Zoom out</button>
                  : <button className="btn btn-ghost btn-big" onClick={() => settle(null)}>Nobody knows</button>}
              </BuzzIn>
            )}
            {answering && (
              <>
                <p className="gb-feedback">{missed ? `Not that one! ${nameOf(answering)}, one guess` : `${nameOf(answering)}, what’s your answer?`}</p>
                <div className="gb-winner-btns">
                  <button className="btn btn-pine btn-big" onClick={() => settle(answering)}><Check size={22} aria-hidden /> Right</button>
                  <button className="btn btn-oxblood btn-big" onClick={wrong}><X size={22} aria-hidden /> {missed ? 'Wrong or pass' : 'Wrong'}</button>
                </div>
                {!missed && <button className="btn btn-ghost btn-small" onClick={() => setAnswering(null)}><Undo2 size={16} aria-hidden /> Wrong person</button>}
              </>
            )}
            {done && (
              <Settled playerA={playerA} playerB={playerB} winner={last}
                nextLabel={quizOver(points) ? 'See the Result' : 'Next Clue'}
                onNext={() => { if (quizOver(points)) setPhase('confirm'); else ask(); }}
                onFix={(who) => setPoints((p) => [...p.slice(0, -1), who])} />
            )}
          </div>
        </div>
      )}

      {phase === 'confirm' && (
        <div className="game-stage">
          <div className="panel gb-confirm">
            <div className="eyebrow">Final score</div>
            <h3>{scoreA === scoreB ? `A tie! ${playerB.name} keeps the gift.` : `${scoreA > scoreB ? playerA.name : playerB.name} wins Logo Showdown!`}</h3>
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
            <button className="btn btn-gold btn-big" onClick={() => onFinish({
              scoreA, scoreB, tie: scoreA === scoreB,
              winnerId: scoreA === scoreB ? null : scoreA > scoreB ? playerA.id : playerB.id,
            })}>
              <Trophy size={24} /> Announce Winner
            </button>
          </div>
        </div>
      )}

      <div className="gb-hostbar">
        <button className="btn btn-ghost btn-small" onClick={onExit}>Exit to Village</button>
        {phase === 'playing' && (
          <>
            <span className="gb-spacer" />
            <button className="btn btn-gold btn-small" onClick={() => setPhase('confirm')}>Finish Game</button>
          </>
        )}
      </div>
    </div>
  );
}
