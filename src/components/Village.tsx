import { useMemo, type CSSProperties } from 'react';
import { Trophy } from 'lucide-react';
import type { GameId } from '../types';
import { GAMES, type GameMeta } from '../config/games';
import { PLAYERS } from '../config/players';
import Avatar from './Avatar';
import '../styles/village.css';

/* Eye-level village street: entrance gates in the foreground, a snowy
   lane receding to the great tree, three shops lining each side. */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PLACEMENT: Record<GameId, { left: string; bottom: string; w: string; z: number; side: 'l' | 'r' }> = {
  logo:     { left: '1.5%',  bottom: '7%',  w: '20.5vw', z: 14, side: 'l' },
  spelling: { left: '16.5%', bottom: '30%', w: '15.5vw', z: 12, side: 'l' },
  price:    { left: '27.5%', bottom: '46%', w: '11.5vw', z: 10, side: 'l' },
  sing:     { left: '60.5%', bottom: '46%', w: '11.5vw', z: 10, side: 'r' },
  survey:   { left: '67.5%', bottom: '30%', w: '15.5vw', z: 12, side: 'r' },
  trivia:   { left: '77.5%', bottom: '7%',  w: '20.5vw', z: 14, side: 'r' },
};

const ROOFS: Record<GameId, string> = {
  logo: '#4A2430', spelling: '#5C3A21', price: '#7A3B2A',
  sing: '#3E2A4A', survey: '#17301F', trivia: '#26384A',
};
const WALLS: Record<GameId, string> = {
  logo: '#8E3B49', spelling: '#A9763F', price: '#E3C9A8',
  sing: '#8A5E96', survey: '#35604A', trivia: '#5B7E9E',
};
const SIGNS: Record<GameId, string> = {
  logo: '★', spelling: 'A', price: '$?', sing: '♪', survey: '?!', trivia: '?',
};

