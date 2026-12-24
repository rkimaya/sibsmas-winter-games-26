import type { ReactElement } from 'react';
import type { GameId } from '../../types';
import { Gift, SceneDefs, mulberry32 } from './Scenery';
import { Awning, Bee, Bulbs, LetterBlock, Note, Owl, SnowTop, row } from './Shops';

/* What you see once you step through a shop's door. A 1600x900 backdrop with
   the furniture kept to the edges, so the game in the middle stays readable. */

type RoomId = GameId | 'hall';

const DARK = '#1B1638';
const FLOOR_Y = 742;

/** Floorboards (or checks) fanning out towards the viewer. */
function Floor({ a, b, checks = false }: { a: string; b: string; checks?: boolean }) {
  const rows = checks ? [0, 0.22, 0.54, 1] : [0, 1];
  const x = (i: number, t: number) => 800 + i * (86 + t * 100);
  const y = (t: number) => FLOOR_Y + t * 160;
  return (
    <g>
      <rect x="-800" y={FLOOR_Y} width="3200" height="400" fill={a} />
      {rows.slice(1).flatMap((t1, r) => Array.from({ length: 30 }, (_, k) => {
        const i = k - 15;
        const t0 = rows[r];
        if ((i + r) % 2 === 0) return null;
        return <path key={`${r}-${i}`} d={`M${x(i, t0)} ${y(t0)} L${x(i + 1, t0)} ${y(t0)} L${x(i + 1, t1)} ${y(t1)} L${x(i, t1)} ${y(t1)} Z`} fill={b} />;
      }))}
      <rect x="-800" y={FLOOR_Y} width="3200" height="22" fill={DARK} opacity="0.2" />
    </g>
  );
}

function Wall({ c }: { c: string }) {
  return <rect x="-800" y="-900" width="3200" height={900 + FLOOR_Y} fill={c} />;
}

function Skirting({ c }: { c: string }) {
  return <><rect x="-800" y={FLOOR_Y - 34} width="3200" height="38" fill={c} /><rect x="-800" y={FLOOR_Y - 34} width="3200" height="7" fill="#FFFFFF" opacity="0.25" /></>;
}

function Garland({ y = 0 }: { y?: number }) {
  const swags = Array.from({ length: 9 }, (_, i) => -160 + i * 240);
  return (
    <g>
      {swags.map((x) => <path key={x} d={`M${x} ${y} Q${x + 120} ${y + 84} ${x + 240} ${y}`} fill="none" stroke="#1F6B52" strokeWidth="26" strokeLinecap="round" />)}
      {swags.map((x) => <path key={x} d={`M${x} ${y - 4} Q${x + 120} ${y + 78} ${x + 240} ${y - 4}`} fill="none" stroke="#37946F" strokeWidth="12" strokeLinecap="round" strokeDasharray="10 14" />)}
      {swags.map((x) => <g key={x}><Bulbs r={8} pts={[[x + 50, y + 34], [x + 95, y + 47], [x + 145, y + 47], [x + 190, y + 34]]} /><path d={`M${x} ${y + 2} q-36 -26 -34 4 q2 20 34 2 q32 18 34 -2 q2 -30 -34 -4 Z`} fill="#E4475B" /></g>)}
    </g>
  );
}

function Shelf({ x, y, w }: { x: number; y: number; w: number }) {
  return <g><rect x={x + 6} y={y + 14} width={w - 12} height="10" fill={DARK} opacity="0.25" /><rect x={x} y={y} width={w} height="16" rx="6" fill="#C08562" /><rect x={x} y={y} width={w} height="5" rx="2.5" fill="#E2B58F" /></g>;
}

