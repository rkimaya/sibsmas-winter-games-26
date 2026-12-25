import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { ArrowLeftRight, FastForward, RotateCcw, Snowflake } from 'lucide-react';
import type { GameId, Player } from '../types';
import { GAMES } from '../config/games';
import { PLAYERS } from '../config/players';
import { BackProps, FrontProps, GreatTree, Landscape, MidProps, SceneDefs, mulberry32 } from './village/Scenery';
import { playBell, playChime, playClick } from '../lib/sound';
import { SHOP_ART, Sign, SnowedIn, TrophyStatue } from './village/Shops';
import Villager, { CloseUp, type Pose, type Role } from './village/Villager';
import { runFrames } from './village/run';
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
function Spotlight({ x, y, label, className = '', onPick, children }: { x: number; y: number; label: string; className?: string; onPick: () => void; children: ReactNode }) {
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    onPick();
  };
  return (
    <g transform={`translate(${x} ${y})`} className={`vil-spot ${className}`} role="button" tabIndex={0} aria-label={label} onClick={onPick} onKeyDown={onKeyDown}>
      {children}
    </g>
  );
}

/** A scene point as a CSS transform-origin, allowing for the letterboxed fit. */
function sceneOrigin(x: number, y: number): string {
  const scale = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
  return `${window.innerWidth / 2 + (x - 800) * scale}px ${window.innerHeight / 2 + (y - 450) * scale}px`;
}

/** How long the camera stays on the two rivals before pulling back to the shops. */
const FACE_OFF_MS = 3000;
/** Zooming about this point brings the pair to the middle of the screen, under the title. */
const FACE_OFF_AT: [number, number] = [755, 963];

const RUN_MS = 2700;
/** The thief gives chase a beat behind the owner. */
const CHASE_MS = 260;

/** Where everyone stands: a loose crowd, or two rivals up front with the rest looking on. */
function standing(thief: Player | null, owner: Player | null): Map<string, Pose> {
  const poses = new Map<string, Pose>();
  if (!thief || !owner) {
    const step = Math.min(118, 826 / Math.max(1, PLAYERS.length - 1));
    PLAYERS.forEach((p, i) => poses.set(p.id, {
      x: 800 + (i - (PLAYERS.length - 1) / 2) * step, y: i % 2 ? 862 : 834, s: p === thief ? 1.42 : 1.28,
    }));
    return poses;
  }
  const crowd = PLAYERS.filter((p) => p !== thief && p !== owner);
  const half = Math.ceil(crowd.length / 2);
  const gap = Math.min(88, 200 / Math.max(1, half - 1));
  crowd.forEach((p, i) => poses.set(p.id, {
    x: i < half ? 556 - (half - 1 - i) * gap : 1000 + (i - half) * gap, y: i % 2 ? 846 : 868, s: 1.04, faded: true,
  }));
  poses.set(thief.id, { x: 690, y: 828, s: 1.5 });
  poses.set(owner.id, { x: 858, y: 828, s: 1.5 });
  return poses;
}

