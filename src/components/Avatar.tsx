import { useId } from 'react';
import type { Player } from '../types';
import '../styles/matchup.css';

/**
 * Avatar — a player's face everywhere in the show.
 * If player.avatar is set, that caricature image is shown, cropped to the
 * face, in a round gold frame. Otherwise a charming illustrated SVG character is drawn from the
 * player's color / skin / hair / accessory, with a hairstyle and sweater
 * pattern derived deterministically from their id so their identity stays
 * consistent across every screen.
 */

function hashOf(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** 0 sweep · 1 bun · 2 curls · 3 long sides */
const hairStyleOf = (player: Player) => hashOf(player.id + player.name) % 4;

/** Hair bun; drawn before the body because it sits behind the head. */
export function AvatarBun({ player }: { player: Player }) {
  if (hairStyleOf(player) !== 1) return null;
  return <circle cx="60" cy="25" r="10.5" fill={player.hair} />;
}

/** Neck, face, hair and accessory in the avatar's 120x120 space (SVG only). */
export function AvatarHead({ player }: { player: Player }) {
  const { skin, hair, accessory } = player;
  const hairStyle = hairStyleOf(player);
  const freckles = Math.floor(hashOf(player.id + player.name) / 16) % 2 === 0;

  const hairCap = (
    <path
      d="M33 55 C31 35 45 26.5 60 26.5 C75 26.5 89 35 87 55 C81 42 71 39.5 60 41.5 C48 43.5 38 45.5 33 55 Z"
      fill={hair}
    />
  );

  return (
    <g>
          {/* neck + ears + head */}
          <rect x="52" y="72" width="16" height="17" rx="6" fill={skin} />
          <rect x="52" y="72" width="16" height="9" rx="4.5" fill="#000000" opacity="0.1" />
          <circle cx="33.5" cy="58" r="6.5" fill={skin} />
          <circle cx="86.5" cy="58" r="6.5" fill={skin} />
          <ellipse cx="60" cy="56" rx="26.5" ry="28" fill={skin} />

          {/* long side hair */}
          {hairStyle === 3 && (
            <g fill={hair}>
              <rect x="29" y="42" width="11" height="46" rx="5.5" />
              <rect x="80" y="42" width="11" height="46" rx="5.5" />
            </g>
          )}

          {/* hair on top */}
          {hairStyle === 2 ? (
            <g fill={hair}>
              <circle cx="38" cy="42" r="9" />
              <circle cx="48" cy="33" r="10" />
              <circle cx="60" cy="30" r="10.5" />
              <circle cx="72" cy="33" r="10" />
              <circle cx="82" cy="42" r="9" />
              <circle cx="33" cy="54" r="7" />
              <circle cx="87" cy="54" r="7" />
            </g>
          ) : (
            hairCap
          )}
          {hairStyle === 1 && <circle cx="60" cy="25" r="4" fill="#C6A15B" />}

          {/* face */}
          <g stroke={hair} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85">
            <path d="M44.5 50.5 Q50 47.8 55.5 50.3" />
            <path d="M64.5 50.3 Q70 47.8 75.5 50.5" />
          </g>
          <circle cx="50" cy="57.5" r="2.9" fill="#2A2118" />
          <circle cx="70" cy="57.5" r="2.9" fill="#2A2118" />
          <circle cx="51" cy="56.4" r="0.95" fill="#FFFFFF" />
          <circle cx="71" cy="56.4" r="0.95" fill="#FFFFFF" />
          <path
            d="M60 60.5 Q62.2 63.5 60 65.2"
            stroke="#B07A5A"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
          <ellipse cx="43" cy="66.5" rx="6" ry="3.6" fill="#E88B7D" opacity="0.55" />
          <ellipse cx="77" cy="66.5" rx="6" ry="3.6" fill="#E88B7D" opacity="0.55" />
          {freckles && (
            <g fill="#B07A5A" opacity="0.65">
              <circle cx="46" cy="63" r="0.9" />
              <circle cx="50" cy="64.4" r="0.9" />
              <circle cx="70" cy="64.4" r="0.9" />
              <circle cx="74" cy="63" r="0.9" />
            </g>
          )}
          <path
            d="M50.5 68.5 Q60 76.5 69.5 68.5"
            stroke="#8A4B3A"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* accessories */}
          {accessory === 'hat' && (
            <g>
              <path
                d="M35 41 Q43 13 71 11 Q89 10 95 25 Q85 22.5 78.5 29 Q84 33 86.5 40 Q60 31.5 35 41 Z"
                fill="#722D39"
              />
              <path
                d="M35 41 Q43 13 71 11 Q80 10.6 87 16 Q66 17 52 30 Q42 38 38 41.5 Z"
                fill="#8E3B49"
                opacity="0.8"
              />
              <circle cx="95" cy="27" r="7" fill="#F7F5EF" />
              <rect x="31.5" y="35.5" width="57" height="11.5" rx="5.75" fill="#F7F5EF" transform="rotate(-2 60 41)" />
            </g>
          )}

          {accessory === 'scarf' && (
            <g>
              <rect x="67" y="90" width="13.5" height="25" rx="5" fill="#E9DFC9" />
              <g stroke="#C6A15B" strokeWidth="2.4">
                <path d="M67.5 99 L80 99" />
                <path d="M67.5 106 L80 106" />
              </g>
              <g stroke="#C6A15B" strokeWidth="1.6" strokeLinecap="round">
                <path d="M70 115 L70 119" />
                <path d="M74 115.5 L74 119.5" />
                <path d="M78 115 L78 119" />
              </g>
              <rect x="37.5" y="79" width="45" height="14" rx="7" fill="#E9DFC9" />
              <g stroke="#722D39" strokeWidth="3" opacity="0.85">
                <path d="M47 80 L47 92" />
                <path d="M60 79.5 L60 92.5" />
                <path d="M73 80 L73 92" />
              </g>
              <rect x="37.5" y="79" width="45" height="5" rx="2.5" fill="#FFFFFF" opacity="0.45" />
            </g>
          )}

          {accessory === 'earmuffs' && (
            <g>
              <path
                d="M33 54 C34 28 86 28 87 54"
                stroke="#722D39"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="32.5" cy="57" r="10.5" fill="#722D39" />
              <circle cx="87.5" cy="57" r="10.5" fill="#722D39" />
              <circle cx="32.5" cy="57" r="6" fill="#E9DFC9" />
              <circle cx="87.5" cy="57" r="6" fill="#E9DFC9" />
              <circle cx="32.5" cy="57" r="2.4" fill="#C6A15B" />
              <circle cx="87.5" cy="57" r="2.4" fill="#C6A15B" />
            </g>
          )}

          {accessory === 'bow' && (
            <g transform="rotate(14 82 33)">
              <ellipse cx="72.5" cy="33" rx="9.5" ry="6" fill="#C6A15B" transform="rotate(-24 72.5 33)" />
              <ellipse cx="91.5" cy="33" rx="9.5" ry="6" fill="#C6A15B" transform="rotate(24 91.5 33)" />
              <ellipse cx="72.5" cy="33" rx="5" ry="3" fill="#E3C078" transform="rotate(-24 72.5 33)" />
              <ellipse cx="91.5" cy="33" rx="5" ry="3" fill="#E3C078" transform="rotate(24 91.5 33)" />
              <circle cx="82" cy="33" r="4.2" fill="#722D39" />
            </g>
          )}

          {accessory === 'glasses' && (
            <g stroke="#8A6A2F" strokeWidth="2.6" fill="#FFFFFF" fillOpacity="0.1">
              <circle cx="50" cy="57.5" r="9.5" />
              <circle cx="70" cy="57.5" r="9.5" />
              <path d="M59.5 54.5 Q60 52.8 60.5 54.5" fill="none" strokeLinecap="round" />
              <path d="M40.8 55 L34 52.5" fill="none" strokeLinecap="round" />
              <path d="M79.2 55 L86 52.5" fill="none" strokeLinecap="round" />
            </g>
          )}

          {accessory === 'none' && (
            <path
              d="M84 30 l1.9 4.4 4.8.5 -3.6 3.2 1 4.7 -4.1-2.4 -4.1 2.4 1-4.7 -3.6-3.2 4.8-.5 Z"
              fill="#C6A15B"
              stroke="#8A6A2F"
              strokeWidth="0.8"
            />
          )}
    </g>
  );
}