function Teddy({ x, y, s = 1, c = '#A9693F' }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-22" cy="-6" rx="15" ry="11" fill={c} /><ellipse cx="22" cy="-6" rx="15" ry="11" fill={c} />
      <ellipse cx="0" cy="-30" rx="28" ry="30" fill={c} /><ellipse cx="0" cy="-26" rx="16" ry="18" fill="#F0CDA6" />
      <circle cx="-20" cy="-92" r="11" fill={c} /><circle cx="20" cy="-92" r="11" fill={c} /><circle cx="0" cy="-74" r="27" fill={c} />
      <ellipse cx="0" cy="-66" rx="13" ry="10" fill="#F0CDA6" /><ellipse cx="0" cy="-71" rx="5" ry="3.5" fill="#33284D" />
      <circle cx="-10" cy="-79" r="3.4" fill="#33284D" /><circle cx="10" cy="-79" r="3.4" fill="#33284D" />
      <path d="M0 -48 L-20 -58 V-38 Z M0 -48 L20 -58 V-38 Z" fill="#E4475B" />
    </g>
  );
}

function Jar({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-24" y="-60" width="48" height="60" rx="13" fill="#E8F6FF" opacity="0.5" /><rect x="-20" y="-44" width="40" height="41" rx="9" fill={c} />
      <rect x="-19" y="-73" width="38" height="16" rx="6" fill="#E4475B" /><rect x="-17" y="-54" width="7" height="42" rx="3.5" fill="#FFFFFF" opacity="0.6" />
    </g>
  );
}

function Train({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-44" y="-42" width="58" height="28" rx="6" fill="#2F9A80" /><rect x="10" y="-60" width="30" height="46" rx="6" fill="#E4475B" /><rect x="16" y="-52" width="18" height="16" rx="3" fill="#FFE9A8" /><rect x="-36" y="-60" width="13" height="20" rx="3" fill="#33284D" />
      {[-30, -4, 24].map((d) => <g key={d}><circle cx={d} cy="-11" r="11" fill="#33284D" /><circle cx={d} cy="-11" r="5" fill="#FFD257" /></g>)}
    </g>
  );
}

const both = (draw: (side: 0 | 1) => ReactElement) => <>{draw(0)}<g transform="translate(1600 0) scale(-1 1)">{draw(1)}</g></>;

function LogoRoom() {
  return (
    <>
      <Wall c="#9A2B47" />
      {Array.from({ length: 28 }, (_, i) => <rect key={i} x={-600 + i * 100} y="-900" width="50" height="1640" fill="#8A2340" />)}
      <Skirting c="#6E1A33" /><Floor a="#F2CFA9" b="#D98E78" checks />
      <Shelf x={24} y={330} w={262} /><Shelf x={24} y={478} w={262} /><Shelf x={24} y={626} w={262} />
      <Teddy x={72} y={330} s={0.85} /><Gift x={140} y={330} s={1.2} c="#3FA38B" ribbon="#FFD257" /><Train x={222} y={331} />
      <Gift x={66} y={478} s={1.35} c="#FFD257" ribbon="#E4475B" /><Teddy x={138} y={478} s={0.8} c="#E7C49A" /><Gift x={226} y={478} s={1.5} c="#7F63C9" ribbon="#FFF3CF" />
      <Train x={90} y={627} /><Gift x={186} y={626} s={1.2} c="#5C8FE0" ribbon="#FFF3CF" /><Gift x={245} y={626} s={1} c="#E4475B" ribbon="#FFD257" />
      <Shelf x={1314} y={330} w={262} /><Shelf x={1314} y={478} w={262} />
      <Gift x={1360} y={330} s={1.4} c="#5C8FE0" ribbon="#FFD257" /><Gift x={1432} y={330} s={1.1} c="#E4475B" ribbon="#FFF3CF" /><Teddy x={1518} y={330} s={0.88} c="#C98A5B" />
      <Train x={1376} y={479} /><Teddy x={1458} y={478} s={0.78} /><Gift x={1534} y={478} s={1.3} c="#3FA38B" ribbon="#FFF3CF" />
      <Teddy x={1450} y={806} s={2} c="#B0714A" />
      <Gift x={90} y={846} s={3} c="#2F9A80" ribbon="#FFD257" /><Gift x={218} y={862} s={2.1} c="#7F63C9" ribbon="#FFF3CF" /><Gift x={1556} y={860} s={2} c="#FFD257" ribbon="#E4475B" />
    </>
  );
}

