import type { ReactElement, ReactNode } from 'react';
import type { GameId } from '../../types';
import { SceneDefs } from './Scenery';

/* Six one-of-a-kind buildings. Each is drawn about 300 units wide with its
   origin at the centre of its doorstep; y goes up as negative numbers. */

const SHADE = '#1B1638';
const FRAME = '#4A3355';
const BULBS = ['#FFD257', '#FF7B6B', '#7FE0C8', '#FFF3CF'];

function Ground({ w }: { w: number }) {
  return (
    <>
      <ellipse cx="14" cy="4" rx={w * 0.62} ry="24" fill="#3A3F78" opacity="0.26" />
      <ellipse cx="0" cy="8" rx={w * 0.6} ry="26" fill="url(#vil-pool)" />
    </>
  );
}

function Drift({ w }: { w: number }) {
  return (
    <g fill="#FFFFFF">
      <ellipse cx={-w * 0.41} cy="1" rx={w * 0.17} ry="13" />
      <ellipse cx={w * 0.42} cy="2" rx={w * 0.15} ry="12" />
      <ellipse cx={-w * 0.5} cy="5" rx={w * 0.09} ry="8" />
    </g>
  );
}

function Pane({ x, y, w, h, r = 8 }: { x: number; y: number; w: number; h: number; r?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} fill="url(#vil-pane)" stroke={FRAME} strokeWidth="5" />
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke={FRAME} strokeWidth="3.5" />
      <rect x={x - 5} y={y + h - 1} width={w + 10} height="8" rx="4" fill="#FFFFFF" />
    </g>
  );
}

function Door({ x = 0, w = 54, h = 84, c, wreath = true }: { x?: number; w?: number; h?: number; c: string; wreath?: boolean }) {
  const l = x - w / 2;
  const d = (g: number) => `M${l - g} 0 V${-h + w / 2} Q${l - g} ${-h - g} ${x} ${-h - g} Q${l + w + g} ${-h - g} ${l + w + g} ${-h + w / 2} V0 Z`;
  return (
    <g>
      <path d={d(7)} fill={FRAME} />
      <path d={d(0)} fill={c} />
      <path d={`M${x} ${-h} Q${l + w} ${-h} ${l + w} ${-h + w / 2} V0 H${x} Z`} fill={SHADE} opacity="0.14" />
      {wreath && <><circle cx={x} cy={-h * 0.62} r="12" fill="none" stroke="#2F8066" strokeWidth="8" /><circle cx={x} cy={-h * 0.62 + 12} r="5" fill="#FF6B63" /></>}
      <circle cx={x + w * 0.32} cy={-h * 0.33} r="4" fill="#FFD257" />
      <rect x={l - 13} y="-5" width={w + 26} height="10" rx="5" fill="#CFC9E8" />
    </g>
  );
}

