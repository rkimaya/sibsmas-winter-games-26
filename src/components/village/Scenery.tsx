import { useMemo } from 'react';

/* Everything in the village that isn't a shop. All coordinates are scene
   units: the stage is 1600x900 and may spill past its edges, so the sky and
   snow are painted far wider and taller than that to fill any window. */

export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- winding roads ---------- */

/** x, y, width */
type RoadPoint = [number, number, number];

const MAIN_ROAD: RoadPoint[] = [
  [700, 2000, 250], [1000, 1720, 230], [980, 1500, 215], [640, 1310, 200], [620, 1140, 185], [790, 1000, 166], [835, 880, 146], [720, 775, 124], [560, 705, 108],
  [585, 615, 94], [775, 572, 84], [965, 545, 74], [1000, 497, 64], [900, 462, 58], [800, 440, 54],
];
const LANES: RoadPoint[][] = [
  [[690, 765, 70], [520, 812, 72], [370, 872, 80], [215, 900, 92]],
  [[830, 868, 76], [1010, 812, 70], [1200, 862, 78], [1385, 900, 92]],
  [[572, 660, 56], [490, 632, 54], [390, 574, 58]],
  [[975, 540, 52], [1105, 604, 54], [1225, 574, 58]],
  [[830, 450, 40], [700, 484, 40], [606, 458, 44]],
  [[950, 478, 40], [975, 474, 40], [990, 458, 44]],
];

function sample(points: RoadPoint[], steps = 14): RoadPoint[] {
  const out: RoadPoint[] = [];
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t
        + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
        + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)) as RoadPoint);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Offset a point sideways across the road; y is squashed for the high camera. */
function across(line: RoadPoint[], i: number, amount: number): [number, number] {
  const p = line[Math.max(0, i - 1)];
  const q = line[Math.min(line.length - 1, i + 1)];
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [line[i][0] - ((q[1] - p[1]) / len) * amount, line[i][1] + ((q[0] - p[0]) / len) * amount * 0.62];
}

