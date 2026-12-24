import { useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Crown, Snowflake, Swords } from 'lucide-react';
import type { GameId, Player } from '../types';
import { PLAYERS } from '../config/players';
import { gameById } from '../config/games';
import Avatar from './Avatar';
import { FullBody } from './village/Villager';
import '../styles/matchup.css';

type Slot = 'challenger' | 'defender';

const SLOT_LABEL: Record<Slot, string> = {
  challenger: 'Challenger',
  defender: 'Defender / Gift Owner',
};

export default function MatchupSelect({
  gameId,
  onConfirm,
  onBack,
}: {
  gameId: GameId;
  onConfirm: (challengerId: string, defenderId: string) => void;
  onBack: () => void;
}) {
  const game = gameById(gameId);
  const [challengerId, setChallengerId] = useState<string | null>(null);
  const [defenderId, setDefenderId] = useState<string | null>(null);
  const [active, setActive] = useState<Slot>('challenger');

  const byId = (id: string | null): Player | null =>
    id ? PLAYERS.find((p) => p.id === id) ?? null : null;
  const challenger = byId(challengerId);
  const defender = byId(defenderId);
  const ready = Boolean(challengerId && defenderId);

  const pick = (player: Player) => {
    const other: Slot = active === 'challenger' ? 'defender' : 'challenger';
    const activeId = active === 'challenger' ? challengerId : defenderId;
    const otherId = other === 'challenger' ? challengerId : defenderId;

    let nextChallenger = challengerId;
    let nextDefender = defenderId;
    const setSlot = (slot: Slot, id: string | null) => {
      if (slot === 'challenger') nextChallenger = id;
      else nextDefender = id;
    };

    if (player.id === activeId) {
      // Tapping the person already in the active slot clears it.
      setSlot(active, null);
    } else if (player.id === otherId) {
      // Already in the other slot: swap the two slots' occupants, so the
      // same person can never end up on both sides.
      setSlot(active, player.id);
      setSlot(other, activeId);
    } else {
      setSlot(active, player.id);
    }

    setChallengerId(nextChallenger);
    setDefenderId(nextDefender);

    // Auto-advance to whichever slot is still empty.
    if (active === 'challenger' && nextChallenger && !nextDefender) setActive('defender');
    else if (active === 'defender' && nextDefender && !nextChallenger) setActive('challenger');
  };

  const swapRoles = () => {
    setChallengerId(defenderId);
    setDefenderId(challengerId);
  };

  const hint = ready
    ? 'Both contenders are set. Shake the snow globe when you are ready, host.'
    : `Now choosing: the ${active === 'challenger' ? 'Challenger' : 'Defender / Gift Owner'}`;

  const renderSlot = (slot: Slot, player: Player | null) => (
    <button
      type="button"
      className={`mu-slot${active === slot ? ' mu-slot--active' : ''}${player ? ' mu-slot--filled' : ''}`}
      onClick={() => setActive(slot)}
      aria-pressed={active === slot}
      aria-label={`${SLOT_LABEL[slot]} slot${player ? `: ${player.name}` : ': empty'}. Click to choose.`}
      style={player ? ({ ['--pc' as string]: player.color } as React.CSSProperties) : undefined}
    >
      <span className="mu-slot-role">
        {slot === 'challenger' ? <Swords size={16} aria-hidden /> : <Crown size={16} aria-hidden />}
        {SLOT_LABEL[slot]}
      </span>
      {player ? (
        <>
          <FullBody player={player} wave={slot === 'challenger'} />
          <span className="mu-slot-name">{player.name}</span>
        </>
      ) : (
        <>
          <span className="mu-slot-empty" aria-hidden>
            <span className="mu-slot-empty-mark">?</span>
          </span>
          <span className="mu-slot-name mu-slot-name--empty">
            {active === slot ? 'Pick a player below' : 'Awaiting a contender'}
          </span>
        </>
      )}
      {active === slot && <span className="mu-slot-choosing">Choosing now</span>}
    </button>
  );

  return (
    <section className="screen mu-screen" style={{ ['--accent' as string]: game.accent } as React.CSSProperties}>
      <button type="button" className="btn btn-ghost btn-small mu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden /> Back
      </button>

      <header className="mu-head">
        <p className="eyebrow">{game.building}</p>
        <h1 className="mu-title">{game.title}</h1>
        <p className="mu-tagline">{game.tagline}</p>
        <p className="mu-hint" aria-live="polite">
          {hint}
        </p>
      </header>

      <div className="mu-slots">
        {renderSlot('challenger', challenger)}
        <div className="mu-vs" aria-hidden>
          VS.
        </div>
        {renderSlot('defender', defender)}
      </div>

      <div className="mu-grid" role="group" aria-label="Choose a player">
        {PLAYERS.map((player) => {
          const role: Slot | null =
            player.id === challengerId ? 'challenger' : player.id === defenderId ? 'defender' : null;
          return (
            <button
              key={player.id}
              type="button"
              className={`mu-card${role ? ` mu-card--${role}` : ''}${role === active ? ' mu-card--active' : ''}`}
              onClick={() => pick(player)}
              aria-pressed={role !== null}
              aria-label={
                role
                  ? `${player.name}, currently the ${SLOT_LABEL[role]}`
                  : `Choose ${player.name} as the ${SLOT_LABEL[active]}`
              }
              style={{ ['--pc' as string]: player.color } as React.CSSProperties}
            >
              <Avatar player={player} size={80} />
              <span className="mu-card-name">{player.name}</span>
              {role && (
                <span className={`mu-card-badge mu-card-badge--${role}`}>
                  {role === 'challenger' ? 'Challenger' : 'Defender'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <footer className="mu-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={swapRoles}
          disabled={!challengerId && !defenderId}
        >
          <ArrowLeftRight size={18} aria-hidden /> Swap roles
        </button>
        <button
          type="button"
          className="btn btn-gold btn-big mu-confirm"
          disabled={!ready}
          onClick={() => {
            if (challengerId && defenderId) onConfirm(challengerId, defenderId);
          }}
        >
          <Snowflake size={22} aria-hidden /> Shake the Snow Globe
        </button>
      </footer>
    </section>
  );
}