export function Awning({ x, y, w, n, a, b = '#FFF3DF', h = 30 }: { x: number; y: number; w: number; n: number; a: string; b?: string; h?: number }) {
  const s = w / n;
  return (
    <g>
      <rect x={x} y={y + h} width={w} height="13" fill={SHADE} opacity="0.16" />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x + i * s} ${y} h${s} v${h} a${s / 2} ${s / 2.2} 0 0 1 ${-s} 0 Z`} fill={i % 2 ? b : a} />
      ))}
      <rect x={x - 4} y={y - 8} width={w + 8} height="13" rx="6.5" fill="#FFFFFF" />
    </g>
  );
}

/** Lumpy snow along a flat top edge. */
export function SnowTop({ x, y, w, h = 14 }: { x: number; y: number; w: number; h?: number }) {
  const n = Math.max(3, Math.round(w / 38));
  const s = w / n;
  let d = `M${x} ${y} Q${x} ${y - h} ${x + h} ${y - h} H${x + w - h} Q${x + w} ${y - h} ${x + w} ${y}`;
  for (let i = 0; i < n; i++) d += ` q${-s / 2} ${i % 2 ? h * 1.5 : h * 0.7} ${-s} 0`;
  return <path d={`${d} Z`} fill="#FFFFFF" />;
}

export function Bulbs({ pts, r = 5 }: { pts: [number, number][]; r?: number }) {
  return <>{pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={BULBS[i % 4]} className="vil-bulb" style={{ animationDelay: `${i * -0.31}s` }} />)}</>;
}

export const row = (n: number, x0: number, x1: number, y: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), y]);

function Smoke({ x, y }: { x: number; y: number }) {
  return <g className="vil-smoke" fill="#FFFFFF"><circle cx={x} cy={y - 12} r="8" opacity="0.6" /><circle cx={x + 9} cy={y - 30} r="11" opacity="0.42" /><circle cx={x + 3} cy={y - 52} r="14" opacity="0.25" /></g>;
}

/* Logo Showdown: a toy-stuffed department store wrapped like a present. */
function DepartmentStore() {
  return (
    <g>
      <Ground w={310} />
      <rect x="-150" y="-196" width="300" height="196" rx="14" fill="#D9485A" />
      <path d="M118 -196 H136 Q150 -196 150 -182 V0 H118 Z" fill={SHADE} opacity="0.17" />
      <rect x="-158" y="-208" width="316" height="24" rx="9" fill="#FFE9C9" />
      {[-126, -76, 38, 88].map((x) => <Pane key={x} x={x} y={-172} w={36} h={36} r={16} />)}
      <SnowTop x={-162} y={-204} w={324} />
      {/* the store wears a giant bow */}
      <rect x="-19" y="-204" width="38" height="112" fill="#FFD257" />
      <rect x="6" y="-204" width="13" height="112" fill="#E8A93A" />
      <path d="M0 -214 Q-88 -278 -82 -220 Q-76 -188 0 -206 Z M0 -214 Q88 -278 82 -220 Q76 -188 0 -206 Z" fill="#FFD257" />
      <path d="M-6 -214 Q-58 -248 -58 -222 Q-54 -206 -6 -210 Z M6 -214 Q58 -248 58 -222 Q54 -206 6 -210 Z" fill="#E8A93A" />
      <rect x="-17" y="-228" width="34" height="32" rx="12" fill="#FFE58F" />
      {/* display windows */}
      {[-140, 44].map((x) => <rect key={x} x={x} y="-98" width="96" height="78" rx="10" fill="url(#vil-pane)" stroke={FRAME} strokeWidth="6" />)}
      <g>
        <circle cx="-109" cy="-58" r="15" fill="#A9693F" /><circle cx="-121" cy="-71" r="6.5" fill="#A9693F" /><circle cx="-97" cy="-71" r="6.5" fill="#A9693F" />
        <ellipse cx="-109" cy="-34" rx="17" ry="14" fill="#A9693F" /><ellipse cx="-109" cy="-53" rx="7" ry="5.5" fill="#F0CDA6" />
        <circle cx="-114" cy="-61" r="2" fill={SHADE} /><circle cx="-104" cy="-61" r="2" fill={SHADE} /><path d="M-118 -44 h18 l-4 6 h-10 Z" fill="#E4475B" />
        <rect x="-82" y="-49" width="26" height="26" rx="4" fill="#5C8FE0" /><path d="M-82 -36 h26 M-69 -49 v26" stroke="#FFF3CF" strokeWidth="5" />
      </g>
      <g>
        <path d="M70 -83 L92 -50 H84 L96 -30 H44 h12 l-8 0 L56 -50 H49 Z" transform="translate(4 2)" fill="#2F8066" /><Bulbs r={3.4} pts={[[74, -62], [82, -48], [66, -46], [88, -34], [62, -34]]} />
        <rect x="104" y="-44" width="24" height="16" rx="3" fill="#E4475B" /><rect x="118" y="-58" width="11" height="22" rx="3" fill="#5C8FE0" /><circle cx="110" cy="-27" r="5" fill={FRAME} /><circle cx="124" cy="-27" r="5" fill={FRAME} />
      </g>
      <Awning x={-146} y={-124} w={108} n={6} a="#2F8F78" /><Awning x={38} y={-124} w={108} n={6} a="#2F8F78" />
      <Door c="#8B2A44" w={58} h={86} />
      <Bulbs pts={row(11, -140, 140, -184)} />
      <Drift w={310} />
    </g>
  );
}

export function Bee({ x, y, d, flip }: { x: number; y: number; d: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
      <g className="vil-bee" style={{ animationDelay: `${d}s` }}>
        <g fill="#FFFFFF" opacity="0.85"><ellipse cx="-3" cy="-13" rx="7" ry="11" transform="rotate(-18 -3 -13)" /><ellipse cx="7" cy="-12" rx="6" ry="10" transform="rotate(20 7 -12)" /></g>
        <ellipse cx="0" cy="0" rx="17" ry="12" fill="#FFD257" />
        <path d="M-7 -11 Q-10 0 -7 11 M2 -12 Q-1 0 2 12" stroke="#4A3355" strokeWidth="5" />
        <circle cx="11" cy="-2" r="2.4" fill="#33284D" />
        <path d="M5 -11 Q14 -26 24 -14 L17 -7 Z" fill="#E4475B" /><circle cx="25" cy="-13" r="4" fill="#FFF" /><path d="M4 -10 L18 -5" stroke="#FFF" strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function LetterBlock({ x, y, c, l, r = 0 }: { x: number; y: number; c: string; l: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-19" y="-38" width="38" height="38" rx="6" fill={c} /><rect x="-13" y="-32" width="26" height="26" rx="4" fill="#FFF3DF" />
      <text x="0" y="-11" textAnchor="middle" className="vil-art-text" fontSize="25" fill={c}>{l}</text>
    </g>
  );
}

/* Spelling Bee: a honey-dripping beehive cottage. */
function Beehive() {
  const tiers = [[-6, 128, 62], [-60, 136, 62], [-114, 119, 60], [-164, 91, 54], [-207, 57, 44]];
  return (
    <g>
      <Ground w={280} />
      <rect x="66" y="-236" width="28" height="60" rx="6" fill="#B96A4C" /><rect x="60" y="-244" width="40" height="15" rx="7" fill="#FFFFFF" /><Smoke x={80} y={-246} />
      {tiers.map(([y, w, h], i) => (
        <g key={i}>
          <rect x={-w} y={y - h + 10} width={w * 2} height={h} rx={h / 2} fill={i % 2 ? '#F6B53C' : '#FFC857'} />
          <path d={`M${w * 0.55} ${y - h + 10} H${w - h / 2} A${h / 2} ${h / 2} 0 0 1 ${w - h / 2} ${y + 10} H${w * 0.45} Q${w * 0.78} ${y - h / 2} ${w * 0.55} ${y - h + 10} Z`} fill="#B45F2B" opacity="0.28" />
          <path d={`M${-w * 0.82} ${y - h + 22} H${w * 0.3}`} stroke="#FFE59A" strokeWidth="6" strokeLinecap="round" opacity="0.8" />
        </g>
      ))}
      <path d="M-62 -214 Q-66 -262 0 -266 Q66 -262 62 -214 Q48 -194 34 -211 Q20 -186 2 -210 Q-16 -192 -30 -211 Q-46 -194 -62 -214 Z" fill="#FFFFFF" />
      {/* honey dripping over the door */}
      <path d="M-62 -108 Q0 -134 62 -108 V-94 q-8 14 -16 0 v-4 q-8 -8 -14 4 v12 q-9 14 -18 0 v-14 q-9 -9 -17 0 v24 q-9 14 -18 0 v-26 q-8 -8 -16 2 v8 q-9 12 -17 0 Z" fill="#E88A1F" />
      <Door c="#7A4A2E" w={56} h={82} />
      {[-88, 88].map((x) => (
        <g key={x} transform={`translate(${x} -48)`}>
          <path d="M0 -26 L23 -13 V13 L0 26 L-23 13 V-13 Z" fill="url(#vil-pane)" stroke="#7A4A2E" strokeWidth="6" strokeLinejoin="round" /><path d="M0 -24 V24 M-21 0 H21" stroke="#7A4A2E" strokeWidth="3.5" />
        </g>
      ))}
      <g transform="translate(0 -162)"><path d="M0 -24 L21 -12 V12 L0 24 L-21 12 V-12 Z" fill="url(#vil-pane)" stroke="#7A4A2E" strokeWidth="6" strokeLinejoin="round" /></g>
      <Drift w={272} />
      <LetterBlock x={-132} y={8} c="#E4475B" l="A" r={-5} /><LetterBlock x={-94} y={11} c="#3FA38B" l="B" r={3} /><LetterBlock x={-114} y={-29} c="#5C7FDB" l="C" r={-3} />
      <Bee x={-128} y={-190} d={0} /><Bee x={112} y={-236} d={-1.3} flip /><Bee x={-22} y={-296} d={-2.2} />
    </g>
  );
}

/* Guess the Price: Santa's market stall, with Santa stuck in the chimney. */
function PriceEmporium() {
  return (
    <g>
      <Ground w={280} />
      {/* chimney and wriggling boots */}
      <g className="vil-kick">
        <path d="M58 -262 L50 -306 M84 -262 L94 -302" stroke="#D9485A" strokeWidth="21" strokeLinecap="round" />
        <path d="M51 -300 L49 -308 M93 -297 L95 -305" stroke="#FFFFFF" strokeWidth="25" strokeLinecap="round" />
        <path d="M48 -319 q-19 -7 -22 6 M96 -316 q19 -7 22 6" stroke="#33284D" strokeWidth="19" strokeLinecap="round" fill="none" />
      </g>
      <rect x="40" y="-266" width="62" height="92" rx="6" fill="#B96A4C" /><path d="M40 -240 h62 M40 -216 h62 M62 -262 v22 M82 -240 v24" stroke="#93503B" strokeWidth="4" />
      <rect x="32" y="-276" width="78" height="18" rx="9" fill="#FFFFFF" />
      <rect x="-124" y="-150" width="248" height="150" rx="12" fill="#FFE3BC" />
      <path d="M94 -150 H112 Q124 -150 124 -138 V0 H94 Z" fill={SHADE} opacity="0.12" />
      {[-124, 112].map((x) => <g key={x}><rect x={x} y="-140" width="12" height="140" rx="5" fill="#FFFFFF" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x} ${-116 + i * 27} l12 -11 v11 l-12 11 Z`} fill="#E4475B" />)}</g>)}
      {/* swooping roof */}
      <path d="M-158 -134 Q-88 -156 -58 -236 Q0 -262 58 -236 Q88 -156 158 -134 Q150 -112 128 -118 H-128 Q-150 -112 -158 -134 Z" fill="#3FA38B" />
      <path d="M26 -249 Q44 -246 58 -236 Q88 -156 158 -134 Q150 -112 128 -118 H90 Q64 -170 26 -249 Z" fill="#26705F" opacity="0.6" />
      <path d="M-150 -137 Q-88 -160 -62 -232 Q0 -274 62 -232 Q70 -206 48 -214 Q32 -190 14 -214 Q-8 -188 -24 -210 Q-50 -186 -66 -188 Q-76 -166 -96 -158 Q-120 -132 -150 -137 Z" fill="#FFFFFF" />
      {/* giant price tag */}
      <g transform="translate(-6 -160) rotate(-7)">
        <path d="M-60 -25 H34 L62 0 L34 25 H-60 Q-68 25 -68 17 V-17 Q-68 -25 -60 -25 Z" fill="#FFD257" stroke="#FFF3CF" strokeWidth="5" />
        <circle cx="42" cy="0" r="6" fill={FRAME} /><text x="-13" y="14" textAnchor="middle" className="vil-art-text" fontSize="39" fill="#A32C45">$?!</text>
      </g>
      <Awning x={-116} y={-108} w={232} n={10} a="#E4475B" h={24} />
      <rect x="-104" y="-70" width="60" height="42" rx="6" fill="url(#vil-pane)" stroke={FRAME} strokeWidth="5" />
      <rect x="46" y="-70" width="60" height="42" rx="6" fill="url(#vil-pane)" stroke={FRAME} strokeWidth="5" />
      <Door c="#C93A50" w={50} h={72} />
      {/* crates of goods */}
      {[-84, 86].map((x, k) => (
        <g key={x} transform={`translate(${x} 6)`}>
          <g>{[-18, -4, 11, 22].map((d, i) => <circle key={d} cx={d - 2} cy={-29 - (i % 2) * 5} r="9.5" fill={k ? ['#FF8A3D', '#FFB13D'][i % 2] : ['#E4475B', '#7DBE5B'][i % 2]} />)}</g>
          <rect x="-34" y="-28" width="66" height="28" rx="5" fill="#C08562" /><path d="M-34 -14 h66" stroke="#93604A" strokeWidth="4" />
        </g>
      ))}
      <Drift w={290} />
    </g>
  );
}