function ribbon(line: RoadPoint[], grow: number): string {
  const l = line.map((p, i) => across(line, i, p[2] / 2 + grow));
  const r = line.map((p, i) => across(line, i, -p[2] / 2 - grow)).reverse();
  return `M${[...l, ...r].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

const ROADS = [...LANES, MAIN_ROAD].map((r) => sample(r));

const STONES = (() => {
  const rand = mulberry32(88);
  const cols = ['#E9BE97', '#D49C7C', '#F0CDA6', '#C98F76'];
  const stones: { x: number; y: number; r: number; c: string }[] = [];
  ROADS.forEach((line) => {
    let gap = 0;
    line.forEach((p, i) => {
      if (i) gap += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]);
      const size = p[2] * 0.105 + 2;
      if (gap < size * 2 || p[1] > 2000) return;
      gap = 0;
      for (let k = -2; k <= 2; k++) {
        if (rand() < 0.22) continue;
        const [x, y] = across(line, i, k * p[2] * 0.185 + (rand() - 0.5) * 5);
        stones.push({ x, y, r: size * (0.72 + rand() * 0.3), c: cols[Math.floor(rand() * 4)] });
      }
    });
  });
  return stones;
})();

function Roads() {
  return (
    <g>
      {ROADS.map((r, i) => <path key={i} d={ribbon(r, 13)} fill="#FFFFFF" />)}
      {ROADS.map((r, i) => <path key={i} d={ribbon(r, 4)} fill="#A9779A" opacity="0.55" />)}
      {ROADS.map((r, i) => <path key={i} d={ribbon(r, 0)} fill="#BE8672" />)}
      {STONES.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={s.r} ry={s.r * 0.6} fill={s.c} />)}
    </g>
  );
}

/* ---------- props ---------- */

export function Pine({ x, y, s = 1, tone = 0 }: { x: number; y: number; s?: number; tone?: number }) {
  const [a, b] = [['#2F7A68', '#25614F'], ['#3B8A6B', '#2C6B52'], ['#566FA8', '#465C92']][tone];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="4" cy="0" rx="42" ry="11" fill="#3A3F78" opacity="0.22" />
      <rect x="-7" y="-20" width="14" height="22" rx="4" fill="#7A4A3A" />
      {[[-16, 44], [-46, 36], [-76, 27]].map(([ty, w], i) => (
        <g key={i} transform={`translate(0 ${ty})`}>
          <path d={`M0 -52 Q${w * 0.5} -22 ${w} -4 Q${w * 0.9} 8 ${w * 0.6} 4 Q0 14 ${-w * 0.6} 4 Q${-w * 0.9} 8 ${-w} -4 Q${-w * 0.5} -22 0 -52 Z`} fill={a} />
          <path d={`M0 -52 Q${w * 0.5} -22 ${w} -4 Q${w * 0.9} 8 ${w * 0.6} 4 Q${w * 0.3} 9 6 9 Q16 -20 0 -52 Z`} fill={b} />
          <path d={`M0 -53 Q${w * 0.34} -32 ${w * 0.56} -20 Q${w * 0.36} -14 ${w * 0.18} -21 Q0 -10 ${-w * 0.2} -20 Q${-w * 0.4} -12 ${-w * 0.56} -20 Q${-w * 0.34} -32 0 -53 Z`} fill="#FFFFFF" />
        </g>
      ))}
    </g>
  );
}

function Lamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="72" ry="25" fill="url(#vil-pool)" />
      <circle cx="0" cy="-92" r="52" fill="url(#vil-glow)" className="vil-glow" />
      <rect x="-4" y="-76" width="8" height="78" rx="4" fill="#3E3560" />
      <rect x="-11" y="-6" width="22" height="10" rx="5" fill="#3E3560" />
      <rect x="-14" y="-108" width="28" height="33" rx="9" fill="#FFE59A" stroke="#3E3560" strokeWidth="5" />
      <path d="M-21 -106 Q0 -132 21 -106 Z" fill="#3E3560" />
      <path d="M-20 -110 Q0 -134 20 -110 Q9 -105 0 -110 Q-9 -104 -20 -110 Z" fill="#FFFFFF" />
      <path d="M-13 -62 Q-3 -54 0 -60 Q3 -54 13 -62 L9 -48 L0 -57 L-9 -48 Z" fill="#E4475B" />
    </g>
  );
}

/** Bulbs strung between two points with a little slack. */
function Lights({ from, to, sag = 34, n = 9 }: { from: [number, number]; to: [number, number]; sag?: number; n?: number }) {
  const cols = ['#FFD257', '#FF7B6B', '#7FE0C8', '#FFF3CF', '#B79BFF'];
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2 + sag * 2;
  return (
    <g>
      <path d={`M${from.join(' ')} Q${mx} ${my} ${to.join(' ')}`} fill="none" stroke="#3E3560" strokeWidth="2.5" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1);
        const u = 1 - t;
        return (
          <circle key={i} cx={u * u * from[0] + 2 * u * t * mx + t * t * to[0]} cy={u * u * from[1] + 2 * u * t * my + t * t * to[1] + 5}
            r="5.5" fill={cols[i % 5]} className="vil-bulb" style={{ animationDelay: `${i * -0.37}s` }} />
        );
      })}
    </g>
  );
}

function Snowman({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="4" cy="0" rx="40" ry="10" fill="#3A3F78" opacity="0.25" />
      <path d="M-24 -48 L-52 -66 M-46 -62 L-52 -74 M24 -48 L50 -60" stroke="#7A4A3A" strokeWidth="5" strokeLinecap="round" />
      <circle cx="0" cy="-24" r="29" fill="#FFFFFF" />
      <path d="M8 -52 A29 29 0 0 1 4 5 A40 40 0 0 0 8 -52" fill="#C9CFF0" />
      <circle cx="0" cy="-66" r="22" fill="#FFFFFF" />
      <path d="M-20 -53 Q0 -40 20 -53 L22 -45 Q0 -32 -22 -45 Z" fill="#E4475B" />
      <rect x="8" y="-46" width="11" height="24" rx="4" fill="#C93A50" />
      <circle cx="-8" cy="-70" r="3" fill="#33284D" /><circle cx="8" cy="-70" r="3" fill="#33284D" />
      <path d="M0 -65 L20 -60 L0 -58 Z" fill="#FF9447" />
      <rect x="-25" y="-90" width="50" height="8" rx="4" fill="#33284D" />
      <rect x="-16" y="-114" width="32" height="27" rx="5" fill="#33284D" />
      <rect x="-16" y="-97" width="32" height="7" fill="#FFD257" />
    </g>
  );
}

export function Gift({ x, y, s = 1, c, ribbon: r }: { x: number; y: number; s?: number; c: string; ribbon: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-18" y="-30" width="36" height="31" rx="5" fill={c} />
      <rect x="-21" y="-36" width="42" height="11" rx="5" fill={c} />
      <rect x="-21" y="-27" width="42" height="3" fill="#1B1638" opacity="0.18" />
      <rect x="-4" y="-36" width="8" height="37" fill={r} />
      <path d="M0 -36 Q-20 -54 -16 -39 Q-12 -34 0 -36 Q20 -54 16 -39 Q12 -34 0 -36 Z" fill={r} />
    </g>
  );
}

function Campfire({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="110" ry="40" fill="url(#vil-pool)" />
      <g fill="#8D84B5">{[-26, -13, 0, 13, 26].map((d) => <ellipse key={d} cx={d} cy={5 - Math.abs(d) * 0.12} rx="9" ry="7" />)}</g>
      <path d="M-20 0 L18 -12 M20 0 L-18 -12" stroke="#7A4A3A" strokeWidth="10" strokeLinecap="round" />
      <g className="vil-flame">
        <path d="M0 -58 Q26 -30 17 -11 Q0 2 -17 -11 Q-24 -26 -10 -36 Q-6 -46 0 -58 Z" fill="#FF8A3D" />
        <path d="M1 -38 Q14 -22 9 -10 Q0 -3 -9 -10 Q-10 -22 1 -38 Z" fill="#FFE27A" />
      </g>
      {/* log seat with a mug of cocoa */}
      <rect x="-86" y="-15" width="46" height="20" rx="10" fill="#9A6148" />
      <ellipse cx="-43" cy="-5" rx="7" ry="10" fill="#E2B58F" />
      <path d="M-80 -16 Q-62 -25 -50 -16 Z" fill="#FFFFFF" />
      <rect x="-73" y="-33" width="15" height="15" rx="4" fill="#E4475B" />
      <ellipse cx="-65.5" cy="-33" rx="7" ry="3" fill="#FFF9EC" />
    </g>
  );
}

function Fence({ x, y, n = 5 }: { x: number; y: number; n?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-4" y="-22" width={n * 20} height="7" rx="3" fill="#A66B4F" />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${i * 20} 0)`}>
          <rect x="0" y="-34" width="11" height="36" rx="4" fill="#C08562" />
          <ellipse cx="5.5" cy="-34" rx="8" ry="5" fill="#FFFFFF" />
        </g>
      ))}
    </g>
  );
}

