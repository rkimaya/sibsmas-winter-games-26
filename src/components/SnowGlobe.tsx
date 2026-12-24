import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, FastForward, Play } from 'lucide-react';
import type { GameId, Player } from '../types';
import { gameById } from '../config/games';
import { playChime, playFanfare } from '../lib/sound';
import { FullBody } from './village/Villager';
import '../styles/matchup.css';

/**
 * SnowGlobe — the signature reveal. A calm, frosted globe shakes harder and
 * harder, snow swirls, the two contenders materialise inside facing off,
 * the snow settles and clears, and "VS." pops with a fanfare.
 *
 * Timeline (~3.2s): calm → shake (chime) → swirl + fighters appear →
 * settle → revealed (fanfare). Skippable; reducedMotion jumps to revealed.
 */

type Phase = 'calm' | 'shake' | 'swirl' | 'settle' | 'revealed';

interface Flake {
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  opacity: number;
}

/** Deterministic pseudo-random flakes so renders never reshuffle them. */
function makeFlakes(count: number): Flake[] {
  let seed = 20261224;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    left: rand() * 100,
    top: rand() * 100,
    size: 2.5 + rand() * 5.5,
    delay: -rand() * 4,
    duration: 1.6 + rand() * 2.4,
    drift: -46 + rand() * 92,
    opacity: 0.45 + rand() * 0.55,
  }));
}

