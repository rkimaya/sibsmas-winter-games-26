import { useMemo, type CSSProperties } from 'react';
import { Trophy } from 'lucide-react';
import type { GameId } from '../types';
import { GAMES } from '../config/games';
import { PLAYERS } from '../config/players';
import Avatar from './Avatar';
import '../styles/village.css';

/* ------------------------------------------------------------------ */
/*  SIBSMAS WINTER GAMES — the Winter Wonderland village home screen  */
/*  Six hand-drawn SVG buildings around a great tree. The buildings   */
/*  themselves are the navigation.                                    */
/* ------------------------------------------------------------------ */

/** Deterministic pseudo-random so stars / snow / pines are stable. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------- shared SVG bits ------------------------- */

const INK = '#2A2118';
const CREAM = '#E9DFC9';
const SNOW = '#F7F5EF';
const GOLD = '#C6A15B';
const PINE = '#244735';
const OX = '#722D39';
const ICE = '#B9CED4';
const BROWN = '#5B3A29';

function starPoints(cx: number, cy: number, r: number, inner = 0.45): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const Star = ({ cx, cy, r, fill = GOLD, className }: { cx: number; cy: number; r: number; fill?: string; className?: string }) => (
  <polygon points={starPoints(cx, cy, r)} fill={fill} className={className} stroke="rgba(42,33,24,.25)" strokeWidth={1} strokeLinejoin="round" />
);

/** A warm glowing window with mullions and a snowy sill. */
function Win({
  x, y, w = 26, h = 36, arch = false, delay = 0, frame = BROWN,
}: { x: number; y: number; w?: number; h?: number; arch?: boolean; delay?: number; frame?: string }) {
  const d = arch
    ? `M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z`
    : undefined;
  return (
    <g>
      {arch ? (
        <path d={d} className="vil-win" style={{ animationDelay: `${delay}s` }} stroke={frame} strokeWidth={3.5} />
      ) : (
        <rect x={x} y={y} width={w} height={h} rx={4} className="vil-win" style={{ animationDelay: `${delay}s` }} stroke={frame} strokeWidth={3.5} />
      )}
      <line x1={x + w / 2} y1={y + 2} x2={x + w / 2} y2={y + h - 2} stroke={frame} strokeWidth={2.4} opacity={0.75} />
      <line x1={x + 2} y1={y + h / 2} x2={x + w - 2} y2={y + h / 2} stroke={frame} strokeWidth={2.4} opacity={0.75} />
      <rect x={x - 3} y={y + h} width={w + 6} height={5} rx={2.5} fill={SNOW} />
    </g>
  );
}

function Wreath({ cx, cy, r = 13 }: { cx: number; cy: number; r?: number }) {
  const berries = [0, 60, 120, 180, 240, 300].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={PINE} strokeWidth={r * 0.55} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#35604A" strokeWidth={r * 0.22} strokeDasharray="3 5" />
      {berries.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={2.4} fill="#B23A48" />
      ))}
      <path d={`M ${cx} ${cy + r + 2} l -8 7 l 8 -1 l 8 1 Z`} fill={OX} stroke="rgba(42,33,24,.3)" strokeWidth={0.8} />
      <circle cx={cx} cy={cy + r + 2} r={3} fill={GOLD} />
    </g>
  );
}

const BULB_COLORS = ['#FFD98A', '#E88CA0', '#9FD3C7', '#F2B880', '#B9CED4'];

/** A swag of garland (or string lights) between two points. */
function Swag({
  x1, y1, x2, y2, sag = 16, lights = false, delay = 0,
}: { x1: number; y1: number; x2: number; y2: number; sag?: number; lights?: boolean; delay?: number }) {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + sag;
  const dots = Array.from({ length: 7 }, (_, i) => {
    const t = (i + 0.5) / 7;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    return { x, y };
  });
  return (
    <g>
      <path d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} fill="none" stroke={lights ? 'rgba(42,33,24,.55)' : PINE} strokeWidth={lights ? 1.6 : 4.5} strokeLinecap="round" />
      {dots.map((p, i) =>
        lights ? (
          <circle key={i} cx={p.x} cy={p.y + 3.5} r={3.4} fill={BULB_COLORS[i % BULB_COLORS.length]} className="vil-bulb" style={{ animationDelay: `${delay + i * 0.22}s` }} />
        ) : (
          <circle key={i} cx={p.x} cy={p.y} r={2.3} fill={i % 2 ? '#B23A48' : GOLD} />
        ),
      )}
    </g>
  );
}

/** Bulbs marching around a marquee rectangle. */
function MarqueeBulbs({ x, y, w, h, gap = 17 }: { x: number; y: number; w: number; h: number; gap?: number }) {
  const pts: { x: number; y: number }[] = [];
  for (let bx = x; bx <= x + w + 1; bx += gap) pts.push({ x: Math.min(bx, x + w), y });
  for (let by = y + gap; by < y + h; by += gap) pts.push({ x: x + w, y: by });
  for (let bx = x + w; bx >= x - 1; bx -= gap) pts.push({ x: Math.max(bx, x), y: y + h });
  for (let by = y + h - gap; by > y; by -= gap) pts.push({ x, y: by });
  return (
    <g>
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3.6} fill="#FFE3A3" className="vil-bulb" style={{ animationDelay: `${(i % 2) * 0.55}s` }} />
      ))}
    </g>
  );
}