export function GreatTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const cols = ['#FF6B63', '#FFD257', '#7FE0C8', '#FFF3CF', '#B79BFF'];
  const tiers = [[0, 118], [-58, 98], [-112, 77], [-160, 55], [-200, 35]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="4" rx="190" ry="52" fill="url(#vil-pool)" />
      <ellipse cx="0" cy="4" rx="112" ry="25" fill="#3A3F78" opacity="0.22" />
      <circle cx="0" cy="-130" r="190" fill="url(#vil-glow)" opacity="0.7" />
      <rect x="-15" y="-34" width="30" height="40" rx="7" fill="#7A4A3A" />
      {tiers.map(([ty, w], i) => (
        <g key={i} transform={`translate(0 ${ty - 24})`}>
          <path d={`M0 -84 Q${w * 0.45} -34 ${w} -10 Q${w * 0.96} 8 ${w * 0.72} 4 Q${w * 0.5} 18 ${w * 0.26} 9 Q0 23 ${-w * 0.26} 9 Q${-w * 0.5} 18 ${-w * 0.72} 4 Q${-w * 0.96} 8 ${-w} -10 Q${-w * 0.45} -34 0 -84 Z`} fill="#2F8066" />
          <path d={`M0 -84 Q${w * 0.45} -34 ${w} -10 Q${w * 0.96} 8 ${w * 0.72} 4 Q${w * 0.5} 18 ${w * 0.26} 9 Q${w * 0.52} -26 0 -84 Z`} fill="#226350" />
          <path d={`M${-w} -11 Q${-w * 0.7} -30 ${-w * 0.5} -43 Q${-w * 0.42} -22 ${-w * 0.68} -13 Q${-w * 0.85} -3 ${-w} -11 Z M${w} -11 Q${w * 0.7} -30 ${w * 0.5} -43 Q${w * 0.42} -22 ${w * 0.68} -13 Q${w * 0.85} -3 ${w} -11 Z`} fill="#FFFFFF" />
          <path d={`M${-w * 0.8} -4 Q0 26 ${w * 0.8} -4`} fill="none" stroke="#FFD257" strokeWidth="3" opacity="0.7" />
          {Array.from({ length: 6 - i }, (_, k) => {
            const t = (k + 0.5) / (6 - i) * 2 - 1;
            return <circle key={k} cx={t * w * 0.78} cy={11 - t * t * 13} r={8 - i * 0.6} fill={cols[(k + i * 2) % 5]} className="vil-bulb" style={{ animationDelay: `${(k + i) * -0.5}s` }} />;
          })}
        </g>
      ))}
      <circle cx="0" cy="-306" r="54" fill="url(#vil-glow)" className="vil-glow" />
      <path d="M0 -334 l8.5 18 19.5 2.6 -14.3 13.6 3.6 19.4 -17.3 -9.5 -17.3 9.5 3.6 -19.4 -14.3 -13.6 19.5 -2.6 Z" fill="#FFD257" stroke="#FFF3CF" strokeWidth="3" strokeLinejoin="round" />
      <Gift x={-62} y={12} c="#E4475B" ribbon="#FFE9B8" />
      <Gift x={-28} y={20} s={0.8} c="#7F63C9" ribbon="#FFD257" />
      <Gift x={34} y={20} s={0.9} c="#3FA38B" ribbon="#FFF3CF" />
      <Gift x={70} y={10} c="#FFD257" ribbon="#E4475B" />
    </g>
  );
}