function GlobeScene() {
  return (
    <svg className="sg-scene" viewBox="0 0 600 640" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="sg-sky" cx="50%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#C9768A" />
          <stop offset="55%" stopColor="#5A478F" />
          <stop offset="100%" stopColor="#2B2358" />
        </radialGradient>
        <linearGradient id="sg-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D9485A" />
          <stop offset="45%" stopColor="#B02A45" />
          <stop offset="100%" stopColor="#7A1B38" />
        </linearGradient>
        <linearGradient id="sg-plaque" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#FFC94A" />
        </linearGradient>
        <clipPath id="sg-dome">
          <circle cx="300" cy="280" r="238" />
        </clipPath>
      </defs>

      {/* ---- inside the dome ---- */}
      <g clipPath="url(#sg-dome)">
        <circle cx="300" cy="280" r="238" fill="url(#sg-sky)" />
        {/* stars + moon */}
        <g fill="#FFFFFF">
          <circle cx="150" cy="120" r="2.4" opacity="0.9" />
          <circle cx="230" cy="84" r="1.8" opacity="0.7" />
          <circle cx="392" cy="96" r="2.2" opacity="0.85" />
          <circle cx="462" cy="150" r="1.7" opacity="0.7" />
          <circle cx="120" cy="210" r="1.8" opacity="0.6" />
          <circle cx="486" cy="232" r="2" opacity="0.65" />
          <circle cx="330" cy="66" r="1.6" opacity="0.8" />
        </g>
        <circle cx="448" cy="118" r="24" fill="#FFF0C9" />
        <circle cx="438" cy="110" r="21" fill="#7A5A98" opacity="0.55" />

        {/* distant pines */}
        <g fill="#1F755F">
          <path d="M96 400 L126 300 L156 400 Z" />
          <path d="M444 400 L474 296 L504 400 Z" />
          <path d="M150 412 L172 336 L194 412 Z" opacity="0.8" />
          <path d="M406 412 L428 336 L450 412 Z" opacity="0.8" />
        </g>

        {/* village houses */}
        <g>
          <rect x="128" y="392" width="76" height="58" rx="4" fill="#F6B53C" />
          <path d="M118 396 L166 356 L214 396 Z" fill="#B02A45" />
          <path d="M118 396 L166 356 L214 396 L204 396 L166 366 L128 396 Z" fill="#FFFFFF" />
          <rect x="142" y="408" width="16" height="16" rx="2" fill="#FFE08A" />
          <rect x="174" y="408" width="16" height="16" rx="2" fill="#FFE08A" />
          <rect x="158" y="424" width="16" height="26" rx="2" fill="#3B2416" />

          <rect x="398" y="398" width="70" height="52" rx="4" fill="#8F5BD0" />
          <path d="M389 402 L433 364 L477 402 Z" fill="#1F755F" />
          <path d="M389 402 L433 364 L477 402 L468 402 L433 374 L398 402 Z" fill="#FFFFFF" />
          <rect x="412" y="412" width="15" height="15" rx="2" fill="#FFE08A" />
          <rect x="440" y="412" width="15" height="15" rx="2" fill="#FFE08A" />
          <rect x="425" y="428" width="15" height="22" rx="2" fill="#3B2416" />
        </g>

        {/* the great tree, centre back */}
        <g>
          <rect x="291" y="428" width="18" height="30" fill="#8F5BD0" />
          <path d="M300 196 L356 320 L244 320 Z" fill="#1F755F" />
          <path d="M300 258 L372 398 L228 398 Z" fill="#2F9A80" />
          <path d="M300 330 L386 462 L214 462 Z" fill="#1F755F" />
          <g fill="#FFFFFF" opacity="0.85">
            <path d="M300 196 L322 244 L278 244 Z" />
          </g>
          <g>
            <circle cx="300" cy="300" r="6" fill="#FFC94A" />
            <circle cx="272" cy="356" r="6" fill="#FF7B6B" />
            <circle cx="330" cy="356" r="6" fill="#FFE08A" />
            <circle cx="300" cy="398" r="6.5" fill="#B02A45" />
            <circle cx="256" cy="428" r="6" fill="#FFE08A" />
            <circle cx="346" cy="428" r="6" fill="#FFC94A" />
            <circle cx="300" cy="448" r="6" fill="#FF7B6B" />
          </g>
          <path
            d="M300 168 l6.2 13.4 14.7 1.8 -10.8 10.1 2.8 14.5 -12.9 -7.2 -12.9 7.2 2.8 -14.5 -10.8 -10.1 14.7 -1.8 Z"
            fill="#FFE08A"
            stroke="#FFC94A"
            strokeWidth="1.5"
          />
        </g>

        {/* snowy ground */}
        <ellipse cx="300" cy="540" rx="268" ry="96" fill="#FFFFFF" />
        <ellipse cx="176" cy="492" rx="130" ry="42" fill="#FFF0C9" opacity="0.55" />
        <ellipse cx="438" cy="496" rx="120" ry="40" fill="#FFF0C9" opacity="0.45" />
      </g>

      {/* ---- ornate base ---- */}
      <g>
        <path d="M168 492 L432 492 L470 596 Q472 612 454 612 L146 612 Q128 612 130 596 Z" fill="url(#sg-base)" />
        <rect x="152" y="478" width="296" height="24" rx="11" fill="#1F755F" />
        <rect x="152" y="478" width="296" height="8" rx="4" fill="#FFC94A" />
        {/* garland swag with berries */}
        <path d="M176 528 Q300 576 424 528" stroke="#2F9A80" strokeWidth="9" strokeLinecap="round" fill="none" />
        <g fill="#FFC94A">
          <circle cx="206" cy="540" r="5" />
          <circle cx="252" cy="553" r="5" />
          <circle cx="300" cy="557" r="5.5" />
          <circle cx="348" cy="553" r="5" />
          <circle cx="394" cy="540" r="5" />
        </g>
        <g fill="#FFF0C9">
          <circle cx="229" cy="548" r="3.4" />
          <circle cx="276" cy="556" r="3.4" />
          <circle cx="324" cy="556" r="3.4" />
          <circle cx="371" cy="548" r="3.4" />
        </g>
        {/* gold plaque */}
        <rect x="226" y="566" width="148" height="34" rx="9" fill="url(#sg-plaque)" />
        <rect x="226" y="566" width="148" height="34" rx="9" fill="none" stroke="#C98A1E" strokeWidth="2" />
        <text
          x="300"
          y="589"
          textAnchor="middle"
          fontFamily="Fraunces, Georgia, serif"
          fontWeight="900"
          fontSize="19"
          letterSpacing="3"
          fill="#4A2E12"
        >
          SIBSMAS
        </text>
        {/* feet */}
        <rect x="168" y="608" width="44" height="14" rx="6" fill="#4A2E12" />
        <rect x="388" y="608" width="44" height="14" rx="6" fill="#4A2E12" />
      </g>

      {/* glass rim */}
      <circle cx="300" cy="280" r="238" fill="none" stroke="#CFE9F7" strokeWidth="3" opacity="0.55" />
    </svg>
  );
}