/** Snow lying along a roofline (a thick white stroke following `d`). */
const SnowLine = ({ d, w = 9 }: { d: string; w?: number }) => (
  <path d={d} fill="none" stroke={SNOW} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

function Chimney({ x, y, w = 20, h = 34, fill = '#7A4A3A' }: { x: number; y: number; w?: number; h?: number; fill?: string }) {
  return (
    <g>
      <circle cx={x + w / 2} cy={y - 8} r={6} fill={SNOW} opacity={0.75} className="vil-smoke" />
      <circle cx={x + w / 2 + 3} cy={y - 18} r={8} fill={SNOW} opacity={0.55} className="vil-smoke" style={{ animationDelay: '1.4s' }} />
      <circle cx={x + w / 2 + 7} cy={y - 30} r={10} fill={SNOW} opacity={0.35} className="vil-smoke" style={{ animationDelay: '2.8s' }} />
      <rect x={x} y={y} width={w} height={h} fill={fill} stroke="rgba(42,33,24,.35)" strokeWidth={1.5} />
      <rect x={x - 3} y={y - 5} width={w + 6} height={8} rx={3} fill={SNOW} />
    </g>
  );
}

/** A little wrapped gift box. */
function Gift({ x, y, s = 26, box = OX, ribbon = GOLD, tilt = 0 }: { x: number; y: number; s?: number; box?: string; ribbon?: string; tilt?: number }) {
  return (
    <g transform={`rotate(${tilt} ${x + s / 2} ${y + s / 2})`}>
      <rect x={x} y={y} width={s} height={s * 0.82} rx={3} fill={box} stroke="rgba(42,33,24,.3)" strokeWidth={1.2} />
      <rect x={x - 2} y={y - 5} width={s + 4} height={8} rx={3} fill={box} stroke="rgba(42,33,24,.3)" strokeWidth={1.2} />
      <rect x={x + s / 2 - 3} y={y - 5} width={6} height={s * 0.82 + 5} fill={ribbon} />
      <path d={`M ${x + s / 2} ${y - 5} q -11 -11 -13 -3 q -1 7 13 3 q 14 4 13 -3 q -2 -8 -13 3`} fill="none" stroke={ribbon} strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
}

function MusicNote({ x, y, s = 1, fill = GOLD, tilt = -8 }: { x: number; y: number; s?: number; fill?: string; tilt?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`} fill={fill}>
      <ellipse cx={0} cy={16} rx={7} ry={5.4} transform="rotate(-18 0 16)" />
      <rect x={5.4} y={-16} width={3.2} height={32} rx={1.6} />
      <path d="M 5.4 -16 q 13 2 12 14 q -5 -8 -12 -8 Z" />
    </g>
  );
}

/* --------------------------- 1. Department Store --------------------------- */

function DeptStore() {
  return (
    <svg viewBox="0 0 240 312" className="vil-svg" aria-hidden="true" focusable="false">
      {/* mansard roof */}
      <path d="M 38 92 L 58 40 L 182 40 L 202 92 Z" fill="#31465C" stroke="rgba(42,33,24,.4)" strokeWidth={2} />
      <SnowLine d="M 56 40 L 184 40" w={10} />
      <SnowLine d="M 38 92 L 58 42" w={6} />
      <SnowLine d="M 202 92 L 182 42" w={6} />
      {/* dormers */}
      {[72, 108, 144].map((x, i) => (
        <g key={x}>
          <path d={`M ${x - 4} 84 L ${x + 9} 58 L ${x + 22} 84 Z`} fill={OX} />
          <SnowLine d={`M ${x - 4} 84 L ${x + 9} 58 L ${x + 22} 84`} w={4.5} />
          <Win x={x} y={66} w={18} h={22} arch delay={i * 0.7} frame={CREAM} />
        </g>
      ))}
      <Star cx={120} cy={30} r={11} className="vil-star-glow" />
      {/* facade */}
      <rect x={42} y={92} width={156} height={196} fill={OX} stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      <rect x={42} y={92} width={156} height={14} fill={CREAM} />
      <rect x={42} y={170} width={156} height={7} fill="rgba(233,223,201,.55)" />
      {/* clock */}
      <circle cx={120} cy={126} r={17} fill={CREAM} stroke={GOLD} strokeWidth={4} />
      <line x1={120} y1={126} x2={120} y2={115} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <line x1={120} y1={126} x2={129} y2={130} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={120} cy={126} r={2.6} fill={OX} />
      {/* upper arched windows */}
      <Win x={56} y={114} w={28} h={44} arch delay={0.2} frame={CREAM} />
      <Win x={156} y={114} w={28} h={44} arch delay={1.1} frame={CREAM} />
      <Win x={56} y={184} w={28} h={38} arch delay={1.6} frame={CREAM} />
      <Win x={106} y={184} w={28} h={38} arch delay={0.5} frame={CREAM} />
      <Win x={156} y={184} w={28} h={38} arch delay={2.1} frame={CREAM} />
      {/* columns */}
      {[48, 96, 140, 188].map((x) => (
        <rect key={x} x={x} y={232} width={7} height={56} fill={CREAM} opacity={0.9} />
      ))}
      {/* display windows with a tree + gifts inside */}
      <g>
        <rect x={56} y={238} width={40} height={50} rx={5} className="vil-win" stroke={GOLD} strokeWidth={3.5} />
        <path d="M 76 246 L 88 268 L 82 268 L 92 284 L 60 284 L 70 268 L 64 268 Z" fill={PINE} />
        <circle cx={72} cy={262} r={2.6} fill="#B23A48" /><circle cx={81} cy={274} r={2.6} fill={GOLD} /><circle cx={70} cy={278} r={2.6} fill={ICE} />
        <Star cx={76} cy={245} r={4.5} />
      </g>
      <g>
        <rect x={144} y={238} width={40} height={50} rx={5} className="vil-win" style={{ animationDelay: '1.3s' }} stroke={GOLD} strokeWidth={3.5} />
        <Gift x={152} y={262} s={22} box={PINE} ribbon={GOLD} />
        <Gift x={166} y={248} s={16} box={OX} ribbon={CREAM} tilt={6} />
      </g>
      {/* striped awning */}
      <g>
        <path d="M 50 238 L 190 238 L 198 222 L 42 222 Z" fill={CREAM} stroke="rgba(42,33,24,.35)" strokeWidth={1.6} />
        {[58, 82, 106, 130, 154, 178].map((x) => (
          <path key={x} d={`M ${x} 238 L ${x + 12} 238 L ${x + 10} 222 L ${x - 2} 222 Z`} fill={OX} opacity={0.92} />
        ))}
        <SnowLine d="M 44 222 L 196 222" w={6} />
      </g>
      {/* double door */}
      <rect x={104} y={240} width={32} height={48} rx={14} fill="#4A1E27" stroke={GOLD} strokeWidth={3} />
      <line x1={120} y1={242} x2={120} y2={288} stroke={GOLD} strokeWidth={2.4} />
      <circle cx={114} cy={266} r={2.6} fill={GOLD} /><circle cx={126} cy={266} r={2.6} fill={GOLD} />
      <Wreath cx={120} cy={254} r={8} />
      {/* lanterns */}
      {[98, 142].map((x) => (
        <g key={x}>
          <circle cx={x} cy={246} r={9} fill="#FFD98A" opacity={0.35} className="vil-lamp-glow" />
          <rect x={x - 4} y={240} width={8} height={12} rx={3} fill="#FFE3A3" stroke={INK} strokeWidth={1.6} />
        </g>
      ))}
      <Swag x1={48} y1={110} x2={192} y2={110} sag={13} lights />
      {/* snowy steps */}
      <path d="M 92 288 L 148 288 L 158 300 L 82 300 Z" fill={SNOW} />
      <ellipse cx={120} cy={303} rx={86} ry={8} fill={SNOW} opacity={0.9} />
    </svg>
  );
}

/* --------------------------- 2. Spelling Bee lodge --------------------------- */

function SpellingLodge() {
  return (
    <svg viewBox="0 0 240 312" className="vil-svg" aria-hidden="true" focusable="false">
      <Chimney x={168} y={52} h={44} />
      {/* steep gable roof */}
      <path d="M 26 128 L 120 44 L 214 128 L 196 128 L 120 62 L 44 128 Z" fill="#4A3220" stroke="rgba(42,33,24,.4)" strokeWidth={2} />
      <SnowLine d="M 28 126 L 120 46 L 212 126" w={11} />
      {/* bell cupola */}
      <g>
        <rect x={106} y={26} width={28} height={26} fill="#8A5A2B" stroke="rgba(42,33,24,.4)" strokeWidth={1.6} />
        <path d="M 100 28 L 120 8 L 140 28 Z" fill={PINE} />
        <SnowLine d="M 102 27 L 120 10 L 138 27" w={5} />
        <path d="M 113 44 q 0 -12 7 -12 q 7 0 7 12 l 3 4 l -20 0 Z" fill={GOLD} stroke="rgba(42,33,24,.35)" strokeWidth={1.2} />
      </g>
      {/* log walls */}
      <rect x={46} y={122} width={148} height={164} fill="#8A5A2B" stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      {[142, 162, 182, 202, 222, 242, 262].map((y) => (
        <line key={y} x1={46} y1={y} x2={194} y2={y} stroke="rgba(42,33,24,.28)" strokeWidth={3} />
      ))}
      {[46, 194].map((x) => (
        <g key={x} fill="#6E4520">
          {[132, 172, 212, 252].map((y) => (
            <circle key={y} cx={x} cy={y} r={7} stroke="rgba(42,33,24,.4)" strokeWidth={1.4} />
          ))}
        </g>
      ))}
      {/* gable round window with an A */}
      <circle cx={120} cy={104} r={19} className="vil-win" stroke={CREAM} strokeWidth={4} />
      <text x={120} y={113} textAnchor="middle" fontSize={26} fontWeight={900} fill={OX} style={{ fontFamily: "'Fraunces',Georgia,serif" }}>A</text>
      <Win x={60} y={150} w={30} h={40} delay={0.4} frame={CREAM} />
      <Win x={150} y={150} w={30} h={40} delay={1.4} frame={CREAM} />
      {/* chalkboard */}
      <g transform="rotate(-2 76 232)">
        <rect x={52} y={208} width={50} height={46} rx={4} fill="#22392E" stroke={BROWN} strokeWidth={5} />
        <text x={77} y={230} textAnchor="middle" fontSize={17} fill={CREAM} style={{ fontFamily: "'Fraunces',Georgia,serif" }}>a b c</text>
        <line x1={60} y1={240} x2={94} y2={240} stroke={ICE} strokeWidth={2} strokeDasharray="4 4" strokeLinecap="round" />
        <rect x={62} y={252} width={26} height={4} rx={2} fill={BROWN} />
      </g>
      {/* bee */}
      <g className="vil-bee">
        <ellipse cx={112} cy={206} rx={10} ry={8} fill="#E9B949" stroke="rgba(42,33,24,.4)" strokeWidth={1.4} />
        <path d="M 108 199 q 3 7 0 14 M 115 199 q 3 7 0 14" stroke={INK} strokeWidth={3} fill="none" />
        <ellipse cx={108} cy={196} rx={7} ry={4.4} fill={ICE} opacity={0.85} transform="rotate(-24 108 196)" />
        <ellipse cx={118} cy={196} rx={7} ry={4.4} fill={ICE} opacity={0.7} transform="rotate(24 118 196)" />
      </g>
      {/* porch + door */}
      <path d="M 118 214 L 196 214 L 186 198 L 128 198 Z" fill={PINE} />
      <SnowLine d="M 128 198 L 186 198" w={6} />
      {[126, 188].map((x) => (
        <rect key={x} x={x} y={214} width={6} height={66} fill={BROWN} />
      ))}
      <rect x={140} y={220} width={36} height={66} rx={16} fill={PINE} stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      <Wreath cx={158} cy={240} r={10} />
      <circle cx={168} cy={258} r={2.8} fill={GOLD} />
      <Swag x1={52} y1={140} x2={188} y2={140} sag={12} />
      {/* letter blocks */}
      {[
        { x: 34, y: 268, c: CREAM, t: 'S', tc: OX, r: -7 },
        { x: 64, y: 272, c: OX, t: 'I', tc: CREAM, r: 5 },
        { x: 92, y: 266, c: PINE, t: 'B', tc: CREAM, r: -3 },
      ].map((b) => (
        <g key={b.t} transform={`rotate(${b.r} ${b.x + 14} ${b.y + 14})`}>
          <rect x={b.x} y={b.y} width={28} height={28} rx={5} fill={b.c} stroke="rgba(42,33,24,.45)" strokeWidth={2} />
          <rect x={b.x + 4} y={b.y + 4} width={20} height={20} rx={3} fill="none" stroke={b.tc} strokeWidth={1.6} opacity={0.7} />
          <text x={b.x + 14} y={b.y + 21} textAnchor="middle" fontSize={17} fontWeight={900} fill={b.tc} style={{ fontFamily: "'Fraunces',Georgia,serif" }}>{b.t}</text>
          <rect x={b.x - 1} y={b.y - 4} width={30} height={6} rx={3} fill={SNOW} />
        </g>
      ))}
      <ellipse cx={120} cy={298} rx={92} ry={9} fill={SNOW} opacity={0.92} />
      <path d="M 140 300 q 18 -6 34 0" stroke={ICE} strokeWidth={4} fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* --------------------------- 3. Price Emporium --------------------------- */

function PriceEmporium() {
  return (
    <svg viewBox="0 0 240 312" className="vil-svg" aria-hidden="true" focusable="false">
      <Chimney x={52} y={66} h={38} fill="#8A5A2B" />
      {/* whimsical lopsided roof */}
      <path d="M 30 118 Q 96 44 150 66 Q 196 84 212 116 L 196 124 Q 120 84 46 126 Z" fill="#A8523A" stroke="rgba(42,33,24,.4)" strokeWidth={2} />
      <SnowLine d="M 34 116 Q 98 48 150 68 Q 194 86 208 114" w={10} />
      {/* walls */}
      <rect x={48} y={118} width={146} height={168} rx={8} fill="#EFE3CB" stroke="rgba(42,33,24,.4)" strokeWidth={2} />
      <rect x={48} y={118} width={146} height={16} rx={8} fill="#A8523A" />
      {/* round windows */}
      {[78, 164].map((cx, i) => (
        <g key={cx}>
          <circle cx={cx} cy={158} r={17} className="vil-win" style={{ animationDelay: `${i * 1.2}s` }} stroke="#A8523A" strokeWidth={4.5} />
          <line x1={cx - 15} y1={158} x2={cx + 15} y2={158} stroke="#A8523A" strokeWidth={2.6} />
          <line x1={cx} y1={143} x2={cx} y2={173} stroke="#A8523A" strokeWidth={2.6} />
          <path d={`M ${cx - 17} 148 A 17 17 0 0 1 ${cx + 17} 148`} fill="none" stroke={SNOW} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      <Wreath cx={121} cy={156} r={12} />
      {/* bay display window full of gifts */}
      <g>
        <path d="M 58 214 L 116 214 L 110 282 L 64 282 Z" className="vil-win" stroke="#A8523A" strokeWidth={4} />
        <line x1={87} y1={214} x2={87} y2={282} stroke="#A8523A" strokeWidth={3} />
        <Gift x={64} y={252} s={20} box={PINE} ribbon={GOLD} />
        <Gift x={90} y={246} s={17} box={OX} ribbon={CREAM} tilt={5} />
        <Gift x={76} y={226} s={15} box={GOLD} ribbon={OX} tilt={-5} />
        <path d="M 52 214 L 122 214 L 114 196 L 60 196 Z" fill={PINE} />
        {[66, 84, 102].map((x) => (
          <path key={x} d={`M ${x} 214 L ${x + 9} 214 L ${x + 7} 196 L ${x - 2} 196 Z`} fill={CREAM} />
        ))}
        <SnowLine d="M 60 196 L 114 196" w={6} />
      </g>
      {/* round-top door + candy-cane poles */}
      <rect x={136} y={216} width={40} height={70} rx={19} fill="#A8523A" stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      <circle cx={156} cy={238} r={11} className="vil-win" style={{ animationDelay: '0.8s' }} stroke={CREAM} strokeWidth={3.5} />
      <circle cx={168} cy={262} r={3} fill={GOLD} />
      {[128, 182].map((x) => (
        <g key={x}>
          <rect x={x} y={214} width={8} height={72} rx={4} fill={SNOW} stroke="rgba(42,33,24,.3)" strokeWidth={1.2} />
          {[222, 238, 254, 270].map((y) => (
            <path key={y} d={`M ${x} ${y + 6} L ${x + 8} ${y} L ${x + 8} ${y + 6} L ${x} ${y + 12} Z`} fill="#B23A48" />
          ))}
          <circle cx={x + 4} cy={210} r={6} fill={GOLD} />
        </g>
      ))}
      {/* the oversized price tag, swinging from the eave */}
      <g className="vil-tag">
        <path d="M 196 104 Q 214 118 210 138" fill="none" stroke={BROWN} strokeWidth={2.4} strokeDasharray="4 3" />
        <g transform="rotate(14 196 168)">
          <path d="M 168 132 L 196 120 L 228 152 L 196 196 L 164 164 Z" fill={CREAM} stroke={GOLD} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={182} cy={140} r={6} fill="#202C3B" stroke={GOLD} strokeWidth={3} />
          <text x={198} y={178} textAnchor="middle" fontSize={34} fontWeight={900} fill={OX} style={{ fontFamily: "'Fraunces',Georgia,serif" }}>$?</text>
        </g>
      </g>
      <Swag x1={54} y1={188} x2={188} y2={188} sag={12} lights delay={0.4} />
      {/* gifts spilling out front */}
      <Gift x={22} y={268} s={28} box={OX} ribbon={GOLD} tilt={-4} />
      <Gift x={188} y={272} s={24} box={PINE} ribbon={CREAM} tilt={5} />
      <ellipse cx={121} cy={298} rx={94} ry={9} fill={SNOW} opacity={0.92} />
    </svg>
  );
}

/* --------------------------- 4. Karaoke Club --------------------------- */

function KaraokeClub() {
  return (
    <svg viewBox="0 0 240 312" className="vil-svg" aria-hidden="true" focusable="false">
      {/* spotlight beams */}
      <polygon points="52,86 6,10 44,2" fill="#FFD98A" opacity={0.13} className="vil-beam" />
      <polygon points="188,86 234,10 196,2" fill="#FFD98A" opacity={0.13} className="vil-beam" style={{ animationDelay: '2.2s' }} />
      {/* facade */}
      <rect x={44} y={104} width={152} height={182} fill="#7A4E7E" stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      <rect x={44} y={104} width={152} height={12} fill="#5E3A63" />
      <SnowLine d="M 46 104 L 194 104" w={7} />
      {/* giant microphone on the roof */}
      <g transform="rotate(18 168 66)">
        <rect x={161} y={62} width={14} height={46} rx={7} fill="#3A2A40" stroke="rgba(247,245,239,.35)" strokeWidth={1.6} />
        <rect x={161} y={62} width={14} height={9} fill={GOLD} />
        <circle cx={168} cy={44} r={23} fill="#B9CED4" stroke="rgba(42,33,24,.45)" strokeWidth={2.4} />
        <path d="M 147 36 q 21 9 42 0 M 146 47 q 22 9 44 0 M 150 58 q 18 7 36 0" fill="none" stroke="#5E3A63" strokeWidth={2.4} />
        <path d="M 160 23 q -6 21 0 42 M 176 23 q 6 21 0 42" fill="none" stroke="#5E3A63" strokeWidth={2.4} />
        <path d="M 152 30 A 23 23 0 0 1 186 28" fill="none" stroke={SNOW} strokeWidth={6} strokeLinecap="round" />
      </g>
      <MusicNote x={58} y={52} s={1.15} fill="#E8B7D4" tilt={-12} />
      <MusicNote x={92} y={34} s={0.85} fill={GOLD} tilt={10} />
      {/* marquee */}
      <g>
        <path d="M 30 118 L 210 118 L 200 168 L 40 168 Z" fill="#3A2A40" stroke={GOLD} strokeWidth={3.5} strokeLinejoin="round" />
        <SnowLine d="M 32 117 L 208 117" w={7} />
        <MarqueeBulbs x={42} y={126} w={156} h={34} gap={17.3} />
        <text x={120} y={152} textAnchor="middle" fontSize={27} fontWeight={900} letterSpacing={3} fill="#FFE3A3" style={{ fontFamily: "'Fraunces',Georgia,serif" }}>KARAOKE</text>
      </g>
      {/* windows with singer silhouettes */}
      {[58, 152].map((x, i) => (
        <g key={x}>
          <rect x={x} y={186} width={32} height={52} rx={15} className="vil-win" style={{ animationDelay: `${i * 1.1}s` }} stroke={CREAM} strokeWidth={3.5} />
          <circle cx={x + 16} cy={208} r={8} fill="#3A2A40" opacity={0.85} />
          <path d={`M ${x + 5} 238 q 2 -18 11 -18 q 9 0 11 18 Z`} fill="#3A2A40" opacity={0.85} />
          <rect x={x - 3} y={238} width={38} height={5} rx={2.5} fill={SNOW} />
        </g>
      ))}
      <MusicNote x={112} y={196} s={0.8} fill="#E8B7D4" />
      <MusicNote x={130} y={216} s={0.6} fill={GOLD} tilt={8} />
      {/* double doors */}
      <rect x={100} y={228} width={42} height={58} rx={6} fill="#3A2A40" stroke={GOLD} strokeWidth={3} />
      <line x1={121} y1={230} x2={121} y2={286} stroke={GOLD} strokeWidth={2.4} />
      <circle cx={111} cy={246} r={7} className="vil-win" stroke={CREAM} strokeWidth={2.6} />
      <circle cx={131} cy={246} r={7} className="vil-win" style={{ animationDelay: '0.9s' }} stroke={CREAM} strokeWidth={2.6} />
      <Wreath cx={121} cy={268} r={9} />
      {/* velvet rope + posts */}
      {[76, 166].map((x) => (
        <g key={x}>
          <rect x={x - 2.5} y={262} width={5} height={28} fill={GOLD} />
          <circle cx={x} cy={259} r={5.5} fill={GOLD} />
          <ellipse cx={x} cy={291} rx={9} ry={3.4} fill={GOLD} opacity={0.85} />
        </g>
      ))}
      <path d="M 76 264 Q 98 280 104 268 M 138 268 Q 146 280 166 264" fill="none" stroke={OX} strokeWidth={5} strokeLinecap="round" />
      <Swag x1={50} y1={180} x2={190} y2={180} sag={11} lights delay={0.8} />
      <ellipse cx={120} cy={298} rx={92} ry={9} fill={SNOW} opacity={0.92} />
    </svg>
  );
}

/* --------------------------- 5. Family Feud Hall --------------------------- */

function FeudHall() {
  const slots = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <svg viewBox="0 0 240 312" className="vil-svg" aria-hidden="true" focusable="false">
      {/* retro TV on the roof */}
      <g>
        <line x1={104} y1={44} x2={78} y2={12} stroke={ICE} strokeWidth={3.4} strokeLinecap="round" />
        <line x1={122} y1={44} x2={148} y2={10} stroke={ICE} strokeWidth={3.4} strokeLinecap="round" />
        <circle cx={78} cy={12} r={4.5} fill={GOLD} /><circle cx={148} cy={10} r={4.5} fill={GOLD} />
        <rect x={78} y={42} width={86} height={56} rx={14} fill="#31465C" stroke="rgba(42,33,24,.5)" strokeWidth={2.4} />
        <rect x={88} y={51} width={52} height={38} rx={9} fill="#B9CED4" className="vil-tv" />
        <text x={114} y={80} textAnchor="middle" fontSize={27} fontWeight={900} fill={OX} style={{ fontFamily: "'Fraunces',Georgia,serif" }}>?</text>
        {[58, 68, 78].map((y) => (
          <circle key={y} cx={152} cy={y} r={4} fill={GOLD} />
        ))}
        <SnowLine d="M 84 43 L 158 43" w={7} />
      </g>
      {/* facade */}
      <rect x={36} y={118} width={168} height={168} fill={PINE} stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      <rect x={36} y={118} width={168} height={12} fill="#1B3628" />
      <SnowLine d="M 38 118 L 202 118" w={7} />
      {/* marquee */}
      <g>
        <rect x={26} y={98} width={188} height={46} rx={14} fill={OX} stroke={GOLD} strokeWidth={3.5} />
        <SnowLine d="M 38 99 L 202 99" w={7} />
        <MarqueeBulbs x={38} y={107} w={164} h={28} gap={16.4} />
        <text x={120} y={131} textAnchor="middle" fontSize={22} fontWeight={900} letterSpacing={2} fill="#FFE3A3" style={{ fontFamily: "'Fraunces',Georgia,serif" }}>SURVEY SAYS!</text>
      </g>
      {/* the answer board, glowing through the glass front */}
      <g>
        <rect x={56} y={156} width={128} height={88} rx={8} fill="#16202D" stroke={GOLD} strokeWidth={4} />
        {slots.map((n, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = 64 + col * 60;
          const y = 163 + row * 20;
          const revealed = n === 1 || n === 4 || n === 6;
          return (
            <g key={n}>
              <rect x={x} y={y} width={54} height={16} rx={4} fill={revealed ? '#2F5B44' : '#31465C'} stroke="rgba(198,161,91,.65)" strokeWidth={1.4} />
              <circle cx={x + 10} cy={y + 8} r={6.4} fill={GOLD} />
              <text x={x + 10} y={y + 12} textAnchor="middle" fontSize={9.5} fontWeight={900} fill={INK}>{n}</text>
              {revealed ? (
                <line x1={x + 21} y1={y + 8} x2={x + 48} y2={y + 8} stroke={CREAM} strokeWidth={3.4} strokeLinecap="round" strokeDasharray="7 4" />
              ) : (
                <text x={x + 35} y={y + 12.5} textAnchor="middle" fontSize={11} fontWeight={900} fill={ICE}>?</text>
              )}
            </g>
          );
        })}
      </g>
      {/* contestant podiums */}
      {[66, 150].map((x) => (
        <g key={x}>
          <path d={`M ${x} 286 L ${x + 24} 286 L ${x + 19} 258 L ${x + 5} 258 Z`} fill="#31465C" stroke="rgba(42,33,24,.4)" strokeWidth={1.6} />
          <rect x={x + 2} y={252} width={20} height={8} rx={3} fill={GOLD} />
          <circle cx={x + 12} cy={256} r={3.4} fill="#B23A48" className="vil-bulb" />
        </g>
      ))}
      {/* doors + wreath */}
      <rect x={104} y={250} width={32} height={36} rx={5} fill="#1B3628" stroke={GOLD} strokeWidth={2.6} />
      <line x1={120} y1={252} x2={120} y2={286} stroke={GOLD} strokeWidth={2.2} />
      <Wreath cx={120} cy={262} r={8} />
      <Swag x1={42} y1={150} x2={198} y2={150} sag={10} lights delay={0.3} />
      {/* red carpet in the snow */}
      <path d="M 104 288 L 136 288 L 152 306 L 88 306 Z" fill={OX} opacity={0.92} />
      <ellipse cx={120} cy={300} rx={96} ry={8} fill={SNOW} opacity={0.55} />
    </svg>
  );
}

/* --------------------------- 6. Quiz Club observatory --------------------------- */

function QuizClub() {
  return (
    <svg viewBox="0 0 240 312" className="vil-svg" aria-hidden="true" focusable="false">
      <Chimney x={46} y={96} h={36} />
      {/* main club house */}
      <path d="M 24 152 L 92 92 L 160 152 L 146 152 L 92 106 L 38 152 Z" fill="#2C4258" stroke="rgba(42,33,24,.4)" strokeWidth={2} />
      <SnowLine d="M 26 150 L 92 94 L 158 150" w={10} />
      <rect x={38} y={148} width={108} height={138} fill="#3E5C76" stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      {/* gable window */}
      <circle cx={92} cy={132} r={14} className="vil-win" stroke={CREAM} strokeWidth={3.6} />
      <line x1={92} y1={119} x2={92} y2={145} stroke={CREAM} strokeWidth={2.4} />
      <line x1={79} y1={132} x2={105} y2={132} stroke={CREAM} strokeWidth={2.4} />
      {/* library windows with book spines */}
      {[52, 104].map((x, wi) => (
        <g key={x}>
          <rect x={x} y={166} width={30} height={44} rx={14} className="vil-win" style={{ animationDelay: `${wi * 1.3}s` }} stroke={CREAM} strokeWidth={3.4} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={x + 5 + i * 6} y={196 - (i % 2) * 3} width={4.6} height={13 + (i % 2) * 3} fill={[OX, PINE, GOLD, '#7A4E7E'][(i + wi) % 4]} opacity={0.9} />
          ))}
          <rect x={x - 3} y={210} width={36} height={5} rx={2.5} fill={SNOW} />
        </g>
      ))}
      {/* door */}
      <rect x={76} y={226} width={34} height={60} rx={16} fill="#2C4258" stroke={GOLD} strokeWidth={2.8} />
      <Wreath cx={93} cy={246} r={9} />
      <circle cx={102} cy={264} r={2.8} fill={GOLD} />
      <Swag x1={44} y1={160} x2={140} y2={160} sag={11} />
      {/* observatory tower */}
      <rect x={150} y={168} width={58} height={118} fill="#54687E" stroke="rgba(42,33,24,.45)" strokeWidth={2} />
      {[192, 220, 248].map((y) => (
        <line key={y} x1={150} y1={y} x2={208} y2={y} stroke="rgba(42,33,24,.25)" strokeWidth={3} />
      ))}
      <Win x={166} y={206} w={26} h={38} arch delay={0.6} frame={CREAM} />
      {/* dome with open slit + telescope */}
      <path d="M 144 170 A 35 35 0 0 1 214 170 Z" fill={ICE} stroke="rgba(42,33,24,.4)" strokeWidth={2.2} />
      <path d="M 144 170 A 35 35 0 0 1 214 170" fill="none" stroke={SNOW} strokeWidth={6} strokeLinecap="round" />
      <path d="M 172 138 L 186 138 L 190 170 L 168 170 Z" fill="#16202D" />
      <g transform="rotate(-32 188 128)">
        <rect x={178} y={86} width={17} height={58} rx={7} fill={GOLD} stroke="rgba(42,33,24,.45)" strokeWidth={2} />
        <rect x={175} y={80} width={23} height={13} rx={5} fill="#31465C" stroke="rgba(42,33,24,.45)" strokeWidth={1.8} />
        <rect x={182} y={140} width={9} height={14} rx={4} fill="#31465C" />
      </g>
      <Star cx={222} cy={96} r={7} className="vil-star-glow" />
      <Star cx={206} cy={66} r={5} fill={ICE} className="vil-star-glow" />
      <Star cx={232} cy={140} r={4.6} fill={CREAM} className="vil-star-glow" />
      {/* hanging question-mark sign */}
      <g className="vil-tag">
        <line x1={52} y1={216} x2={52} y2={232} stroke={INK} strokeWidth={2.4} />
        <circle cx={52} cy={248} r={17} fill={CREAM} stroke={GOLD} strokeWidth={4} />
        <text x={52} y={259} textAnchor="middle" fontSize={26} fontWeight={900} fill={OX} style={{ fontFamily: "'Fraunces',Georgia,serif" }}>?</text>
      </g>
      {/* owl on the eave */}
      <g>
        <ellipse cx={146} cy={150} rx={10} ry={12} fill="#8A5A2B" stroke="rgba(42,33,24,.4)" strokeWidth={1.4} />
        <circle cx={142} cy={145} r={4.6} fill={CREAM} /><circle cx={150} cy={145} r={4.6} fill={CREAM} />
        <circle cx={142} cy={145} r={2} fill={INK} /><circle cx={150} cy={145} r={2} fill={INK} />
        <path d="M 143 151 L 149 151 L 146 155 Z" fill={GOLD} />
        <path d="M 138 140 l -3 -6 M 154 140 l 3 -6" stroke="#8A5A2B" strokeWidth={3.4} strokeLinecap="round" />
      </g>
      {/* stack of books by the door */}
      <g transform="rotate(-3 128 282)">
        <rect x={112} y={274} width={34} height={10} rx={3} fill={OX} stroke="rgba(42,33,24,.4)" strokeWidth={1.4} />
        <rect x={116} y={264} width={28} height={10} rx={3} fill={PINE} stroke="rgba(42,33,24,.4)" strokeWidth={1.4} />
        <rect x={120} y={254} width={22} height={10} rx={3} fill={GOLD} stroke="rgba(42,33,24,.4)" strokeWidth={1.4} />
        <rect x={112} y={270} width={34} height={5} rx={2.5} fill={SNOW} />
      </g>
      <ellipse cx={120} cy={298} rx={94} ry={9} fill={SNOW} opacity={0.92} />
    </svg>
  );
}

const BUILDING_ART: Record<GameId, () => JSX.Element> = {
  logo: DeptStore,
  spelling: SpellingLodge,
  price: PriceEmporium,
  sing: KaraokeClub,
  survey: FeudHall,
  trivia: QuizClub,
};

/** Arc placement: outer buildings nearer (bigger, lower), inner ones up the hill. */
const PLACEMENT: Record<GameId, { x: string; bottom: string; w: string; z: number; delay: string }> = {
  logo: { x: '8.2%', bottom: '3.2vh', w: '17vw', z: 14, delay: '0.05s' },
  spelling: { x: '22.4%', bottom: '6.4vh', w: '16.2vw', z: 13, delay: '0.15s' },
  price: { x: '36.2%', bottom: '9.6vh', w: '15.4vw', z: 12, delay: '0.25s' },
  sing: { x: '63.8%', bottom: '9.6vh', w: '15.4vw', z: 12, delay: '0.35s' },
  survey: { x: '77.6%', bottom: '6.4vh', w: '16.2vw', z: 13, delay: '0.45s' },
  trivia: { x: '91.8%', bottom: '3.2vh', w: '17vw', z: 14, delay: '0.55s' },
};

/* --------------------------- the great tree --------------------------- */

function GreatTree() {
  const tiers = [
    { y: 78, w: 62 },
    { y: 138, w: 96 },
    { y: 204, w: 132 },
    { y: 276, w: 168 },
    { y: 354, w: 204 },
  ];
  const ornaments: { x: number; y: number; c: string; r: number }[] = [
    { x: 150, y: 118, c: '#B23A48', r: 6 }, { x: 128, y: 158, c: GOLD, r: 5.4 }, { x: 172, y: 166, c: ICE, r: 5.4 },
    { x: 150, y: 196, c: '#E8B7D4', r: 6 }, { x: 108, y: 226, c: GOLD, r: 6 }, { x: 192, y: 232, c: '#B23A48', r: 6 },
    { x: 150, y: 262, c: ICE, r: 6.4 }, { x: 96, y: 300, c: '#E8B7D4', r: 6.4 }, { x: 204, y: 304, c: GOLD, r: 6.4 },
    { x: 150, y: 332, c: '#B23A48', r: 7 }, { x: 84, y: 378, c: GOLD, r: 7 }, { x: 216, y: 380, c: ICE, r: 7 },
    { x: 122, y: 396, c: '#E8B7D4', r: 6.6 }, { x: 180, y: 398, c: '#B23A48', r: 6.6 }, { x: 150, y: 424, c: GOLD, r: 7 },
  ];
  return (
    <svg viewBox="0 0 300 520" className="vil-tree-svg" aria-hidden="true" focusable="false">
      <ellipse cx={150} cy={498} rx={128} ry={16} fill={SNOW} opacity={0.95} />
      <rect x={136} y={438} width={28} height={52} rx={6} fill={BROWN} stroke="rgba(42,33,24,.4)" strokeWidth={2} />
      {tiers.map((t, i) => {
        const top = t.y - 62;
        const half = t.w / 2;
        const scallop = `M ${150 - half} ${t.y} q ${half / 2} 20 ${half} 4 q ${half / 2} 16 ${half} -4 L 150 ${top} Z`;
        return (
          <g key={t.y}>
            <path d={scallop} fill={i % 2 ? '#2C5540' : PINE} stroke="rgba(22,32,45,.45)" strokeWidth={2} strokeLinejoin="round" />
            <path d={`M ${150 - half + 8} ${t.y - 6} q ${half / 2} 18 ${half - 8} 4`} fill="none" stroke={SNOW} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            <path d={`M ${150 + 8} ${t.y - 2} q ${half / 2} 14 ${half - 16} -8`} fill="none" stroke={SNOW} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
          </g>
        );
      })}
      {/* garland swags of light */}
      <Swag x1={116} y1={128} x2={184} y2={128} sag={20} lights />
      <Swag x1={94} y1={196} x2={206} y2={196} sag={24} lights delay={0.5} />
      <Swag x1={72} y1={270} x2={228} y2={270} sag={28} lights delay={1} />
      <Swag x1={54} y1={348} x2={246} y2={348} sag={30} lights delay={1.5} />
      <Swag x1={44} y1={424} x2={256} y2={424} sag={28} lights delay={2} />
      {ornaments.map((o, i) => (
        <g key={i}>
          <circle cx={o.x} cy={o.y} r={o.r + 4} fill={o.c} opacity={0.28} className="vil-bulb" style={{ animationDelay: `${i * 0.31}s` }} />
          <circle cx={o.x} cy={o.y} r={o.r} fill={o.c} stroke="rgba(42,33,24,.35)" strokeWidth={1.2} />
          <circle cx={o.x - o.r * 0.32} cy={o.y - o.r * 0.32} r={o.r * 0.3} fill={SNOW} opacity={0.85} />
        </g>
      ))}
      {/* star */}
      <circle cx={150} cy={34} r={30} fill="#FFD98A" opacity={0.3} className="vil-lamp-glow" />
      <Star cx={150} cy={34} r={24} fill="#E3C078" className="vil-star-glow" />
      <Star cx={150} cy={34} r={11} fill="#FFE9B8" />
      {/* gifts at the foot */}
      <Gift x={66} y={462} s={34} box={OX} ribbon={GOLD} tilt={-4} />
      <Gift x={104} y={476} s={26} box={PINE} ribbon={CREAM} tilt={3} />
      <Gift x={196} y={464} s={32} box="#7A4E7E" ribbon={GOLD} tilt={4} />
      <Gift x={168} y={480} s={24} box={GOLD} ribbon={OX} tilt={-3} />
    </svg>
  );
}

/* --------------------------- street lamp --------------------------- */

function Lamp({ x, bottom, h, delay }: { x: string; bottom: string; h: string; delay: string }) {
  return (
    <div className="vil-lamp" style={{ left: x, bottom, height: h, animationDelay: delay }} aria-hidden="true">
      <svg viewBox="0 0 60 200" preserveAspectRatio="xMidYMax meet">
        <circle cx={30} cy={34} r={28} fill="#FFD98A" opacity={0.32} className="vil-lamp-glow" />
        <path d="M 14 30 L 30 8 L 46 30 Z" fill={PINE} stroke="rgba(42,33,24,.4)" strokeWidth={2} strokeLinejoin="round" />
        <path d="M 16 27 L 30 10 L 44 27" fill="none" stroke={SNOW} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 19 30 L 41 30 L 37 56 L 23 56 Z" fill="#FFE3A3" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <line x1={30} y1={30} x2={30} y2={56} stroke={INK} strokeWidth={2} opacity={0.6} />
        <circle cx={30} cy={43} r={6} fill="#FFF3D6" className="vil-bulb" />
        <rect x={27} y={56} width={6} height={128} fill="#22303F" />
        <path d="M 18 96 q 12 -10 24 0" fill="none" stroke={PINE} strokeWidth={6} strokeLinecap="round" />
        <circle cx={22} cy={93} r={3} fill="#B23A48" /><circle cx={30} cy={90} r={3} fill={GOLD} /><circle cx={38} cy={93} r={3} fill="#B23A48" />
        <path d="M 16 200 L 44 200 L 38 182 L 22 182 Z" fill="#22303F" />
        <ellipse cx={30} cy={199} rx={20} ry={4} fill={SNOW} opacity={0.9} />
      </svg>
    </div>
  );
}

/* --------------------------- background scene --------------------------- */

const PINES = (() => {
  const rand = mulberry32(20261224);
  return Array.from({ length: 46 }, (_, i) => ({
    x: (i / 45) * 1640 - 20 + (rand() - 0.5) * 26,
    h: 62 + rand() * 92,
    w: 30 + rand() * 26,
    shade: rand(),
  }));
})();

function Background() {
  return (
    <svg className="vil-bg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="vil-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141F2E" />
          <stop offset="45%" stopColor="#202C3B" />
          <stop offset="78%" stopColor="#33506B" />
          <stop offset="100%" stopColor="#4A6B84" />
        </linearGradient>
        <linearGradient id="vil-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EAF1F0" />
          <stop offset="35%" stopColor="#F7F5EF" />
          <stop offset="100%" stopColor="#C7D8DC" />
        </linearGradient>
        <radialGradient id="vil-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD98A" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={1600} height={900} fill="url(#vil-sky)" />
      {/* aurora-ish ribbons, very faint */}
      <path d="M -40 150 Q 400 60 820 130 T 1660 90 L 1660 190 Q 1100 250 700 190 T -40 240 Z" fill="#7FB8A4" opacity={0.1} className="vil-aurora" />
      <path d="M -40 210 Q 460 130 900 190 T 1660 160 L 1660 235 Q 1050 300 640 245 T -40 295 Z" fill="#9FD3C7" opacity={0.07} className="vil-aurora" />
      {/* distant hills */}
      <path d="M 0 520 Q 240 400 520 478 Q 800 552 1080 462 Q 1360 378 1600 492 L 1600 900 L 0 900 Z" fill="#2A4258" />
      <path d="M 0 520 Q 240 400 520 478 Q 800 552 1080 462 Q 1360 378 1600 492" fill="none" stroke="#DCE9EC" strokeWidth={7} opacity={0.75} />
      <path d="M 0 592 Q 320 486 680 556 Q 1040 624 1600 540 L 1600 900 L 0 900 Z" fill="#3D5A6E" />
      <path d="M 0 592 Q 320 486 680 556 Q 1040 624 1600 540" fill="none" stroke="#EAF1F0" strokeWidth={8} opacity={0.85} />
      {/* pine forest silhouette */}
      {PINES.map((p, i) => {
        const base = 622 - Math.abs(p.x - 800) * 0.045;
        return (
          <g key={i} fill={p.shade > 0.5 ? '#1D3A34' : '#244735'} opacity={0.92}>
            <path d={`M ${p.x} ${base - p.h} L ${p.x + p.w / 2} ${base - p.h * 0.42} L ${p.x + p.w * 0.3} ${base - p.h * 0.42} L ${p.x + p.w * 0.62} ${base} L ${p.x - p.w * 0.62} ${base} L ${p.x - p.w * 0.3} ${base - p.h * 0.42} L ${p.x - p.w / 2} ${base - p.h * 0.42} Z`} />
          </g>
        );
      })}
      {/* snowy ground, rising to the tree */}
      <path d="M 0 700 Q 400 606 800 596 Q 1200 606 1600 700 L 1600 900 L 0 900 Z" fill="url(#vil-ground)" />
      <path d="M 0 700 Q 400 606 800 596 Q 1200 606 1600 700" fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.9} />
      {/* warm pool of light around the tree */}
      <ellipse cx={800} cy={720} rx={430} ry={150} fill="url(#vil-glow)" />
      {/* winding paths */}
      <path d="M 800 900 C 760 810 838 760 806 690 C 792 660 796 632 800 606 L 838 606 C 836 660 872 700 856 770 C 846 820 872 862 884 900 Z" fill="#D8E4E2" opacity={0.85} />
      <path d="M 806 716 C 640 690 470 706 300 752 C 200 778 120 776 40 762 L 46 728 C 210 738 330 706 500 682 C 630 664 740 678 812 692 Z" fill="#DCE7E4" opacity={0.6} />
      <path d="M 830 716 C 990 690 1160 706 1330 752 C 1430 778 1510 776 1590 762 L 1584 728 C 1420 738 1300 706 1130 682 C 1000 664 900 678 824 692 Z" fill="#DCE7E4" opacity={0.6} />
      {/* footprints */}
      {[[812, 858], [798, 826], [820, 792], [806, 756], [824, 722], [812, 688]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={7} ry={11} fill="#B9CED4" opacity={0.65} transform={`rotate(${i % 2 ? 14 : -14} ${x} ${y})`} />
      ))}
      {/* foreground drifts */}
      <path d="M 0 900 L 0 838 Q 170 792 330 852 Q 430 888 520 900 Z" fill="#EDF3F1" />
      <path d="M 1600 900 L 1600 838 Q 1430 792 1270 852 Q 1170 888 1080 900 Z" fill="#EDF3F1" />
    </svg>
  );
}

/* --------------------------- the village --------------------------- */

export default function Village(props: {
  onSelect: (id: GameId) => void;
  onHallOfFame: () => void;
  duelCount: number;
}) {
  const { onSelect, onHallOfFame, duelCount } = props;

  const stars = useMemo(() => {
    const rand = mulberry32(1225);
    return Array.from({ length: 110 }, () => ({
      left: rand() * 100,
      top: rand() * 46,
      size: 1 + rand() * 2.4,
      delay: rand() * 4,
      dur: 2.4 + rand() * 3,
    }));
  }, []);

  const flakes = useMemo(() => {
    const rand = mulberry32(2512);
    return Array.from({ length: 84 }, () => ({
      left: rand() * 100,
      size: 2.5 + rand() * 5.5,
      delay: -rand() * 18,
      dur: 9 + rand() * 11,
      drift: (rand() - 0.5) * 90,
      opacity: 0.45 + rand() * 0.55,
    }));
  }, []);

  return (
    <div className="vil-root">
      <Background />

      {/* stars + moon */}
      <div className="vil-stars" aria-hidden="true">
        {stars.map((s, i) => (
          <span
            key={i}
            className="vil-star"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.dur}s`,
            }}
          />
        ))}
      </div>
      <div className="vil-moon" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          <circle cx={60} cy={60} r={56} fill="#FFE9B8" opacity={0.16} className="vil-lamp-glow" />
          <circle cx={60} cy={60} r={38} fill="#F3E5C3" />
          <circle cx={47} cy={50} r={7} fill="#E2CFA6" />
          <circle cx={70} cy={68} r={9} fill="#E2CFA6" />
          <circle cx={76} cy={44} r={5} fill="#E2CFA6" />
          <circle cx={54} cy={76} r={4.6} fill="#E2CFA6" />
          <path d="M 30 38 A 38 38 0 0 1 88 30" fill="none" stroke="#FFF7E0" strokeWidth={5} strokeLinecap="round" />
        </svg>
      </div>

      {/* title */}
      <header className="vil-head">
        <p className="vil-eyebrow">
          <span className="vil-eyebrow-line" />
          The North Pole Presents
          <span className="vil-eyebrow-line" />
        </p>
        <h1 className="vil-title">
          SIBSMAS <span className="vil-title-accent">WINTER</span> GAMES
        </h1>
        <p className="vil-subtitle">A little competition. A lot of Christmas chaos.</p>
        <p className="vil-hint" aria-hidden="true">Pick a building to begin a duel</p>
      </header>

      {/* street lamps between the buildings */}
      <Lamp x="15.3%" bottom="15vh" h="24vh" delay="0.2s" />
      <Lamp x="29.4%" bottom="18vh" h="21vh" delay="0.5s" />
      <Lamp x="70.6%" bottom="18vh" h="21vh" delay="0.8s" />
      <Lamp x="84.7%" bottom="15vh" h="24vh" delay="1.1s" />

      {/* the great tree */}
      <div className="vil-tree" aria-hidden="true">
        <GreatTree />
      </div>

      {/* the six buildings — the navigation */}
      <nav className="vil-buildings" aria-label="Choose a game">
        {GAMES.map((game) => {
          const Art = BUILDING_ART[game.id];
          const place = PLACEMENT[game.id];
          const style = {
            '--vil-x': place.x,
            '--vil-bottom': place.bottom,
            '--vil-w': place.w,
            zIndex: place.z,
            animationDelay: place.delay,
          } as CSSProperties;
          return (
            <button
              key={game.id}
              type="button"
              className="vil-building"
              style={style}
              onClick={() => onSelect(game.id)}
              aria-label={`${game.building} — ${game.title}. ${game.tagline}`}
            >
              <span className="vil-building-art">
                <Art />
              </span>
              <span className="vil-sign" style={{ '--vil-accent': game.accent } as CSSProperties}>
                <span className="vil-sign-name">{game.building}</span>
                <span className="vil-sign-tag">{game.tagline}</span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* Hall of Fame signpost at the foot of the tree */}
      <button type="button" className="vil-hof" onClick={onHallOfFame} aria-label="Sibsmas Hall of Fame">
        <span className="vil-hof-plaque">
          <Trophy className="vil-hof-icon" size={30} strokeWidth={2.2} aria-hidden="true" />
          <span className="vil-hof-text">
            <span className="vil-hof-name">Sibsmas Hall of Fame</span>
            <span className="vil-hof-sub">
              {duelCount > 0
                ? `${duelCount} duel${duelCount === 1 ? '' : 's'} played`
                : 'Champions live here'}
            </span>
          </span>
        </span>
        <span className="vil-hof-post" aria-hidden="true" />
      </button>


      {/* the family, gathered in the village square */}
      <div className="vil-cast" aria-label="Tonight's competitors">
        {PLAYERS.map((player, i) => (
          <figure
            key={player.id}
            className="vil-cast-member"
            style={{ animationDelay: `${i * 0.35}s` }}
          >
            <Avatar player={player} size={62} />
            <figcaption>{player.name}</figcaption>
          </figure>
        ))}
      </div>

      {/* falling snow */}
      <div className="vil-snow" aria-hidden="true">
        {flakes.map((f, i) => (
          <span
            key={i}
            className="vil-flake"
            style={
              {
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                opacity: f.opacity,
                animationDelay: `${f.delay}s`,
                animationDuration: `${f.dur}s`,
                '--vil-drift': `${f.drift}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