export function Note({ x, y, c, d }: { x: number; y: number; c: string; d: number }) {
  return (
    <g transform={`translate(${x} ${y})`}><g className="vil-note" style={{ animationDelay: `${d}s` }} fill={c}>
      <ellipse cx="-9" cy="10" rx="9" ry="7" transform="rotate(-18 -9 10)" /><ellipse cx="15" cy="5" rx="9" ry="7" transform="rotate(-18 15 5)" />
      <path d="M-5 10 V-20 L23 -26 V4 H18 V-13 L0 -9 V10 Z" />
    </g></g>
  );
}

/* Sing It: a karaoke club shaped like a microphone. */
function KaraokeClub() {
  return (
    <g>
      <Ground w={290} />
      {/* speaker stacks */}
      {[-112, 112].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="-36" y="-124" width="72" height="124" rx="12" fill="#4B3A86" /><rect x="22" y="-120" width="14" height="118" rx="7" fill={SHADE} opacity="0.25" />
          <circle cx="0" cy="-90" r="19" fill="#2E2458" /><circle cx="0" cy="-90" r="9" fill="#FF7BB5" className="vil-beat" />
          <circle cx="0" cy="-40" r="28" fill="#2E2458" /><circle cx="0" cy="-40" r="16" fill="#7FE0F2" className="vil-beat" /><circle cx="0" cy="-40" r="6" fill="#2E2458" />
          <SnowTop x={-39} y={-121} w={78} h={12} />
        </g>
      ))}
      <path d="M-86 -168 H86 L74 0 H-74 Z" fill="#8F5BD0" /><path d="M46 -168 H86 L74 0 H42 Z" fill={SHADE} opacity="0.2" />
      <path d="M-70 -160 L-62 -8" stroke="#C79BFF" strokeWidth="8" strokeLinecap="round" opacity="0.7" />
      {/* mic head */}
      <circle cx="0" cy="-228" r="80" fill="#A9B0D8" /><path d="M22 -305 A80 80 0 0 1 22 -151 Q74 -228 22 -305 Z" fill="#6D74A8" opacity="0.55" />
      <g fill="none" stroke="#5E6499" strokeWidth="5"><path d="M-60 -280 Q0 -262 60 -280 M-76 -252 Q0 -230 76 -252 M-79 -222 Q0 -196 79 -222 M-68 -188 Q0 -164 68 -188" /><path d="M-44 -294 Q-66 -228 -44 -162 M0 -308 V-150 M44 -294 Q66 -228 44 -162 M-68 -270 Q-82 -228 -68 -186 M-23 -304 Q-36 -228 -23 -154 M23 -304 Q36 -228 23 -154 M68 -270 Q82 -228 68 -186" /></g>
      <path d="M-55 -287 Q-34 -316 0 -316 Q34 -316 55 -287 Q42 -276 30 -290 Q18 -272 4 -289 Q-10 -274 -24 -289 Q-38 -275 -55 -287 Z" fill="#FFFFFF" />
      <rect x="-94" y="-178" width="188" height="27" rx="13" fill="#FFD257" /><rect x="40" y="-178" width="54" height="27" rx="13" fill="#D08A24" opacity="0.45" />
      <Bulbs pts={row(9, -80, 80, -164.5)} r={5} />
      {/* neon star window */}
      <circle cx="0" cy="-119" r="25" fill="#2E2458" stroke="#FF7BB5" strokeWidth="6" className="vil-neon" />
      <path d="M-8 -108 V-130 L9 -134 V-112" fill="none" stroke="#7FE0F2" strokeWidth="5" strokeLinejoin="round" /><circle cx="-12" cy="-108" r="5" fill="#7FE0F2" /><circle cx="5" cy="-112" r="5" fill="#7FE0F2" />
      <Door c="#FF5F9E" w={56} h={78} wreath={false} />
      <path d="M0 -58 l4.5 9 10 1.4 -7.2 7 1.7 10 -9 -4.7 -9 4.7 1.7 -10 -7.2 -7 10 -1.4 Z" fill="#FFF3CF" />
      <Note x={-116} y={-190} c="#FF9CC8" d={0} /><Note x={116} y={-216} c="#8DEAF5" d={-1.4} /><Note x={100} y={-300} c="#FFD257" d={-2.5} />
      <Drift w={302} />
    </g>
  );
}