function Shop({ game }: { game: GameMeta }) {
  const wall = WALLS[game.id];
  const roof = ROOFS[game.id];
  const flip = PLACEMENT[game.id].side === 'r';
  return (
    <svg viewBox="0 0 300 330" className="vil-shop-svg" aria-hidden="true" focusable="false"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <defs>
        <linearGradient id={`wall-${game.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={wall} />
          <stop offset="100%" stopColor={wall} stopOpacity="0.72" />
        </linearGradient>
        <radialGradient id={`win-${game.id}`} cx="50%" cy="40%" r="75%">
          <stop offset="0%" stopColor="#FFEFC4" />
          <stop offset="100%" stopColor="#F2B95E" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="318" rx="132" ry="14" fill="#1B2A3A" opacity="0.35" />
      <polygon points="212,118 268,86 268,286 212,318" fill={wall} opacity="0.62" />
      <polygon points="228,150 254,136 254,196 228,210" fill={`url(#win-${game.id})`} stroke="#2A2118" strokeWidth="4" />
      <polygon points="228,232 254,218 254,278 228,292" fill={`url(#win-${game.id})`} stroke="#2A2118" strokeWidth="4" opacity="0.9" />
      <rect x="34" y="118" width="178" height="200" rx="8" fill={`url(#wall-${game.id})`} />
      <rect x="34" y="118" width="178" height="200" rx="8" fill="none" stroke="#2A2118" strokeOpacity="0.25" strokeWidth="3" />
      <polygon points="212,118 268,86 178,30 122,62" fill={roof} opacity="0.8" />
      <polygon points="18,124 123,44 228,124" fill={roof} />
      <polygon points="18,124 123,44 228,124 208,124 123,62 38,124" fill="#F7F5EF" />
      <path d="M18 124 Q60 136 92 126 Q123 140 154 126 Q190 138 228 124 L228 112 Q190 124 154 112 Q123 124 92 112 Q56 122 18 112 Z" fill="#FFFFFF" opacity="0.95" />
      <rect x="176" y="34" width="26" height="44" rx="4" fill="#7A4A3A" />
      <rect x="171" y="28" width="36" height="12" rx="5" fill="#F7F5EF" />
      <circle cx="123" cy="104" r="27" fill="#E9DFC9" stroke="#C6A15B" strokeWidth="5" />
      <text x="123" y="114" textAnchor="middle" fontSize="26" fontWeight="700" fill={game.accent}
        fontFamily="Fraunces, Georgia, serif">{SIGNS[game.id]}</text>
      <g fill={`url(#win-${game.id})`} stroke="#2A2118" strokeWidth="4">
        <rect x="54" y="146" width="42" height="56" rx="18" />
        <rect x="150" y="146" width="42" height="56" rx="18" />
        <rect x="54" y="238" width="42" height="52" rx="8" />
      </g>
      <g stroke="#2A2118" strokeWidth="3" opacity="0.55">
        <path d="M75 146 V202 M54 174 H96 M171 146 V202 M150 174 H192 M75 238 V290 M54 264 H96" />
      </g>
      <rect x="140" y="228" width="56" height="90" rx="24" fill="#3B2416" />
      <rect x="148" y="236" width="40" height="82" rx="18" fill={game.accent} />
      <circle cx="168" cy="262" r="13" fill="none" stroke="#2E6E4A" strokeWidth="7" />
      <circle cx="168" cy="249" r="4" fill="#C0392B" />
      <circle cx="186" cy="278" r="4" fill="#C6A15B" />
      <path d="M44 226 h76 l-8 18 h-60 Z" fill={game.accent} />
      <path d="M44 226 h76 l-3 7 h-70 Z" fill="#F7F5EF" opacity="0.85" />
      <path d="M38 132 Q123 152 208 132" fill="none" stroke="#2A2118" strokeWidth="2" opacity="0.5" />
      {Array.from({ length: 7 }, (_, i) => {
        const x = 52 + i * 24;
        const y = 138 + Math.sin((i / 6) * Math.PI) * 9;
        const cols = ['#F2C14E', '#E88B7D', '#9FD3C7', '#F7F5EF'];
        return <circle key={i} cx={x} cy={y} r="4.5" fill={cols[i % 4]} className="vil-bulb" style={{ animationDelay: `${i * 0.3}s` }} />;
      })}
      <ellipse cx="80" cy="316" rx="70" ry="12" fill="#F7F5EF" />
      <ellipse cx="205" cy="318" rx="60" ry="10" fill="#EDF2F4" />
    </svg>
  );
}

function Lamp({ x, bottom, h, delay }: { x: string; bottom: string; h: string; delay: string }) {
  return (
    <div className="vil-lamp" style={{ left: x, bottom, height: h }} aria-hidden="true">
      <svg viewBox="0 0 60 240" preserveAspectRatio="xMidYMax meet">
        <circle cx="30" cy="34" r="28" fill="#FFE9B8" opacity="0.28" className="vil-lamp-glow" style={{ animationDelay: delay }} />
        <rect x="27" y="52" width="6" height="182" rx="3" fill="#1E2A24" />
        <rect x="16" y="228" width="28" height="10" rx="4" fill="#1E2A24" />
        <path d="M14 52 L30 12 L46 52 Z" fill="#244735" />
        <path d="M14 52 L30 12 L46 52 L38 52 L30 24 L22 52 Z" fill="#F7F5EF" />
        <rect x="19" y="34" width="22" height="26" rx="5" fill="#FFE3A3" stroke="#1E2A24" strokeWidth="3" />
        <circle cx="30" cy="47" r="6" fill="#FFF7E0" />
        <path d="M20 96 q10 8 20 0" stroke="#2E6E4A" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="102" r="4" fill="#C0392B" />
      </svg>
    </div>
  );
}

function GreatTree() {
  return (
    <svg viewBox="0 0 260 380" aria-hidden="true" focusable="false">
      <ellipse cx="130" cy="368" rx="105" ry="14" fill="#1B2A3A" opacity="0.3" />
      <rect x="118" y="318" width="24" height="44" rx="6" fill="#5C3A21" />
      {[
        { y: 300, w: 118 }, { y: 238, w: 98 }, { y: 178, w: 78 }, { y: 122, w: 56 }, { y: 72, w: 36 },
      ].map((t, i) => (
        <g key={i}>
          <path d={`M${130 - t.w} ${t.y} Q130 ${t.y - 86} ${130 + t.w} ${t.y} Q130 ${t.y + 26} ${130 - t.w} ${t.y} Z`}
            fill={i % 2 ? '#2E5A40' : '#244735'} />
          <path d={`M${130 - t.w * 0.72} ${t.y - 34} Q130 ${t.y - 66} ${130 + t.w * 0.72} ${t.y - 34} Q130 ${t.y - 16} ${130 - t.w * 0.72} ${t.y - 34} Z`}
            fill="#F7F5EF" opacity="0.9" />
        </g>
      ))}
      <path d="M130 6 l7 16 17 2 -13 11 4 17 -15 -9 -15 9 4 -17 -13 -11 17 -2 Z" fill="#F2C14E" stroke="#C6A15B" strokeWidth="2" />
      {Array.from({ length: 26 }, (_, i) => {
        const rand = mulberry32(700 + i);
        const y = 90 + rand() * 230;
        const spread = 30 + (y - 80) * 0.34;
        const x = 130 + (rand() - 0.5) * 2 * spread;
        const cols = ['#C0392B', '#F2C14E', '#E9DFC9', '#9FD3C7', '#E88B7D'];
        return <circle key={i} cx={x} cy={y} r={4 + rand() * 3.5} fill={cols[i % 5]} className="vil-bulb" style={{ animationDelay: `${i * 0.22}s` }} />;
      })}
      <rect x="52" y="332" width="34" height="28" rx="4" fill="#722D39" />
      <rect x="66" y="332" width="6" height="28" fill="#C6A15B" />
      <rect x="176" y="336" width="30" height="24" rx="4" fill="#244735" />
      <rect x="188" y="336" width="6" height="24" fill="#E9DFC9" />
    </svg>
  );
}

function Backdrop() {
  return (
    <svg className="vil-backdrop" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141F30" />
          <stop offset="55%" stopColor="#24344C" />
          <stop offset="100%" stopColor="#3E5C76" />
        </linearGradient>
        <linearGradient id="lane" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D8E2E8" />
          <stop offset="100%" stopColor="#F2EDE0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#sky)" />
      <path d="M0 470 Q300 360 620 440 Q900 370 1180 435 Q1420 380 1600 450 L1600 900 L0 900 Z" fill="#2C4258" />
      {Array.from({ length: 34 }, (_, i) => {
        const rand = mulberry32(3100 + i);
        const x = rand() * 1600;
        if (x > 620 && x < 980) return null;
        const y = 430 + rand() * 60;
        const h = 60 + rand() * 90;
        return <path key={i} d={`M${x} ${y - h} L${x + h * 0.24} ${y} L${x - h * 0.24} ${y} Z`} fill="#1D3346" opacity="0.9" />;
      })}
      <path d="M0 520 Q800 440 1600 520 L1600 900 L0 900 Z" fill="#E8EEF1" />
      <path d="M0 600 Q800 510 1600 600 L1600 900 L0 900 Z" fill="#F4F1E8" />
      <polygon points="560,900 1040,900 862,468 738,468" fill="url(#lane)" />
      <polygon points="560,900 1040,900 862,468 738,468" fill="none" stroke="#C9BFA4" strokeWidth="3" opacity="0.6" />
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        const y = 500 + t * t * 380;
        const half = 62 + t * 175;
        return <ellipse key={i} cx="800" cy={y} rx={half} ry={5 + t * 13} fill="none"
          stroke="#B9CED4" strokeWidth={2 + t * 3} opacity="0.55" />;
      })}
      <path d="M560 900 L738 468 L706 468 L470 900 Z" fill="#FFFFFF" opacity="0.75" />
      <path d="M1040 900 L862 468 L894 468 L1130 900 Z" fill="#FFFFFF" opacity="0.75" />
    </svg>
  );
}

