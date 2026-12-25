import { forwardRef, type CSSProperties, type KeyboardEvent } from 'react';
import type { AvatarArt, Player } from '../../types';
import { AvatarBun, AvatarHead } from '../Avatar';

/** Full-body art, scaled by the person's height so everyone matches on the street. */
function ArtFigure({ src, art }: { src: string; art: AvatarArt }) {
  const s = 140 / (art.bottom - art.top);
  return <image href={src} x={-art.feetX * s} y={3 - art.bottom * s} width={art.width * s} height={art.height * s} />;
}

function Figure({ player, wave }: { player: Player; wave: boolean }) {
  return (
    <>
        {player.avatar && player.art ? (
          <ArtFigure src={player.avatar} art={player.art} />
        ) : player.avatar ? (
          <image href={player.avatar} x="-36" y="-136" width="72" height="138" preserveAspectRatio="xMidYMax meet" />
        ) : (
          <g transform="translate(-49.2 -137) scale(0.82)">
            <AvatarBun player={player} />
            {/* boots and legs */}
            <g fill="#3B2A35">
              <rect x="42" y="134" width="14" height="24" rx="5" />
              <rect x="64" y="134" width="14" height="24" rx="5" />
              <rect x="37" y="152" width="20" height="14" rx="7" />
              <rect x="63" y="152" width="20" height="14" rx="7" />
            </g>
            {/* arms, one waving on some villagers */}
            <g stroke={player.color} strokeWidth="15" strokeLinecap="round" fill="none">
              <path d="M39 99 Q28 110 29 124" />
              <path d={wave ? 'M81 99 Q98 96 101 80' : 'M81 99 Q92 110 91 124'} />
            </g>
            <g fill="#F7F5EF">
              <circle cx="29" cy="129" r="8" />
              <circle cx={wave ? 102 : 91} cy={wave ? 74 : 129} r="8" />
            </g>
            {/* puffy coat */}
            <path d="M40 90 Q60 80 80 90 Q92 116 88 139 Q60 149 32 139 Q28 116 40 90 Z" fill={player.color} />
            <path d="M66 86 Q92 96 88 139 Q78 143 70 144 Q82 112 66 86 Z" fill="#1B1638" opacity="0.18" />
            <path d="M32 134 Q60 146 88 134 L88 142 Q60 153 32 142 Z" fill="#F7F5EF" />
            <g fill="#F2C14E">
              <circle cx="60" cy="106" r="3" />
              <circle cx="60" cy="119" r="3" />
            </g>
            <AvatarHead player={player} />
          </g>
        )}
    </>
  );
}

/** The same character standing on their own, for big moments. Sized by CSS. */
export function FullBody({ player, wave = false }: { player: Player; wave?: boolean }) {
  return (
    <svg className="full-body" viewBox="-62 -150 124 160" role="img" aria-label={player.name}>
      <ellipse cx="0" cy="0" rx="38" ry="8" fill="#2B2358" opacity="0.25" />
      <Figure player={player} wave={wave} />
    </svg>
  );
}

export type Pose = { x: number; y: number; s: number; faded?: boolean };
export type Role = 'thief' | 'owner';

const CLOSE_UP = 2.5;

/** A much bigger copy of whoever is pointed at. Drawn last, so nobody stands in front of it. */
export function CloseUp({ player, index, pose }: { player: Player; index: number; pose: Pose }) {
  return (
    <g aria-hidden="true" className="vil-closeup" transform={`translate(${pose.x} ${pose.y}) scale(${CLOSE_UP})`}>
      <g className="vil-closeup-pop" style={{ '--from': pose.s / CLOSE_UP } as CSSProperties}>
        <g transform="scale(0.88)"><Figure player={player} wave={index % 3 === 1} /></g>
      </g>
    </g>
  );
}

/** A small full-body townsperson. Origin is the ground between their boots. */
const Villager = forwardRef<SVGGElement, {
  player: Player; index: number; pose: Pose; dim: number; role: Role | null; running: boolean; action?: string; onPick?: () => void;
  enlarged: boolean; onPoint: (on: boolean) => void;
}>(function Villager({ player, index, pose, dim, role, running, action, onPick, enlarged, onPoint }, ref) {
  const label = Math.max(56, player.name.length * 10.5 + 20);
  const wave = index % 3 === 1;
  const pick = onPick && {
    role: 'button', tabIndex: 0, onClick: onPick,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      onPick();
    },
  };
  return (
    <g ref={ref} role="img" {...pick} aria-label={action ?? player.name}
      onMouseEnter={() => onPoint(true)} onMouseLeave={() => onPoint(false)}
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onPoint(true); }} onBlur={() => onPoint(false)}
      className={`vil-person${onPick ? ' vil-person--pick' : ''}${role ? ` vil-person--${role}` : ''}${running ? ' vil-person--run' : ''}${enlarged ? ' vil-person--big' : ''}`}
      style={{ transform: `translate(${pose.x}px, ${pose.y}px) scale(${pose.s})`, opacity: pose.faded ? dim : 1 }}>
      <rect x="-38" y="-132" width="76" height="162" fill="transparent" />
      <ellipse className="vil-person-spot" cx="0" cy="0" rx="34" ry="9" />
      <g className="vil-person-hop"><g transform="scale(0.88)"><g className="vil-bob" style={{ animationDelay: `${index * -0.43}s` }}>
        <Figure player={player} wave={wave} />
      </g></g></g>
      <g className="vil-person-tag">
        <rect x={-label / 2} y="5" width={label} height="23" rx="11.5" className="vil-name-bg" />
        <text x="0" y="22" textAnchor="middle" className="vil-name">{player.name}</text>
        {role && <text x="0" y="44" textAnchor="middle" className="vil-role">{role === 'thief' ? 'Thief' : 'Gift owner'}</text>}
      </g>
    </g>
  );
});

export default Villager;
