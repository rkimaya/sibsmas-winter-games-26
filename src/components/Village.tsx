import { useMemo, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { GameId } from '../types';
import { GAMES } from '../config/games';
import { PLAYERS } from '../config/players';
import { BackProps, FrontProps, GreatTree, Landscape, MidProps, SceneDefs, mulberry32 } from './village/Scenery';
import { SHOP_ART, Sign, TrophyStatue } from './village/Shops';
import Villager from './village/Villager';
import '../styles/village.css';

/* The village is one 1600x900 picture. It always fits the window whole, and
   its sky and snow spill outward to fill whatever is left, so nothing can
   drift apart or overlap at a different screen size. */

type Spot = { x: number; y: number; s: number; sign: string[]; sub?: string; c: string };

const SPOTS: Record<GameId, Spot> = {
  price:    { x: 606,  y: 372, s: 0.66, sign: ["Santa's Price", 'Emporium'], c: '#C23B50' },
  sing:     { x: 990,  y: 372, s: 0.66, sign: ['North Pole', 'Karaoke Club'], c: '#7545B5' },
  spelling: { x: 385,  y: 480, s: 0.8,  sign: ['Sibsmas', 'Spelling Bee'], sub: 'Spell it out loud', c: '#A4561B' },
  survey:   { x: 1230, y: 480, s: 0.8,  sign: ['Sibsmas', 'Family Feud Hall'], c: '#1F755F' },
  logo:     { x: 210,  y: 790, s: 0.94, sign: ['North Pole', 'Department Store'], c: '#A62F48' },
  trivia:   { x: 1400, y: 790, s: 0.92, sign: ['North Pole', 'Quiz Club'], c: '#2F5DA8' },
};
const BACK_ROW: GameId[] = ['price', 'sing'];
const MID_ROW: GameId[] = ['spelling', 'survey'];
const FRONT_ROW: GameId[] = ['logo', 'trivia'];

/** A clickable, keyboard-friendly thing in the scene. */
function Spotlight({ x, y, label, onPick, children }: { x: number; y: number; label: string; onPick: () => void; children: ReactNode }) {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    onPick();
  };
  return (
    <g transform={`translate(${x} ${y})`} className="vil-spot" role="button" tabIndex={0} aria-label={label} onClick={onPick} onKeyDown={onKeyDown}>
      {children}
    </g>
  );
}

export default function Village({ onSelect, onHallOfFame, duelCount }: {
  onSelect: (id: GameId) => void;
  onHallOfFame: () => void;
  duelCount: number;
}) {
  const flakes = useMemo(() => {
    const rand = mulberry32(2512);
    return Array.from({ length: 60 }, () => ({
      left: rand() * 100, size: 3 + rand() * 5, delay: -rand() * 18,
      dur: 10 + rand() * 11, drift: (rand() - 0.5) * 120, opacity: 0.45 + rand() * 0.5,
    }));
  }, []);

  const shops = (ids: GameId[]) => ids.map((id) => {
    const game = GAMES.find((g) => g.id === id)!;
    const spot = SPOTS[id];
    const Art = SHOP_ART[id];
    return (
      <Spotlight key={id} x={spot.x} y={spot.y} onPick={() => onSelect(id)}
        label={`${game.building} — ${game.title}. ${game.tagline}`}>
        <g className="vil-hop"><g transform={`scale(${spot.s})`}><Art /></g></g>
        <Sign lines={spot.sign} sub={spot.sub ?? game.title} c={spot.c} y={12} />
      </Spotlight>
    );
  });

  // Spread however many players there are across the foreground, in two loose rows.
  const step = Math.min(100, 700 / Math.max(1, PLAYERS.length - 1));
  const cast = PLAYERS.map((player, i) => ({
    player, index: i,
    x: 800 + (i - (PLAYERS.length - 1) / 2) * step,
    y: i % 2 ? 836 : 868,
  })).sort((a, b) => a.y - b.y);

  return (
    <div className="vil-root">
      <svg className="vil-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Sibsmas village">
        <SceneDefs />
        <Landscape />
        <BackProps />
        {shops(BACK_ROW)}
        <g aria-hidden="true"><GreatTree x={800} y={418} s={0.86} /></g>
        <MidProps />
        {shops(MID_ROW)}
        <Spotlight x={985} y={655} onPick={onHallOfFame} label="Sibsmas Hall of Fame">
          <g className="vil-hop"><TrophyStatue /></g>
          <Sign lines={['Hall of Fame']} y={6} c="#8A5A16"
            sub={duelCount > 0 ? `${duelCount} duel${duelCount === 1 ? '' : 's'} played` : 'Champions live here'} />
        </Spotlight>
        {shops(FRONT_ROW)}
        <FrontProps />
        <g aria-label="Tonight's competitors">
          {cast.map((c) => <Villager key={c.player.id} {...c} />)}
        </g>
      </svg>

      <header className="vil-head">
        <h1 className="vil-title">Sibsmas <span>Winter</span> Games</h1>
        <p className="vil-hint">Pick a shop to begin a duel</p>
      </header>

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