export default function SnowGlobe({
  playerA,
  playerB,
  gameId,
  onPlay,
  onBack,
  reducedMotion = false,
}: {
  playerA: Player;
  playerB: Player;
  gameId: GameId;
  onPlay: () => void;
  onBack: () => void;
  reducedMotion?: boolean;
}) {
  const game = gameById(gameId);
  const [phase, setPhase] = useState<Phase>(reducedMotion ? 'revealed' : 'calm');
  const timers = useRef<number[]>([]);
  const fanfarePlayed = useRef(false);
  const flakes = useMemo(() => makeFlakes(80), []);

  const reveal = (withFanfare: boolean) => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setPhase('revealed');
    if (withFanfare && !fanfarePlayed.current) {
      fanfarePlayed.current = true;
      playFanfare();
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      setPhase('revealed');
      return;
    }
    fanfarePlayed.current = false;
    const at = (ms: number, fn: () => void) => {
      timers.current.push(window.setTimeout(fn, ms));
    };
    at(380, () => {
      setPhase('shake');
      playChime();
    });
    at(1450, () => setPhase('swirl'));
    at(2350, () => setPhase('settle'));
    at(2950, () => reveal(true));
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
    // Run the sequence once on mount (and if reducedMotion flips on).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  const revealed = phase === 'revealed';
  const fightersIn = phase === 'swirl' || phase === 'settle' || revealed;

  return (
    <section className={`screen sg-screen sg-phase-${phase}`}>
      <button type="button" className="btn btn-ghost btn-small sg-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden /> Back
      </button>

      <header className="sg-head" aria-live="polite">
        {revealed ? (
          <div key="revealed" className="sg-head-revealed">
            <p className="eyebrow">The Challenge Is On</p>
            <h1 className="sg-versus">
              {playerA.name} <span className="sg-versus-vs">VS.</span> {playerB.name}
            </h1>
            <p className="sg-upnext">
              Up next: <strong>{game.title}</strong>
              <span className="sg-upnext-building"> · {game.building}</span>
            </p>
          </div>
        ) : (
          <div key="waiting" className="sg-head-waiting">
            <p className="eyebrow">{game.building}</p>
            <h1 className="sg-stirring">The snow is stirring…</h1>
            <p className="sg-upnext">Two contenders are about to appear.</p>
          </div>
        )}
      </header>

      <div className="sg-globe-wrap">
        <div className="sg-globe">
          <GlobeScene />

          {/* everything that lives inside the glass */}
          <div className="sg-glass">
            <div className={`sg-fighter sg-fighter--a${fightersIn ? ' sg-fighter--in' : ''}`}>
              <FullBody player={playerA} wave />
              <span className="sg-nameplate" style={{ ['--pc' as string]: playerA.color } as React.CSSProperties}>
                {playerA.name}
              </span>
            </div>
            <div className={`sg-fighter sg-fighter--b${fightersIn ? ' sg-fighter--in' : ''}`}>
              <FullBody player={playerB} />
              <span className="sg-nameplate" style={{ ['--pc' as string]: playerB.color } as React.CSSProperties}>
                {playerB.name}
              </span>
            </div>

            <div className="sg-snow" aria-hidden>
              {flakes.map((f, i) => (
                <span
                  key={i}
                  className="sg-flake"
                  style={
                    {
                      left: `${f.left}%`,
                      top: `${f.top}%`,
                      width: f.size,
                      height: f.size,
                      opacity: f.opacity,
                      animationDelay: `${f.delay}s`,
                      ['--dur' as string]: `${f.duration}s`,
                      ['--drift' as string]: `${f.drift}px`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>

            <div className="sg-frost" aria-hidden />
            {revealed && (
              <div className="sg-vs" aria-hidden>
                VS.
              </div>
            )}
            <div className="sg-shine" aria-hidden />
          </div>
        </div>
        <div className="sg-shadow" aria-hidden />
      </div>

      <footer className="sg-actions">
        {revealed && (
          <button type="button" className="btn btn-gold btn-big sg-play" onClick={onPlay} autoFocus>
            <Play size={24} aria-hidden /> LET&rsquo;S PLAY
          </button>
        )}
      </footer>

      {!revealed && (
        <button type="button" className="btn btn-ghost btn-small sg-skip" onClick={() => reveal(true)}>
          <FastForward size={16} aria-hidden /> Skip Animation
        </button>
      )}
    </section>
  );
}