/* Survey Says: a little theatre, its marquee lit and curtain up. */
function FeudHall() {
  return (
    <g>
      <Ground w={300} />
      <path d="M-140 0 V-168 H-104 V-206 H-62 V-238 H62 V-206 H104 V-168 H140 V0 Z" fill="#2F9A80" strokeLinejoin="round" />
      <path d="M62 -238 V-206 H104 V-168 H140 V0 H112 V-150 H78 V-190 H40 V-238 Z" fill={SHADE} opacity="0.17" />
      <SnowTop x={-146} y={-164} w={46} h={12} /><SnowTop x={100} y={-164} w={46} h={12} /><SnowTop x={-108} y={-202} w={50} h={12} /><SnowTop x={58} y={-202} w={50} h={12} /><SnowTop x={-68} y={-234} w={136} h={16} />
      {/* vertical blade signs */}
      {[-122, 122].map((x) => <g key={x}><rect x={x - 10} y="-150" width="20" height="56" rx="10" fill="#FFD257" /><Bulbs r={4.5} pts={[[x, -139], [x, -122], [x, -105]]} /></g>)}
      {/* marquee */}
      <rect x="-94" y="-216" width="188" height="86" rx="14" fill="#C93A50" /><rect x="-80" y="-203" width="160" height="60" rx="9" fill="#FFF3DF" />
      <g className="vil-art-text" fontSize="50"><text x="-34" y="-156" textAnchor="middle" fill="#E4475B">?</text><text x="0" y="-156" textAnchor="middle" fill="#2F9A80">!</text><text x="34" y="-156" textAnchor="middle" fill="#E4475B">?</text></g>
      <Bulbs r={4.5} pts={[...row(11, -84, 84, -209.5), ...row(11, -84, 84, -136.5), [-87, -186], [-87, -161], [87, -186], [87, -161]]} />
      {/* stage */}
      <path d="M-98 0 V-82 Q-98 -116 -64 -116 H64 Q98 -116 98 -82 V0 Z" fill="#5E2145" /><path d="M-82 0 V-80 Q-82 -104 -58 -104 H58 Q82 -104 82 -80 V0 Z" fill="url(#vil-pane)" />
      {/* answer board and two buzzers */}
      <rect x="-37" y="-88" width="74" height="47" rx="6" fill="#3D5FC4" /><g fill="#FFF3CF">{[-79, -68, -57].map((y) => <g key={y}><rect x="-30" y={y} width="28" height="7" rx="3" /><rect x="3" y={y} width="28" height="7" rx="3" /></g>)}</g>
      {[-26, 26].map((x, i) => <g key={x}><path d={`M${x - 14} -26 h28 l-4 26 h-20 Z`} fill={i ? '#5C8FE0' : '#E4475B'} /><rect x={x - 17} y="-31" width="34" height="8" rx="4" fill="#FFF3DF" /><path d={`M${x - 8} -31 a8 8 0 0 1 16 0 Z`} fill="#FFD257" /></g>)}
      <path d="M-86 0 V-106 H-20 Q-34 -66 -62 -52 Q-56 -26 -62 0 Z M86 0 V-106 H20 Q34 -66 62 -52 Q56 -26 62 0 Z" fill="#E4475B" />
      <path d="M-74 0 Q-68 -44 -74 -104 M-60 -54 Q-48 -72 -46 -104 M74 0 Q68 -44 74 -104 M60 -54 Q48 -72 46 -104" stroke="#A32C45" strokeWidth="5" fill="none" />
      <path d="M-64 -52 l-24 -4 v9 l24 4 Z M64 -52 l24 -4 v9 l-24 4 Z" fill="#FFD257" />
      <rect x="-104" y="-7" width="208" height="14" rx="7" fill="#C08562" />
      <Drift w={308} />
    </g>
  );
}

