import { useMemo, useState } from 'react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import {
  LOGO_CLUES, TAGLINE_CLUES, COMMERCIAL_CLUES,
  type LogoClue, type LogoRoundType,
} from '../../data/logo';
import '../../styles/games-a.css';

type Clue =
  | { kind: 'logo'; data: LogoClue }
  | { kind: 'tagline'; data: (typeof TAGLINE_CLUES)[number] }
  | { kind: 'commercial'; data: (typeof COMMERCIAL_CLUES)[number] };

const TYPE_LABELS: Record<LogoRoundType, string> = {
  logo: 'Logo Recognition',
  tagline: 'Finish the Tagline',
  commercial: 'Commercial Break',
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Motif({ clue }: { clue: LogoClue }) {
  const { motif, display, fg, accent } = clue;
  const big = display.length <= 2 ? 'clamp(6rem,18vw,11rem)' : display.length <= 6 ? 'clamp(3.4rem,10vw,6rem)' : 'clamp(2.6rem,8vw,4.6rem)';
  switch (motif) {
    case 'swoosh':
      return (
        <svg viewBox="0 0 180 110" width="min(420px,80vw)" role="img" aria-label="Brand mark">
          <path d="M8 78 Q55 108 172 12 Q78 84 30 58 Q10 47 8 78 Z" fill={accent} />
        </svg>
      );
    case 'target':
      return (
        <svg viewBox="0 0 200 200" width="min(300px,62vw)" role="img" aria-label="Brand mark">
          <circle cx="100" cy="100" r="92" fill={accent} />
          <circle cx="100" cy="100" r="62" fill="#FFFFFF" />
          <circle cx="100" cy="100" r="32" fill={accent} />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 200 200" width="min(300px,62vw)" role="img" aria-label="Brand mark">
          <defs><clipPath id="ga-pepsi-clip"><circle cx="100" cy="100" r="92" /></clipPath></defs>
          <g clipPath="url(#ga-pepsi-clip)">
            <rect x="0" y="0" width="200" height="200" fill={fg} />
            <path d="M0 0 H200 V82 Q140 118 78 92 Q30 72 0 92 Z" fill={accent} />
            <path d="M0 92 Q30 72 78 92 Q140 118 200 82 V104 Q140 140 78 114 Q30 94 0 114 Z" fill="#FFFFFF" />
          </g>
          <circle cx="100" cy="100" r="92" fill="none" stroke={fg} strokeWidth="4" />
        </svg>
      );
    case 'circle-star':
      return (
        <svg viewBox="0 0 200 200" width="min(300px,62vw)" role="img" aria-label="Brand mark">
          <circle cx="100" cy="100" r="92" fill="none" stroke={fg} strokeWidth="7" />
          <circle cx="100" cy="100" r="72" fill="none" stroke={fg} strokeWidth="3" />
          <path d="M100 42 L112 78 L150 79 L120 102 L131 139 L100 117 L69 139 L80 102 L50 79 L88 78 Z" fill={fg} />
          <path d="M62 158 Q100 140 138 158" fill="none" stroke={fg} strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 200 210" width="min(270px,56vw)" role="img" aria-label="Brand mark">
          <path d="M100 58 C88 38 58 30 40 52 C18 79 34 140 58 172 C72 190 88 186 100 180 C112 186 128 190 142 172 C158 150 168 118 162 92 C150 84 142 68 146 50 C132 34 110 40 100 58 Z" fill={fg} />
          <path d="M102 46 C104 24 122 10 144 10 C144 34 126 50 102 46 Z" fill={fg} />
        </svg>
      );
    case 'stripes':
      return (
        <div>
          <svg viewBox="0 0 180 90" width="min(300px,60vw)" role="img" aria-label="Brand mark">
            <path d="M20 84 L52 30 L74 30 L42 84 Z" fill={accent} />
            <path d="M66 84 L104 20 L126 20 L88 84 Z" fill={accent} />
            <path d="M112 84 L156 10 L178 10 L134 84 Z" fill={accent} />
          </svg>
          <div className="ga-wordmark" style={{ color: fg, fontSize: big, letterSpacing: '.04em' }}>{display}</div>
        </div>
      );
    case 'arches':
      return (
        <div className="ga-wordmark" style={{ color: fg, fontSize: 'clamp(7rem,20vw,12rem)', lineHeight: 0.95 }}>{display}</div>
      );
    case 'script':
      return <div className="ga-wordmark script" style={{ color: fg, fontSize: big }}>{display}</div>;
    case 'oval':
      return (
        <div className="ga-wordmark" style={{
          color: fg, fontSize: big, letterSpacing: '.06em',
          border: `7px solid ${fg}`, borderRadius: '50%', padding: '.12em .55em',
        }}>{display}</div>
      );
    case 'smile':
      return (
        <div>
          <div className="ga-wordmark" style={{ color: fg, fontSize: big, fontFamily: 'var(--font-body)', fontWeight: 800 }}>{display}</div>
          <svg viewBox="0 0 300 60" width="min(380px,74vw)" role="img" aria-label="Brand mark">
            <path d="M18 8 Q150 62 262 14" fill="none" stroke={accent} strokeWidth="9" strokeLinecap="round" />
            <path d="M238 2 L272 12 L252 38 Z" fill={accent} />
          </svg>
        </div>
      );
    default:
      return (
        <div className="ga-wordmark" style={{
          color: fg, fontSize: big,
          ...(motif === 'block' && display === 'LEGO'
            ? { textShadow: '3px 3px 0 #FFD500, -2px -2px 0 #000' }
            : {}),
        }}>
          {display === 'FedEx' ? (
            <span>Fed<span style={{ color: accent }}>Ex</span></span>
          ) : display}
        </div>
      );
  }
}

export default function LogoShowdown({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<'setup' | 'play' | 'confirm'>('setup');
  const [types, setTypes] = useState<Record<LogoRoundType, boolean>>({ logo: true, tagline: true, commercial: true });
  const [count, setCount] = useState(7);
  const [deck, setDeck] = useState<Clue[]>([]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [feedback, setFeedback] = useState('');

  const clue = deck[idx];
  const anyType = types.logo || types.tagline || types.commercial;
  const winnerName = scoreA === scoreB ? null : scoreA > scoreB ? playerA.name : playerB.name;

  const start = () => {
    const pools: Clue[][] = [];
    if (types.logo) pools.push(shuffle(LOGO_CLUES).map((data) => ({ kind: 'logo' as const, data })));
    if (types.tagline) pools.push(shuffle(TAGLINE_CLUES).map((data) => ({ kind: 'tagline' as const, data })));
    if (types.commercial) pools.push(shuffle(COMMERCIAL_CLUES).map((data) => ({ kind: 'commercial' as const, data })));
    // Round-robin across selected types so the mix stays balanced; no repeats.
    const mixed: Clue[] = [];
    let round = 0;
    while (mixed.length < count && pools.some((p) => round < p.length)) {
      for (const pool of pools) {
        if (round < pool.length && mixed.length < count) mixed.push(pool[round]);
      }
      round++;
    }
    setDeck(mixed);
    setIdx(0); setScoreA(0); setScoreB(0);
    setRevealed(false); setShowHint(false); setFeedback('');
    setPhase('play');
  };

  const mark = (who: 'A' | 'B' | 'none') => {
    if (!clue) return;
    if (who === 'A') { setScoreA((s) => s + 1); playBell(); setFeedback(`${playerA.name} takes the point.`); }
    else if (who === 'B') { setScoreB((s) => s + 1); playBell(); setFeedback(`${playerB.name} takes the point.`); }
    else { playBuzzer(); setFeedback('Nobody got it — no point.'); }
    if (idx + 1 >= deck.length) setPhase('confirm');
    else { setIdx(idx + 1); setRevealed(false); setShowHint(false); }
  };

  const answer = useMemo(() => {
    if (!clue) return null;
    if (clue.kind === 'logo') return { main: clue.data.brand, sub: '' };
    if (clue.kind === 'tagline') return { main: `“${clue.data.beginning.replace('___', clue.data.completion)}”`, sub: clue.data.brand };
    return { main: clue.data.brand, sub: clue.data.campaign };
  }, [clue]);

  return (
    <div className="ga-screen ga-logo-bg">
      <header className="game-head">
        <div className="eyebrow">North Pole Department Store</div>
        <h2>Logo Showdown</h2>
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
            <div className="eyebrow" style={{ color: 'var(--oxblood)' }}>Host Setup</div>
            <h3>Step up to the display window</h3>
            <p>First to shout the brand wins the point. Choose which departments are open tonight, then start the show.</p>
            <div className="ga-setup-group">
              <div className="ga-setup-label">Round types</div>
              <div className="ga-chips">
                {(Object.keys(TYPE_LABELS) as LogoRoundType[]).map((t) => (
                  <button key={t} type="button" className={`ga-chip ga-chip-ox${types[t] ? ' on' : ''}`}
                    onClick={() => setTypes((s) => ({ ...s, [t]: !s[t] }))}>
                    {TYPE_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
            <div className="ga-setup-group">
              <div className="ga-setup-label">Number of questions</div>
              <div className="ga-chips">
                {[5, 7, 10].map((n) => (
                  <button key={n} type="button" className={`ga-chip ga-chip-ox${count === n ? ' on' : ''}`}
                    onClick={() => setCount(n)}>{n}</button>
                ))}
              </div>
            </div>
            <div className="host-row" style={{ marginTop: '1.4rem' }}>
              <button type="button" className="btn btn-oxblood btn-big" disabled={!anyType} onClick={start}>
                Open the Store
              </button>
            </div>
            {!anyType && <p style={{ marginTop: '.7rem', fontWeight: 700 }}>Pick at least one round type.</p>}
          </section>
        )}

        {phase === 'play' && clue && (
          <>
            <div className="round-label">Clue {idx + 1} of {deck.length} · {TYPE_LABELS[clue.kind]}</div>
            <div className="ga-progress" aria-hidden="true">
              {deck.map((_, i) => (
                <span key={i} className={`ga-dot${i < idx ? ' done' : i === idx ? ' now' : ''}`} />
              ))}
            </div>

            <section className="ga-window ga-rise" key={idx}>
              <div className="ga-window-inner">
                <div className="ga-window-sign">North Pole Department Store · Est. at the Pole</div>
                {clue.kind === 'logo' && (
                  <div className="ga-clue-card" style={{ background: clue.data.bg, color: clue.data.fg }}>
                    <div className="ga-clue-kind">Name that brand</div>
                    <Motif clue={clue.data} />
                    {showHint && !revealed && <div className="ga-hint">Hint: {clue.data.hint}</div>}
                  </div>
                )}
                {clue.kind === 'tagline' && (
                  <div className="ga-clue-card" style={{ background: 'var(--cream)', color: 'var(--ink)' }}>
                    <div className="ga-clue-kind" style={{ color: 'var(--oxblood)' }}>Finish the tagline</div>
                    <div className="ga-tagline">{clue.data.beginning}</div>
                  </div>
                )}
                {clue.kind === 'commercial' && (
                  <div className="ga-clue-card" style={{ background: 'var(--navy)', color: 'var(--snow)' }}>
                    <div className="ga-clue-kind" style={{ color: 'var(--gold)' }}>Commercial break — whose ad is this?</div>
                    <div className="ga-commercial">{clue.data.description}</div>
                  </div>
                )}
                {revealed && answer && (
                  <div className="ga-clue-card ga-flip" style={{ background: 'var(--snow)', color: 'var(--ink)', minHeight: 0, marginTop: '1rem', padding: '1.2rem' }}>
                    <div className="ga-clue-kind" style={{ color: 'var(--oxblood)' }}>The answer</div>
                    <div className="ga-answer">{answer.main}</div>
                    {answer.sub && <div className="ga-answer-sub">{answer.sub}</div>}
                  </div>
                )}
              </div>
            </section>

            {feedback && <div className="ga-feedback" aria-live="polite">{feedback}</div>}

            <div className="host-row">
              {!revealed ? (
                <>
                  {clue.kind === 'logo' && (
                    <button type="button" className="btn btn-ghost" onClick={() => setShowHint((h) => !h)}>
                      {showHint ? 'Hide Hint' : 'Give a Hint'}
                    </button>
                  )}
                  <button type="button" className="btn btn-gold btn-big" onClick={() => setRevealed(true)}>
                    Reveal Answer
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className="btn btn-pine btn-big" onClick={() => mark('A')}>{playerA.name} got it</button>
                  <button type="button" className="btn btn-pine btn-big" onClick={() => mark('B')}>{playerB.name} got it</button>
                  <button type="button" className="btn btn-oxblood" onClick={() => mark('none')}>Nobody</button>
                </>
              )}
            </div>
          </>
        )}

        {phase === 'confirm' && (
          <section className="panel ga-confirm ga-rise">
            <div className="eyebrow" style={{ color: 'var(--oxblood)' }}>Final Score</div>
            <h3>{winnerName ? `${winnerName} wins the window!` : 'A dead heat at the department store!'}</h3>
            <div className="ga-final-score">
              <div className="ga-final-side">
                <Avatar player={playerA} size={72} />
                <div className="ga-final-name">{playerA.name}</div>
                <div className="ga-final-pts">{scoreA}</div>
              </div>
              <div className="ga-final-dash">—</div>
              <div className="ga-final-side">
                <Avatar player={playerB} size={72} />
                <div className="ga-final-name">{playerB.name}</div>
                <div className="ga-final-pts">{scoreB}</div>
              </div>
            </div>
            <div className="host-row">
              <button type="button" className="btn btn-ghost" style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}
                onClick={() => setPhase(deck.length ? 'play' : 'setup')}>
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
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setPhase('confirm')}>
              Finish Game
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