export default function Village({ thief, owner, snowedIn, runTo, veiled, calm, duelCount, onPickPlayer, onSwap, onClear, onSelect, onArrive, onSurprise, onHallOfFame }: {
  thief: Player | null;
  owner: Player | null;
  /** shops this owner has already used tonight */
  snowedIn: GameId[];
  /** set while the pair are racing to a shop */
  runTo: GameId | null;
  /** the snow globe is open on top */
  veiled: boolean;
  calm: boolean;
  duelCount: number;
  onPickPlayer: (player: Player) => void;
  onSwap: () => void;
  onClear: () => void;
  onSelect: (id: GameId) => void;
  onArrive: () => void;
  onSurprise: () => void;
  onHallOfFame: () => void;
}) {
  const [blocked, setBlocked] = useState<GameId | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [pointedAt, setPointedAt] = useState<string | null>(null);
  const people = useRef(new Map<string, SVGGElement>());
  const ready = Boolean(thief && owner);
  const poses = useMemo(() => standing(thief, owner), [thief, owner]);

  useEffect(() => setBlocked(null), [thief, owner]);

  // The face-off plays once, when the second rival is picked. Swapping sides or
  // coming back to change shop doesn't replay it.
  const [facingOff, setFacingOff] = useState(false);
  const faced = useRef(ready);
  useLayoutEffect(() => {
    if (!ready) { faced.current = false; return; }
    if (faced.current) return;
    faced.current = true;
    if (calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setFacingOff(true);
    playBell();
    const done = window.setTimeout(() => setFacingOff(false), FACE_OFF_MS);
    return () => { window.clearTimeout(done); setFacingOff(false); };
  }, [ready, calm]);

  const arrive = useRef(onArrive);
  arrive.current = onArrive;
  useEffect(() => {
    if (!runTo || !thief || !owner) return;
    if (calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      arrive.current();
      return;
    }
    playChime();
    const runs = [owner, thief].map((p, i) => people.current.get(p.id)?.animate(runFrames(poses.get(p.id)!, runTo), {
      duration: RUN_MS, delay: i * CHASE_MS, fill: 'forwards', easing: 'linear',
    }));
    const zoom = window.setTimeout(() => setZoomed(true), RUN_MS - 350);
    const done = window.setTimeout(() => arrive.current(), RUN_MS + CHASE_MS + 250);
    return () => {
      window.clearTimeout(zoom);
      window.clearTimeout(done);
      runs.forEach((r) => r?.cancel());
      setZoomed(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runTo]);

  const pickShop = (id: GameId) => {
    if (runTo) return;
    if (ready && !snowedIn.includes(id)) onSelect(id);
    else { playClick(); setBlocked(id); }
  };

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
    const closed = ready && !facingOff && snowedIn.includes(id);
    return (
      <Spotlight key={id} x={spot.x} y={spot.y} onPick={() => pickShop(id)}
        className={closed ? 'vil-spot--closed' : ready && !runTo && !facingOff ? 'vil-spot--open' : ''}
        label={`${game.building} — ${game.title}. ${closed ? `Snowed in for ${owner!.name}` : game.tagline}`}>
        <g className="vil-hop"><g transform={`scale(${spot.s})`}><g className="vil-shop-art"><Art /></g>{closed && <SnowedIn />}</g></g>
        <Sign lines={spot.sign} sub={closed ? 'Snowed in' : spot.sub ?? game.title} c={closed ? '#5C6690' : spot.c} y={12} />
      </Spotlight>
    );
  });

  // Drawn back row first. The order never changes, so moves stay smooth.
  const big = runTo || facingOff ? undefined : PLAYERS.find((p) => p.id === pointedAt);
  const cast = PLAYERS.map((player, index) => ({ player, index })).sort((a, b) => (a.index % 2) - (b.index % 2));
  const roleOf = (p: Player): Role | null => (p === thief ? 'thief' : p === owner ? 'owner' : null);
  const actionFor = (p: Player) => {
    if (p === thief) return `${p.name}, the thief. Tap to undo.`;
    return thief ? `Steal from ${p.name}` : `${p.name} is the thief`;
  };

  const blockedGame = blocked && GAMES.find((g) => g.id === blocked)!;
  const title = runTo ? 'Race you there!'
    : facingOff ? `${thief!.name} vs ${owner!.name}`
    : ready ? `${owner!.name}, defend your gift!`
    : thief ? `Who is ${thief.name} stealing from?` : null;
  const hint = runTo || facingOff ? null
    : blockedGame ? (ready ? `${owner!.name} already defended with ${blockedGame.title}` : 'First, tap the two players below')
    : ready ? 'Pick a shop for the showdown'
    : thief ? 'Tap the gift owner' : 'Tap the thief to start a steal';
  const choosing = ready && !runTo && !facingOff;
  const shop = SPOTS[runTo ?? 'logo'];
  const focus = zoomed ? sceneOrigin(shop.x, shop.y - 60) : sceneOrigin(...FACE_OFF_AT);

  return (
    <div className={`vil-root${zoomed ? ' vil-root--zoom' : ''}${facingOff ? ' vil-root--faceoff' : ''}${veiled ? ' vil-root--veiled' : ''}`}>
      <svg className="vil-scene" style={{ transformOrigin: focus }} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Sibsmas village">
        <SceneDefs />
        <Landscape />
        <BackProps />
        {shops(BACK_ROW)}
        <g aria-hidden="true"><GreatTree x={800} y={418} s={0.86} /></g>
        <MidProps />
        {shops(MID_ROW)}
        <Spotlight x={985} y={655} onPick={() => { if (!runTo) onHallOfFame(); }} label="Sibsmas Hall of Fame">
          <g className="vil-hop"><TrophyStatue /></g>
          <Sign lines={['Hall of Fame']} y={-16} c="#8A5A16"
            sub={duelCount > 0 ? `${duelCount} duel${duelCount === 1 ? '' : 's'} played` : 'Champions live here'} />
        </Spotlight>
        {shops(FRONT_ROW)}
        <FrontProps />
        <g aria-label="Tonight's competitors">
          {cast.map(({ player, index }) => (
            <Villager key={player.id} player={player} index={index} pose={poses.get(player.id)!} dim={runTo || facingOff ? 0.18 : 0.55}
              role={roleOf(player)} running={Boolean(runTo && roleOf(player))}
              action={ready ? undefined : actionFor(player)}
              onPick={ready ? undefined : () => { playClick(); setPointedAt(null); onPickPlayer(player); }}
              enlarged={big === player}
              onPoint={(on) => setPointedAt((id) => (on ? player.id : id === player.id ? null : id))}
              ref={(el) => { if (el) people.current.set(player.id, el); else people.current.delete(player.id); }} />
          ))}
          {facingOff && (
            <g transform="translate(774 752)" aria-hidden="true"><g className="vil-vs">
              <circle r="21" /><text y="7.5" textAnchor="middle">VS</text>
            </g></g>
          )}
          {big && <CloseUp key={big.id} player={big} index={PLAYERS.indexOf(big)} pose={poses.get(big.id)!} />}
        </g>
      </svg>

      {facingOff && <div className="vil-skip" onClick={() => setFacingOff(false)} />}

      <header className="vil-head" aria-live="polite">
        <h1 className="vil-title" key={title}>{title ?? <>Sibsmas <span>Winter</span> Games</>}</h1>
        <div className="vil-bar">
          {hint && <p className="vil-hint" key={hint}>{hint}</p>}
          {choosing && blocked && (
            <button className="vil-btn" onClick={() => onSelect(blocked)}>Dig it out anyway</button>
          )}
          {choosing && !blocked && (
            <button className="vil-btn vil-btn--gold" onClick={onSurprise}><Snowflake aria-hidden /> Surprise us</button>
          )}
          {choosing && !blocked && <button className="vil-btn" onClick={onSwap}><ArrowLeftRight aria-hidden /> Swap</button>}
          {thief && !runTo && !facingOff && <button className="vil-btn" onClick={onClear}><RotateCcw aria-hidden /> Start over</button>}
          {facingOff && <button className="vil-btn" onClick={() => setFacingOff(false)}><FastForward aria-hidden /> Skip</button>}
          {runTo && <button className="vil-btn" onClick={onArrive}><FastForward aria-hidden /> Skip</button>}
        </div>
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
