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

/** A small full-body townsperson. Origin is the ground between their boots. */
export default function Villager({ player, x, y, index }: { player: Player; x: number; y: number; index: number }) {
  const label = Math.max(56, player.name.length * 10.5 + 20);
  const wave = index % 3 === 1;
  return (
    <g transform={`translate(${x} ${y})`} role="img" aria-label={player.name}>
      <ellipse cx="0" cy="0" rx="34" ry="9" fill="#3A3F78" opacity="0.28" />
      <g transform="scale(0.88)"><g className="vil-bob" style={{ animationDelay: `${index * -0.43}s` }}>
        <Figure player={player} wave={wave} />
      </g></g>
      <rect x={-label / 2} y="5" width={label} height="23" rx="11.5" fill="#FFF9EC" />
      <text x="0" y="22" textAnchor="middle" className="vil-name">{player.name}</text>
    </g>
  );
}
