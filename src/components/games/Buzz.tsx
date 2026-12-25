import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Player } from '../../types';
import type { Side } from '../../lib/quiz';

/* Host controls shared by the buzz-in games (Trivia and Logo Showdown). */

export function BuzzIn({ playerA, playerB, onBuzz, children }: {
  playerA: Player; playerB: Player; onBuzz: (side: Side) => void;
  /** whatever else the host can do before anyone buzzes */
  children: ReactNode;
}) {
  return (
    <>
      <p className="gb-feedback">Who shouted first?</p>
      <div className="gb-winner-btns">
        <button className="btn btn-pine btn-big" onClick={() => onBuzz('A')}>{playerA.name}</button>
        {children}
        <button className="btn btn-oxblood btn-big" onClick={() => onBuzz('B')}>{playerB.name}</button>
      </div>
    </>
  );
}

export function Settled({ playerA, playerB, winner, nextLabel, onNext, onFix }: {
  playerA: Player; playerB: Player; winner: Side | null; nextLabel: string;
  onNext: () => void; onFix: (winner: Side | null) => void;
}) {
  const name = winner === 'A' ? playerA.name : playerB.name;
  return (
    <>
      <p className="gb-feedback">{winner ? `Point to ${name}!` : 'No point this time'}</p>
      <div className="gb-winner-btns">
        <button className="btn btn-gold btn-big" onClick={onNext}>{nextLabel} <ArrowRight size={24} /></button>
      </div>
      <div className="gb-fix">
        <span>Host fix: point to</span>
        {([['A', playerA.name], [null, 'Nobody'], ['B', playerB.name]] as const).map(([who, label]) => (
          <button key={label} aria-pressed={winner === who} className={winner === who ? 'on' : ''} onClick={() => onFix(who)}>{label}</button>
        ))}
      </div>
    </>
  );
}