function GatePost({ side }: { side: 'l' | 'r' }) {
  return (
    <div className={`vil-gate vil-gate--${side}`} aria-hidden="true">
      <svg viewBox="0 0 150 460" preserveAspectRatio="xMidYMax meet">
        <ellipse cx="75" cy="448" rx="62" ry="12" fill="#1B2A3A" opacity="0.3" />
        <rect x="52" y="70" width="46" height="376" rx="10" fill="#5C3A21" />
        <rect x="52" y="70" width="16" height="376" rx="8" fill="#7A4E2C" />
        <rect x="40" y="52" width="70" height="26" rx="9" fill="#244735" />
        <rect x="40" y="44" width="70" height="14" rx="7" fill="#F7F5EF" />
        <circle cx="75" cy="30" r="17" fill="#F2C14E" stroke="#C6A15B" strokeWidth="4" />
        <path d="M75 19 l3.4 7 7.6 1 -5.5 5.2 1.4 7.5 -6.9 -3.7 -6.9 3.7 1.4 -7.5 -5.5 -5.2 7.6 -1 Z" fill="#FFF3D6" />
        <circle cx="75" cy="140" r="42" fill="#FFE9B8" opacity="0.3" className="vil-lamp-glow" />
        <rect x="54" y="112" width="42" height="56" rx="9" fill="#FFE3A3" stroke="#2A2118" strokeWidth="5" />
        <path d="M48 112 L75 88 L102 112 Z" fill="#722D39" />
        <circle cx="75" cy="140" r="11" fill="#FFF7E0" />
        <path d="M52 210 Q75 232 98 210 Q75 262 52 286 Q75 308 98 286 Q75 338 52 362 Q75 384 98 362"
          fill="none" stroke="#2E6E4A" strokeWidth="11" strokeLinecap="round" />
        {[222, 298, 374].map((y, i) => (
          <circle key={i} cx={i % 2 ? 60 : 90} cy={y} r="7" fill="#C0392B" />
        ))}
        <ellipse cx="75" cy="442" rx="56" ry="13" fill="#F7F5EF" />
      </svg>
    </div>
  );
}