export function SceneDefs() {
  return (
    <defs>
      <linearGradient id="vil-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-250" x2="0" y2="270">
        <stop offset="0" stopColor="#1C2050" /><stop offset="0.45" stopColor="#3B3778" />
        <stop offset="0.78" stopColor="#A5608F" /><stop offset="1" stopColor="#FFB184" />
      </linearGradient>
      <linearGradient id="vil-ground" gradientUnits="userSpaceOnUse" x1="0" y1="260" x2="0" y2="900">
        <stop offset="0" stopColor="#C9CCF2" /><stop offset="0.5" stopColor="#E2E4FB" /><stop offset="1" stopColor="#F4F2FF" />
      </linearGradient>
      <radialGradient id="vil-glow"><stop offset="0" stopColor="#FFE08A" stopOpacity="0.75" /><stop offset="1" stopColor="#FFC86B" stopOpacity="0" /></radialGradient>
      <radialGradient id="vil-pool"><stop offset="0" stopColor="#FFCF7A" stopOpacity="0.7" /><stop offset="1" stopColor="#FFCF9A" stopOpacity="0" /></radialGradient>
      <linearGradient id="vil-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A9E3F2" /><stop offset="1" stopColor="#74B9E0" /></linearGradient>
      <radialGradient id="vil-pane" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#FFF3C4" /><stop offset="1" stopColor="#FFB850" /></radialGradient>
      <linearGradient id="vil-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFE58F" /><stop offset="0.55" stopColor="#F6B93B" /><stop offset="1" stopColor="#D08A24" /></linearGradient>
    </defs>
  );
}