function Book({ y, h, x, w, c, dark }: { y: number; h: number; x: number; w: number; c: string; dark: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="11" fill={c} />
      <path d={`M${x + w} ${y + 9} H${x + w - 42} Q${x + w - 54} ${y + h / 2} ${x + w - 42} ${y + h - 9} H${x + w} Z`} fill="#FFF3DF" />
      <path d={`M${x + w - 44} ${y + h * 0.36} H${x + w} M${x + w - 46} ${y + h * 0.62} H${x + w}`} stroke="#DDBF9C" strokeWidth="3" />
      <rect x={x + 16} y={y} width="10" height={h} fill={dark} /><rect x={x + 32} y={y} width="5" height={h} fill="#FFD257" />
      <rect x={x + 8} y={y + h - 9} width={w - 60} height="9" rx="4" fill={SHADE} opacity="0.16" />
    </g>
  );
}

export function Owl() {
  return (
      <g>
        <ellipse cx="0" cy="-30" rx="36" ry="39" fill="#A9693F" /><ellipse cx="0" cy="-20" rx="23" ry="27" fill="#F0CDA6" />
        <path d="M-34 -36 Q-50 -10 -28 2 Q-22 -18 -34 -36 Z M34 -36 Q50 -10 28 2 Q22 -18 34 -36 Z" fill="#85502F" />
        <path d="M-32 -55 L-34 -76 L-13 -64 Z M32 -55 L34 -76 L13 -64 Z" fill="#A9693F" />
        <circle cx="-14" cy="-45" r="15" fill="#FFF9EC" stroke="#FFD257" strokeWidth="5" /><circle cx="14" cy="-45" r="15" fill="#FFF9EC" stroke="#FFD257" strokeWidth="5" />
        <g className="vil-blink"><circle cx="-12" cy="-45" r="6.5" fill="#33284D" /><circle cx="12" cy="-45" r="6.5" fill="#33284D" /></g>
        <path d="M-6 -36 H6 L0 -25 Z" fill="#FF9447" />
        <path d="M-10 6 v-6 M-18 6 v-6 M10 6 v-6 M18 6 v-6" stroke="#FF9447" strokeWidth="6" strokeLinecap="round" />
        <path d="M0 -96 L46 -80 L0 -64 L-46 -80 Z" fill="#33284D" /><path d="M-24 -72 V-62 Q0 -52 24 -62 V-72 L0 -64 Z" fill="#4B3A86" />
        <path d="M0 -80 Q30 -80 38 -56" stroke="#FFD257" strokeWidth="3.5" fill="none" /><rect x="33" y="-58" width="10" height="17" rx="4" fill="#FFD257" />
        <path d="M-34 -84 L0 -97 L34 -85 Q14 -84 0 -88 Q-14 -82 -34 -84 Z" fill="#FFFFFF" />
      </g>
  );
}

