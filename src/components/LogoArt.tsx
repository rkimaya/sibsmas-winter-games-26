import type { CSSProperties } from 'react';
import type { LogoClue } from '../data/logo';

const FILES = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/logos/*.{svg,png,jpg}', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.replace(/^.*\/|\.\w+$/g, ''), url]),
);

/** How close each step looks, from a sliver to the whole logo. */
export const ZOOMS = [7, 4, 2.2, 1];

/** A logo filling its parent. Leave out `alt` while the answer is secret. */
export default function LogoArt({ clue, zoom = 1, alt = 'Mystery logo' }: { clue: LogoClue; zoom?: number; alt?: string }) {
  // Keeps the same number of steps, but squeezed under the clue's own limit.
  const scale = clue.closest ? 1 + ((zoom - 1) * (clue.closest - 1)) / (ZOOMS[0] - 1) : zoom;
  const [x, y] = zoom > 1 ? clue.focus : [0.5, 0.5];
  return (
    <div className="logo-art" style={{ background: clue.bg }}>
      <img src={FILES[clue.id]} alt={alt} style={{
        '--ratio': clue.ratio ?? 1, '--zoom': scale, transform: `translate(${-x * 100}%, ${-y * 100}%)`,
      } as CSSProperties} />
    </div>
  );
}