/** Sky, hills, snowfields, pond and roads. */
export function Landscape() {
  const stars = useMemo(() => {
    const rand = mulberry32(1225);
    return Array.from({ length: 110 }, () => ({ x: -500 + rand() * 2600, y: -700 + rand() * 850, r: 1 + rand() * 1.8, d: rand() * 4 }));
  }, []);
  const forest = useMemo(() => {
    const rand = mulberry32(41);
    return Array.from({ length: 46 }, (_, i) => ({ x: -620 + i * 62 + rand() * 30, y: 252 + rand() * 26, s: 0.42 + rand() * 0.34 }));
  }, []);
  return (
    <g aria-hidden="true">
      <rect x="-3000" y="-3000" width="7600" height="3400" fill="url(#vil-sky)" />
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF3CF" className="vil-bulb" style={{ animationDelay: `${-s.d}s` }} />)}
      <circle cx="245" cy="105" r="110" fill="url(#vil-glow)" opacity="0.6" />
      <circle cx="245" cy="105" r="46" fill="#FFF0C9" />
      <g fill="#F3D9A4"><circle cx="230" cy="92" r="9" /><circle cx="260" cy="116" r="12" /><circle cx="233" cy="124" r="5" /></g>
      <path d="M-3000 240 Q-300 150 60 205 Q300 130 560 200 Q800 140 1060 198 Q1330 120 1600 205 Q1900 150 4600 240 V500 H-3000 Z" fill="#7D6BAA" />
      <path d="M-3000 270 Q-200 200 190 240 Q480 188 800 236 Q1120 186 1420 242 Q1800 200 4600 270 V500 H-3000 Z" fill="#A9A3DA" />
      {forest.map((t, i) => <Pine key={i} {...t} tone={2} />)}
      <path d="M-3000 290 Q0 238 400 268 Q800 232 1200 268 Q1600 238 4600 290 V4000 H-3000 Z" fill="url(#vil-ground)" />
      {/* soft terraces so the ground rolls instead of lying flat */}
      <g fill="#FFFFFF" opacity="0.6">
        <path d="M-3000 470 Q80 385 430 440 Q610 480 520 560 Q200 520 -3000 640 Z" />
        <path d="M4600 470 Q1500 380 1190 432 Q1010 470 1090 560 Q1420 520 4600 640 Z" />
        <path d="M-3000 740 Q100 610 440 690 Q560 760 420 830 Q100 800 -3000 900 Z" />
        <path d="M4600 740 Q1480 610 1180 690 Q1080 760 1190 830 Q1500 800 4600 900 Z" />
      </g>
      <Roads />
      <g transform="translate(0 -34)">
        <ellipse cx="985" cy="678" rx="178" ry="68" fill="#FFFFFF" />
        <ellipse cx="985" cy="683" rx="162" ry="57" fill="#8E9AD6" />
        <ellipse cx="985" cy="688" rx="160" ry="53" fill="url(#vil-ice)" />
        <g fill="none" stroke="#FFFFFF" strokeLinecap="round" opacity="0.75">
          <path d="M870 690 Q910 668 950 690 T1035 705" strokeWidth="3" /><path d="M1040 662 Q1100 668 1105 692" strokeWidth="3" />
          <path d="M880 668 L915 656 M895 674 L945 657" strokeWidth="5" />
        </g>
      </g>
    </g>
  );
}

/** Props standing behind the shops. */
export function BackProps() {
  return (
    <g aria-hidden="true">
      {[[90, 350, 0.9], [170, 385, 1.1], [245, 345, 0.8], [1330, 345, 0.85], [1405, 385, 1.1], [1500, 350, 0.95], [-30, 390, 1.1], [1620, 392, 1.15],
        [455, 318, 0.7], [1125, 316, 0.7], [-120, 350, 0.9], [1720, 350, 0.9]].map(([x, y, s], i) => <Pine key={i} x={x} y={y} s={s} tone={i % 2} />)}
    </g>
  );
}

export function MidProps() {
  return (
    <g aria-hidden="true">
      <Pine x={70} y={560} s={1.25} /><Pine x={150} y={515} s={1} tone={1} /><Pine x={-50} y={600} s={1.4} tone={1} />
      <Pine x={1535} y={560} s={1.25} /><Pine x={1455} y={512} s={1} tone={1} /><Pine x={1660} y={600} s={1.4} tone={1} />
      <Lamp x={835} y={528} s={0.6} /><Lamp x={1082} y={584} s={0.62} />
      <Campfire x={745} y={672} />
      <Lamp x={480} y={690} s={0.9} /><Lamp x={660} y={662} s={0.86} />
      <Lights from={[483, 588]} to={[657, 566]} n={7} sag={20} />
      <Snowman x={1195} y={752} s={0.85} />
      <Fence x={1180} y={655} n={3} />
      <Fence x={395} y={672} n={3} />
    </g>
  );
}

export function FrontProps() {
  return (
    <g aria-hidden="true">
      <Pine x={-5} y={905} s={1.8} tone={1} /><Pine x={1612} y={905} s={1.8} tone={1} />
      <Pine x={-150} y={880} s={1.9} /><Pine x={1760} y={880} s={1.9} />
      {/* only seen in tall windows, below the usual frame */}
      {[[120, 1130, 1.9], [310, 1075, 1.5], [1290, 1090, 1.6], [1490, 1150, 2], [-20, 1290, 2.2], [270, 1370, 2.1],
        [1240, 1400, 2], [1580, 1390, 2.3], [90, 1590, 2.4], [470, 1630, 2.2], [1420, 1650, 2.4]].map(([x, y, s], i) => <Pine key={i} x={x} y={y} s={s} tone={i % 2} />)}
      <Snowman x={1010} y={1130} s={1.25} />
      <Lamp x={450} y={1190} s={1.25} /><Lamp x={905} y={1330} s={1.35} />
      <Gift x={1085} y={1138} c="#E4475B" ribbon="#FFE9B8" /><Gift x={1125} y={1146} s={0.8} c="#3FA38B" ribbon="#FFD257" />
    </g>
  );
}