/* Trivia: a tower of giant books with a very wise owl on top. */
function QuizClub() {
  return (
    <g>
      <Ground w={300} />
      <Book x={-146} y={-104} w={292} h={104} c="#3D74C9" dark="#2A559E" />
      <Book x={-126} y={-172} w={256} h={68} c="#E4574F" dark="#B23A42" />
      <Book x={-142} y={-222} w={250} h={50} c="#3FA38B" dark="#2B7B69" />
      <SnowTop x={-128} y={-219} w={236} h={13} />
      <SnowTop x={108} y={-170} w={24} h={8} />
      {/* telescope */}
      <g transform="translate(84 -232) scale(-1 1)"><path d="M0 4 L-14 24 M0 4 L14 24" stroke={FRAME} strokeWidth="7" strokeLinecap="round" transform="translate(0 -16)" /><g transform="rotate(-32) translate(0 -14)"><rect x="-34" y="-11" width="64" height="22" rx="7" fill="url(#vil-gold)" /><rect x="22" y="-16" width="18" height="32" rx="6" fill="#4B3A86" /></g></g>
      {/* the owl */}
      <g transform="translate(14 -228)"><Owl /></g>
      {/* rosette question window */}
      <circle cx="0" cy="-139" r="31" fill="url(#vil-pane)" stroke="#FFD257" strokeWidth="8" /><text x="0" y="-122" textAnchor="middle" className="vil-art-text" fontSize="48" fill="#A32C45">?</text>
      <Door c="#FFD257" w={56} h={80} /><Pane x={-92} y={-74} w={42} h={42} r={21} /><Pane x={50} y={-74} w={42} h={42} r={21} />
      {/* a few loose volumes by the step */}
      <g><rect x="92" y="-10" width="62" height="15" rx="5" fill="#8F5BD0" /><rect x="98" y="-24" width="52" height="15" rx="5" fill="#FFD257" /><rect x="104" y="-37" width="44" height="14" rx="5" fill="#E4475B" /></g>
      <Drift w={302} />
    </g>
  );
}