export default function Village(props: {
  onSelect: (id: GameId) => void;
  onHallOfFame: () => void;
  duelCount: number;
}) {
  const { onSelect, onHallOfFame, duelCount } = props;

  const stars = useMemo(() => {
    const rand = mulberry32(1225);
    return Array.from({ length: 90 }, () => ({
      left: rand() * 100, top: rand() * 38, size: 1 + rand() * 2.2,
      delay: rand() * 4, dur: 2.4 + rand() * 3,
    }));
  }, []);

  const flakes = useMemo(() => {
    const rand = mulberry32(2512);
    return Array.from({ length: 70 }, () => ({
      left: rand() * 100, size: 2.5 + rand() * 5, delay: -rand() * 18,
      dur: 9 + rand() * 11, drift: (rand() - 0.5) * 90, opacity: 0.4 + rand() * 0.55,
    }));
  }, []);

  return (
    <div className="vil-root">
      <Backdrop />
      <div className="vil-stars" aria-hidden="true">
        {stars.map((s, i) => (
          <span key={i} className="vil-star" style={{
            left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size,
            animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s`,
          }} />
        ))}
      </div>
      <div className="vil-moon" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <circle cx={60} cy={60} r={56} fill="#FFE9B8" opacity={0.16} className="vil-lamp-glow" />
          <circle cx={60} cy={60} r={36} fill="#F3E5C3" />
          <circle cx={48} cy={50} r={7} fill="#E2CFA6" />
          <circle cx={71} cy={68} r={9} fill="#E2CFA6" />
          <path d="M 30 38 A 38 38 0 0 1 88 30" fill="none" stroke="#FFF7E0" strokeWidth={5} strokeLinecap="round" />
        </svg>
      </div>

      <header className="vil-head">
        <h1 className="vil-title">SIBSMAS <span className="vil-title-accent">WINTER</span> GAMES</h1>
        <p className="vil-hint">Pick a shop to begin a duel</p>
      </header>

      <div className="vil-tree" aria-hidden="true"><GreatTree /></div>

      <Lamp x="31%" bottom="34%" h="17vh" delay="0.2s" />
      <Lamp x="66.5%" bottom="34%" h="17vh" delay="0.7s" />
      <Lamp x="23.5%" bottom="15%" h="23vh" delay="0.5s" />
      <Lamp x="74%" bottom="15%" h="23vh" delay="1s" />

      <nav aria-label="Choose a game">
        {GAMES.map((game) => {
          const place = PLACEMENT[game.id];
          return (
            <button key={game.id} type="button" className="vil-building"
              style={{ left: place.left, bottom: place.bottom, width: place.w, zIndex: place.z } as CSSProperties}
              onClick={() => onSelect(game.id)}
              aria-label={`${game.building} — ${game.title}. ${game.tagline}`}>
              <span className="vil-building-art"><Shop game={game} /></span>
              <span className="vil-sign" style={{ '--vil-accent': game.accent } as CSSProperties}>
                <span className="vil-sign-name">{game.building}</span>
                <span className="vil-sign-tag">{game.tagline}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="vil-cast" aria-label="Tonight's competitors">
        {PLAYERS.map((player, i) => {
          const leftSide = i % 2 === 0;
          const depth = Math.floor(i / 2);
          return (
            <figure key={player.id} className="vil-cast-member" style={{
              left: leftSide ? `${30 - depth * 1.5}%` : `${63 + depth * 1.5}%`,
              bottom: `${3 + depth * 9.5}%`,
              zIndex: 30 - depth,
              animationDelay: `${i * 0.35}s`,
            }}>
              <Avatar player={player} size={74 - depth * 11} />
              <figcaption>{player.name}</figcaption>
            </figure>
          );
        })}
      </div>

      <button type="button" className="vil-hof" onClick={onHallOfFame} aria-label="Sibsmas Hall of Fame">
        <span className="vil-hof-plaque">
          <Trophy className="vil-hof-icon" size={24} strokeWidth={2.2} aria-hidden="true" />
          <span className="vil-hof-text">
            <span className="vil-hof-name">Hall of Fame</span>
            <span className="vil-hof-sub">
              {duelCount > 0 ? `${duelCount} duel${duelCount === 1 ? '' : 's'} played` : 'Champions live here'}
            </span>
          </span>
        </span>
        <span className="vil-hof-post" aria-hidden="true" />
      </button>

      <GatePost side="l" />
      <GatePost side="r" />

      <div className="vil-snow" aria-hidden="true">
        {flakes.map((f, i) => (
          <span key={i} className="vil-flake" style={{
            left: `${f.left}%`, width: f.size, height: f.size, opacity: f.opacity,
            animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s`,
            '--vil-drift': `${f.drift}px`,
          } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