const hex = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} L${cx + r * 0.87} ${cy - r / 2} V${cy + r / 2} L${cx} ${cy + r} L${cx - r * 0.87} ${cy + r / 2} V${cy - r / 2} Z`;

const CELLS = (() => {
  const rand = mulberry32(7);
  const out: { d: string; f: string }[] = [];
  for (let r = 0; r < 12; r++) for (let c = -5; c < 25; c++) {
    const v = rand();
    out.push({ d: hex(c * 92 + (r % 2 ? 46 : 0), -120 + r * 80, 48), f: v > 0.9 ? '#E08E1D' : v > 0.7 ? '#A25A15' : '#8A4912' });
  }
  return out;
})();

function SpellingRoom() {
  return (
    <>
      <Wall c="#74390D" />
      {CELLS.map((c, i) => <path key={i} d={c.d} fill={c.f} />)}
      <path d="M-800 -900 H2400 V26 q-30 60 -62 6 q-30 -30 -58 14 v40 q-26 42 -52 0 V30 Q2100 -10 1960 30 T1660 34 v62 q-26 42 -52 0 V44 q-34 -40 -66 4 v110 q-26 42 -52 0 V44 q-40 -44 -80 -6 v34 q-22 36 -44 0 V30 Q1100 -14 800 18 T230 34 v44 q-22 36 -44 0 V44 q-34 -36 -66 0 v96 q-26 42 -52 0 V40 q-34 -40 -68 4 v50 q-26 42 -52 0 V34 Q-400 0 -800 30 Z" fill="#F5A623" />
      <path d="M-40 8 H240 M1400 8 H1640" stroke="#FFD98A" strokeWidth="9" strokeLinecap="round" />
      <Skirting c="#5C2B08" /><Floor a="#C9812F" b="#B66F23" />
      <Shelf x={30} y={420} w={240} /><Jar x={70} y={420} c="#F5A623" s={1.15} /><Jar x={142} y={420} c="#FFC857" s={1.4} /><Jar x={222} y={420} c="#E88A1F" s={1.15} />
      <Shelf x={1330} y={420} w={240} /><Jar x={1376} y={420} c="#FFC857" s={1.4} /><Jar x={1456} y={420} c="#E88A1F" s={1.1} /><Jar x={1528} y={420} c="#F5A623" s={1.3} />
      <g transform="translate(140 850) scale(2.5)"><LetterBlock x={-26} y={0} c="#E4475B" l="B" r={-3} /><LetterBlock x={20} y={3} c="#3FA38B" l="E" r={2} /><LetterBlock x={-4} y={-38} c="#5C7FDB" l="E" r={-4} /></g>
      <g transform="translate(1462 850) scale(2.5)"><LetterBlock x={-22} y={2} c="#7F63C9" l="X" r={3} /><LetterBlock x={24} y={0} c="#E4475B" l="Y" r={-4} /><LetterBlock x={2} y={-37} c="#D9822B" l="Z" r={5} /></g>
      <g transform="translate(84 276) scale(1.7)"><Bee x={0} y={0} d={0} /></g><g transform="translate(1520 272) scale(1.7)"><Bee x={0} y={0} d={-1.4} flip /></g><g transform="translate(170 560) scale(1.6)"><Bee x={0} y={0} d={-2.3} /></g>
    </>
  );
}

function Crate({ x, y, cols, s = 1 }: { x: number; y: number; cols: string[]; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-46, -16, 16, 46, -31, 0, 31].map((d, i) => <circle key={i} cx={d} cy={i > 3 ? -78 : -58} r="19" fill={cols[i % cols.length]} />)}
      <rect x="-74" y="-58" width="148" height="60" rx="9" fill="#C08562" /><path d="M-74 -28 H74" stroke="#93604A" strokeWidth="6" />
      <path d="M-28 -46 H20 L36 -28 L20 -10 H-28 Z" fill="#FFD257" /><text x="-3" y="-19" textAnchor="middle" className="vil-art-text" fontSize="25" fill="#A32C45">$</text>
    </g>
  );
}

function PriceRoom() {
  return (
    <>
      <Wall c="#1F6E61" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-600 + i * 116} y="-900" width="5" height="1640" fill="#185A4F" />)}
      <Skirting c="#124439" /><Floor a="#D9A273" b="#C98F60" />
      <Awning x={-400} y={-40} w={2400} n={40} a="#E4475B" h={62} />
      {/* fireplace, with somebody running late */}
      <rect x="22" y="386" width="282" height="360" rx="14" fill="#B96A4C" /><path d="M22 440 H304 M22 500 H304 M22 560 H304 M22 620 H304 M22 680 H304 M92 386 v54 M224 440 v60 M70 500 v60 M250 560 v60 M70 620 v60" stroke="#93503B" strokeWidth="6" />
      <path d="M74 746 V590 Q74 520 163 520 Q252 520 252 590 V746 Z" fill="#33203A" />
      <g className="vil-kick-room"><path d="M138 512 V606 M188 512 V594" stroke="#D9485A" strokeWidth="32" /><path d="M138 600 v6 M188 588 v6" stroke="#FFFFFF" strokeWidth="42" strokeLinecap="round" /><path d="M138 626 v14 h-20 M188 614 v14 h20" stroke="#1B1638" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>
      <path d="M74 590 Q74 520 163 520 Q252 520 252 590 V512 H74 Z" fill="#B96A4C" />
      <g transform="translate(163 744) scale(1.3)"><path d="M-40 0 L36 -14 M40 0 L-36 -14" stroke="#7A4A3A" strokeWidth="13" strokeLinecap="round" /></g>
      <rect x="4" y="366" width="318" height="30" rx="10" fill="#E2B58F" /><Jar x={62} y={366} c="#FF7BB5" s={1.1} /><Jar x={128} y={366} c="#7FE0C8" s={1.3} /><Gift x={204} y={366} s={1.4} c="#7F63C9" ribbon="#FFD257" /><Jar x={272} y={366} c="#FFD257" s={1.1} />
      <Shelf x={1310} y={360} w={260} /><Shelf x={1310} y={520} w={260} />
      <Jar x={1356} y={360} c="#FF7B6B" s={1.4} /><Jar x={1438} y={360} c="#B79BFF" s={1.4} /><Jar x={1520} y={360} c="#7DBE5B" s={1.4} /><Jar x={1356} y={520} c="#FFD257" s={1.4} /><Jar x={1438} y={520} c="#FF7BB5" s={1.4} /><Jar x={1520} y={520} c="#7FE0F2" s={1.4} />
      <Crate x={1410} y={852} s={1.35} cols={['#E4475B', '#FF7B6B', '#C93A50']} /><Crate x={1530} y={740} s={1.05} cols={['#FFB13D', '#FF8A3D']} /><Crate x={112} y={880} s={1.25} cols={['#7DBE5B', '#A5D46A']} />
    </>
  );
}

function SingRoom() {
  return (
    <>
      <Wall c="#3D2676" />
      <g className="room-beams"><path d="M200 -60 L560 760 H880 Z" fill="#FF7BB5" opacity="0.13" /><path d="M1400 -60 L1040 760 H720 Z" fill="#7FE0F2" opacity="0.13" /><path d="M800 -80 L560 760 H1040 Z" fill="#FFD257" opacity="0.1" /></g>
      <Floor a="#6B45B5" b="#7C55C9" /><rect x="-800" y={FLOOR_Y - 12} width="3200" height="24" fill="#FFD257" /><Bulbs r={7} pts={row(41, -400, 2000, FLOOR_Y)} />
      {both((k) => (
        <g>
          {[[150, 846, 1], [150, 560, 0.8]].map(([x, y, s]) => (
            <g key={y} transform={`translate(${x} ${y}) scale(${s})`}>
              <rect x="-126" y="-286" width="252" height="286" rx="26" fill="#241A4C" /><rect x="-114" y="-274" width="228" height="262" rx="18" fill="#33256B" />
              <circle cx="0" cy="-210" r="42" fill="#1A1238" /><circle cx="0" cy="-210" r="23" fill={k ? '#7FE0F2' : '#FF7BB5'} className="vil-beat" />
              <circle cx="0" cy="-90" r="72" fill="#1A1238" /><circle cx="0" cy="-90" r="50" fill={k ? '#FF7BB5' : '#7FE0F2'} className="vil-beat" /><circle cx="0" cy="-90" r="19" fill="#1A1238" />
            </g>
          ))}
        </g>
      ))}
      {[[236, 296, '#FF9CC8', 0], [1366, 296, '#8DEAF5', -1.2], [1500, 270, '#FFD257', -2.3]].map(([x, y, c, d]) => <g key={`${x}`} transform={`translate(${x} ${y}) scale(2.2)`}><Note x={0} y={0} c={`${c}`} d={Number(d)} /></g>)}
      <g transform="translate(92 150)"><path d="M0 -160 V-58" stroke="#FFF3DF" strokeWidth="5" /><circle cx="0" cy="0" r="60" fill="#C5CBEA" /><path d="M-52 -30 Q0 -14 52 -30 M-60 0 Q0 18 60 0 M-52 30 Q0 48 52 30 M-28 -53 Q-44 0 -28 53 M0 -60 V60 M28 -53 Q44 0 28 53" stroke="#7F86BC" strokeWidth="4" fill="none" /><Bulbs r={7} pts={[[-22, -18], [18, 10], [30, -30], [-34, 22]]} /></g>
    </>
  );
}

function SurveyRoom() {
  return (
    <>
      <Wall c="#17594D" />
      <ellipse cx="800" cy="330" rx="760" ry="470" fill="#237766" />
      <Skirting c="#0F4238" /><Floor a="#C08562" b="#AE7450" />
      {both(() => (
        <g>
          <path d="M-800 -900 H330 Q318 300 190 470 Q220 620 200 790 H-800 Z" fill="#C93A50" />
          <path d="M286 -100 Q270 300 130 470 M220 -100 Q210 280 70 460 M140 -100 Q130 260 20 440 M56 -100 V400 M150 510 Q176 640 158 790 M100 510 Q116 640 104 790 M40 510 V790" stroke="#9E2741" strokeWidth="15" fill="none" />
          <path d="M-60 446 Q110 500 206 456 L212 494 Q110 536 -60 486 Z" fill="#FFD257" /><path d="M170 486 l26 70 h-46 Z" fill="#FFC23A" />
          <path d="M-800 784 H206 v14 H-800 Z" fill="#FFD257" />
        </g>
      ))}
      <path d="M-800 -900 H2400 V60 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 q-50 74 -100 0 Z" fill="#E4475B" />
      <Bulbs r={8} pts={row(33, 0, 1600, 22)} />
      {[[150, '#E4475B', '#A32C45'], [1450, '#5C8FE0', '#3D6BB8']].map(([x, c, d]) => (
        <g key={c} transform={`translate(${x} 880)`}><path d="M-92 -196 H92 L72 0 H-72 Z" fill={`${c}`} /><path d="M34 -196 H92 L72 0 H28 Z" fill={`${d}`} opacity="0.6" /><rect x="-108" y="-220" width="216" height="34" rx="14" fill="#FFF3DF" /><path d="M-40 -220 a40 36 0 0 1 80 0 Z" fill="#FFD257" /><path d="M-24 -228 a26 22 0 0 1 24 -20" stroke="#FFF3CF" strokeWidth="6" strokeLinecap="round" fill="none" /><text x="0" y="-84" textAnchor="middle" className="vil-art-text" fontSize="84" fill="#FFF3DF">?</text></g>
      ))}
    </>
  );
}

const LIBRARY = (() => {
  const rand = mulberry32(19);
  const cols = ['#E4574F', '#3FA38B', '#FFC857', '#8F5BD0', '#5C8FE0', '#F0CDA6', '#D9822B'];
  const out: { x: number; y: number; w: number; h: number; c: string }[] = [];
  for (let s = 0; s < 6; s++) {
    for (let x = 26; x < 262;) {
      const w = 17 + rand() * 17;
      if (rand() > 0.1) out.push({ x, y: 160 + s * 122, w, h: 66 + rand() * 32, c: cols[Math.floor(rand() * 7)] });
      x += w + 2;
    }
  }
  return out;
})();

function TriviaRoom() {
  return (
    <>
      <Wall c="#24407E" />
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={hex(340 + (i % 7) * 154 + (i > 6 ? 77 : 0), i > 6 ? 470 : 290, 20)} fill="#2C4C92" />)}
      <Skirting c="#182C5C" /><Floor a="#A86A45" b="#99603D" />
      <ellipse cx="800" cy="842" rx="560" ry="64" fill="#C93A50" /><ellipse cx="800" cy="842" rx="510" ry="52" fill="none" stroke="#FFD257" strokeWidth="7" />
      {both(() => (
        <g>
          <rect x="-300" y="-900" width="592" height="1684" fill="#7A4A32" /><rect x="-300" y="-900" width="568" height="1670" fill="#4E2C28" />
          {LIBRARY.map((b, i) => <g key={i}><rect x={b.x} y={b.y - b.h} width={b.w} height={b.h} rx="4" fill={b.c} /><rect x={b.x} y={b.y - b.h + 13} width={b.w} height="6" fill="#FFF3DF" opacity="0.7" /></g>)}
          {[38, 160, 282, 404, 526, 648, 770].map((y) => <rect key={y} x="-300" y={y} width="592" height="16" fill="#94603F" />)}
        </g>
      ))}
      <Garland y={0} />
      <g transform="translate(1452 690) scale(1.75)"><path d="M0 4 V90 M-26 92 H26" stroke="#7A4A32" strokeWidth="9" strokeLinecap="round" /><path d="M-40 4 H40" stroke="#94603F" strokeWidth="9" strokeLinecap="round" /><Owl /></g>
      <g transform="translate(150 850) scale(1.2)"><path d="M0 -30 V0 M-44 4 H44" stroke="#D08A24" strokeWidth="11" strokeLinecap="round" /><circle cx="0" cy="-94" r="60" fill="#5CB8E6" /><path d="M-38 -128 q30 -22 44 2 q-6 22 -24 18 q-4 22 -22 8 Z M10 -84 q26 -16 40 4 q-6 34 -28 40 q-20 -18 -12 -44 Z" fill="#7DBE5B" /><path d="M-18 -164 Q82 -140 58 -50 Q38 -18 0 -28" fill="none" stroke="#FFD257" strokeWidth="8" /></g>
    </>
  );
}

function HallRoom() {
  return (
    <>
      <Wall c="#2F2F74" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${240 + i * 260} 742 V330 Q${240 + i * 260} 200 ${320 + i * 260} 150 Q${400 + i * 260} 200 ${400 + i * 260} 330 V742 Z`} fill="#3B3D8C" />)}
      <Floor a="#8FC7EE" b="#A6D6F5" checks />
      {both(() => (
        <g>
          <rect x="60" y="-900" width="130" height="1680" fill="#BFE4FA" /><rect x="146" y="-900" width="44" height="1680" fill="#86BDE8" /><rect x="78" y="-900" width="16" height="1640" fill="#FFFFFF" opacity="0.7" />
          <rect x="36" y="752" width="178" height="46" rx="12" fill="#D9F0FF" /><SnowTop x={36} y={756} w={178} h={14} />
          <path d="M210 40 h96 v250 l-48 -40 l-48 40 Z" fill="#C93A50" /><path d="M210 40 h96 v18 h-96 Z" fill="#FFD257" /><path d="M258 96 l11 23 25 3.4 -18 17.5 4.5 25 -22.500 -12 -22.500 12 4.500 -25 -18 -17.500 25 -3.400 Z" fill="#FFD257" />
        </g>
      ))}
      <Garland y={-6} />
      {[[120, 560, 0], [1480, 560, 1]].map(([x, y]) => <circle key={x} cx={x} cy={y - 220} r="150" fill="url(#vil-glow)" opacity="0.4" />)}
    </>
  );
}

const ROOMS: Record<RoomId, () => ReactElement> = {
  logo: LogoRoom, spelling: SpellingRoom, price: PriceRoom, sing: SingRoom, survey: SurveyRoom, trivia: TriviaRoom, hall: HallRoom,
};

export default function Room({ id }: { id: RoomId }) {
  const Art = ROOMS[id];
  return (
    <div className={`room room--${id}`} aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <SceneDefs />
        <Art />
        {id === 'logo' && <Garland y={0} />}
        <ellipse cx="800" cy="420" rx="820" ry="560" fill="url(#vil-glow)" opacity="0.22" />
      </svg>
    </div>
  );
}