export const SHOP_ART: Record<GameId, () => ReactElement> = {
  logo: DepartmentStore, spelling: Beehive, price: PriceEmporium,
  sing: KaraokeClub, survey: FeudHall, trivia: QuizClub,
};

/** Golden trophy frozen into the skating pond. */
export function TrophyStatue() {
  return (
    <g>
      <circle cx="0" cy="-82" r="86" fill="url(#vil-glow)" className="vil-glow" />
      <ellipse cx="0" cy="2" rx="60" ry="17" fill="#3D6FA8" opacity="0.35" />
      <path d="M-44 0 L-36 -30 H36 L44 0 Q0 14 -44 0 Z" fill="#DDF3FF" /><path d="M12 -30 H36 L44 0 Q30 7 14 7 Z" fill="#9CC9EC" />
      <ellipse cx="0" cy="-30" rx="36" ry="9" fill="#FFFFFF" />
      <path d="M-22 -30 Q0 -22 22 -30 L16 -44 H-16 Z" fill="url(#vil-gold)" /><rect x="-7" y="-66" width="14" height="26" fill="url(#vil-gold)" />
      <path d="M-32 -118 H-52 Q-56 -80 -20 -78 M32 -118 H52 Q56 -80 20 -78" fill="none" stroke="#E9A932" strokeWidth="9" strokeLinecap="round" />
      <path d="M-37 -132 H37 Q38 -62 0 -60 Q-38 -62 -37 -132 Z" fill="url(#vil-gold)" /><ellipse cx="0" cy="-132" rx="37" ry="8" fill="#FFF0B3" />
      <path d="M0 -114 l5.5 11 12 1.7 -8.7 8.5 2 12 -10.8 -5.7 -10.8 5.7 2 -12 -8.7 -8.5 12 -1.7 Z" fill="#FFF9EC" />
    </g>
  );
}