export default function Avatar({ player, size = 96 }: { player: Player; size?: number }) {
  const rem = `${size / 16}rem`; // grows with the screen, like the text
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const frameId = `av-frame-${uid}`;
  const bodyId = `av-body-${uid}`;
  const bgId = `av-bg-${uid}`;

  if (player.avatar) {
    const { art } = player;
    const pct = (n: number) => `${(n / art!.face.size) * 100}%`;
    const crop = art && {
      width: pct(art.width),
      left: pct(art.face.size / 2 - art.face.x),
      top: pct(art.face.size / 2 - art.face.y),
    };
    return (
      <div
        className="av-root av-root--img"
        style={{ width: rem, height: rem, ['--pc' as string]: player.color }}
        role="img"
        aria-label={player.name}
      >
        <img className="av-img" style={crop} src={player.avatar} alt={player.name} draggable={false} />
      </div>
    );
  }

  const h = hashOf(player.id + player.name);
  const pattern = Math.floor(h / 4) % 4; // sweater pattern
  const { color } = player;

  return (
    <div
      className="av-root"
      style={{ width: rem, height: rem, ['--pc' as string]: color }}
      role="img"
      aria-label={player.name}
    >
      <svg className="av-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={frameId}>
            <circle cx="60" cy="60" r="57" />
          </clipPath>
          <clipPath id={bodyId}>
            <path d="M20 120 C22 95 37 85 60 85 C83 85 98 95 100 120 Z" />
          </clipPath>
          <radialGradient id={bgId} cx="50%" cy="34%" r="80%">
            <stop offset="0%" stopColor="#F3EAD2" />
            <stop offset="55%" stopColor="#CFDFE2" />
            <stop offset="100%" stopColor="#9FBCC4" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${frameId})`}>
          {/* winter backdrop */}
          <circle cx="60" cy="60" r="57" fill={`url(#${bgId})`} />
          <circle cx="60" cy="60" r="57" fill={color} opacity="0.14" />
          <g fill="#244735" opacity="0.35">
            <path d="M8 96 L18 66 L28 96 Z" />
            <path d="M92 96 L102 64 L112 96 Z" />
          </g>
          <ellipse cx="60" cy="122" rx="66" ry="26" fill="#F7F5EF" />
          <g fill="#FFFFFF" opacity="0.9">
            <circle cx="24" cy="30" r="1.8" />
            <circle cx="96" cy="24" r="1.5" />
            <circle cx="104" cy="46" r="1.8" />
            <circle cx="16" cy="52" r="1.4" />
            <circle cx="84" cy="14" r="1.3" />
          </g>

          <AvatarBun player={player} />

          {/* outfit */}
          <path d="M20 120 C22 95 37 85 60 85 C83 85 98 95 100 120 Z" fill={color} />
          <g clipPath={`url(#${bodyId})`}>
            {pattern === 0 && (
              <g>
                <rect x="16" y="102" width="88" height="5" fill="#C6A15B" opacity="0.85" />
                <rect x="16" y="111" width="88" height="3.5" fill="#E9DFC9" opacity="0.8" />
              </g>
            )}
            {pattern === 1 && (
              <g fill="#E9DFC9" opacity="0.55">
                <path d="M38 104 l7 8 l-7 8 l-7 -8 Z" />
                <path d="M60 104 l7 8 l-7 8 l-7 -8 Z" />
                <path d="M82 104 l7 8 l-7 8 l-7 -8 Z" />
              </g>
            )}
            {pattern === 2 && (
              <g fill="#F7F5EF" opacity="0.75">
                <circle cx="36" cy="104" r="2.6" />
                <circle cx="52" cy="112" r="2.6" />
                <circle cx="68" cy="104" r="2.6" />
                <circle cx="84" cy="112" r="2.6" />
                <circle cx="60" cy="98" r="2.2" />
              </g>
            )}
            {pattern === 3 && (
              <g>
                <rect x="58.4" y="88" width="3.2" height="34" fill="#2A2118" opacity="0.25" />
                <circle cx="60" cy="100" r="2.1" fill="#C6A15B" />
                <circle cx="60" cy="109" r="2.1" fill="#C6A15B" />
                <circle cx="60" cy="118" r="2.1" fill="#C6A15B" />
              </g>
            )}
            {/* soft shading at the shoulders */}
            <ellipse cx="60" cy="126" rx="46" ry="18" fill="#000000" opacity="0.12" />
          </g>
          {/* sweater collar */}
          <path d="M47 86.5 L60 97 L73 86.5 L68.5 83.5 L60 90.5 L51.5 83.5 Z" fill="#E9DFC9" />

          <AvatarHead player={player} />
        </g>

        {/* gold frame */}
        <circle cx="60" cy="60" r="57" fill="none" stroke="#C6A15B" strokeWidth="3.4" />
        <circle cx="60" cy="60" r="53.6" fill="none" stroke="#F7F5EF" strokeWidth="1.2" opacity="0.65" />
      </svg>
    </div>
  );
}