/** Chunky snow-capped wooden sign, sized to its text. Origin: top centre. */
export function Sign({ lines, sub, c, y = 0 }: { lines: string[]; sub: string; c: string; y?: number }): ReactElement {
  const w = Math.max(...lines.map((l) => l.length * 13.2), sub.length * 9.6) + 40;
  const h = lines.length * 25 + 36;
  const plank: ReactNode = <rect x={-w / 2} y="0" width={w} height={h} rx="13" fill={c} className="vil-sign-board" />;
  return (
    <g transform={`translate(0 ${y})`}>
      <g fill="#7A4A3A"><rect x={-w * 0.36} y={h - 8} width="11" height="22" rx="4" /><rect x={w * 0.36 - 11} y={h - 8} width="11" height="22" rx="4" /></g>
      <rect x={-w / 2} y="6" width={w} height={h} rx="13" fill="#33284D" opacity="0.55" />
      {plank}
      <path d={`M${-w / 2 - 3} 5 Q${-w / 2} -9 ${-w / 2 + 16} -9 H${w / 2 - 16} Q${w / 2} -9 ${w / 2 + 3} 5 Q${w * 0.42} 12 ${w * 0.34} 4 Q${w * 0.2} 8 ${w * 0.1} 2 H${-w * 0.16} Q${-w * 0.28} 9 ${-w * 0.36} 4 Q${-w * 0.46} 13 ${-w / 2 - 3} 5 Z`} fill="#FFFFFF" />
      {lines.map((l, i) => <text key={l} x="0" y={30 + i * 25} textAnchor="middle" className="vil-sign-name">{l}</text>)}
      <text x="0" y={lines.length * 25 + 24} textAnchor="middle" className="vil-sign-sub">{sub}</text>
    </g>
  );
}

/** Drifts piled over the doorway of a shop that can't be picked right now. */
export function SnowedIn({ w = 300 }: { w?: number }) {
  return (
    <g>
      <path d={`M${-w / 2} 14 Q${-w * 0.46} -34 ${-w * 0.3} -30 Q${-w * 0.2} -78 ${-w * 0.04} -74 Q${w * 0.12} -84 ${w * 0.2} -46 Q${w * 0.38} -50 ${w * 0.44} -12 Q${w / 2} -8 ${w / 2} 14 Z`} fill="#DCE6FB" />
      <path d={`M${-w / 2} 16 Q${-w * 0.42} -20 ${-w * 0.27} -14 Q${-w * 0.12} -56 ${w * 0.02} -50 Q${w * 0.16} -56 ${w * 0.24} -22 Q${w * 0.4} -26 ${w / 2} 16 Z`} fill="#FFFFFF" />
    </g>
  );
}

/** A single building on its own, for title cards. */
export function ShopPortrait({ id }: { id: GameId }) {
  const Art = SHOP_ART[id];
  return <svg className="shop-portrait" viewBox="-185 -335 370 362" aria-hidden="true"><SceneDefs /><Art /></svg>;
}
