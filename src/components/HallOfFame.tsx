import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Download,
  Flame,
  Gamepad2,
  Gift,
  Hash,
  Pencil,
  Percent,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  TrendingDown,
  Trophy,
  X,
} from 'lucide-react';
import type { DuelRecord, Player } from '../types';
import { gameById } from '../config/games';
import { leaderboard, leaders, mostPopularGame, type PlayerStats } from '../lib/stats';
import { downloadFile, exportDuelsCSV, exportDuelsJSON } from '../lib/storage';
import Avatar from './Avatar';
import '../styles/hall.css';

interface HallOfFameProps {
  duels: DuelRecord[];
  players: Player[];
  minWinRateGames: number;
  onBack: () => void;
  onUpdateDuel: (d: DuelRecord) => void;
  onDeleteDuel: (id: string) => void;
  onResetEvent: () => void;
}

type WinnerChoice = 'challenger' | 'defender' | 'tie';
type GiftChoice = 'yes' | 'no' | 'not-recorded';

interface EditDraft {
  winner: WinnerChoice;
  gift: GiftChoice;
  scoreChallenger: string;
  scoreDefender: string;
}

const FALLBACK_PLAYER: Player = {
  id: 'unknown',
  name: 'Unknown Player',
  color: '#3E5C76',
  skin: '#F2C9A4',
  hair: '#3B2416',
  accessory: 'none',
};

const pct = (rate: number) => `${Math.round(rate * 100)}%`;
const plural = (n: number, word: string) =>
  `${n} ${word}${n === 1 ? '' : word.endsWith('s') ? 'es' : 's'}`;

export default function HallOfFame({
  duels,
  players,
  minWinRateGames,
  onBack,
  onUpdateDuel,
  onDeleteDuel,
  onResetEvent,
}: HallOfFameProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditDraft | null>(null);

  const playerById = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);
  const player = (id: string): Player => playerById.get(id) ?? { ...FALLBACK_PLAYER, id };
  const award = useMemo(
    () => leaders(duels, players, minWinRateGames),
    [duels, players, minWinRateGames],
  );
  const board = useMemo(() => leaderboard(duels, players), [duels, players]);
  const popular = useMemo(() => mostPopularGame(duels), [duels]);
  const history = useMemo(
    () => [...duels].sort((a, b) => b.sequence - a.sequence),
    [duels],
  );

  // Deterministic confetti/snow so re-renders don't reshuffle the sky.
  const flakes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: (i * 37.7 + 11) % 100,
        delay: -((i * 1.37) % 14),
        duration: 9 + ((i * 2.3) % 8),
        size: 4 + ((i * 7) % 7),
        tone: i % 4,
        drift: ((i * 53) % 90) - 45,
      })),
    [],
  );

  const startEdit = (duel: DuelRecord) => {
    setEditingId(duel.id);
    setDraft({
      winner: duel.tie
        ? 'tie'
        : duel.winnerId === duel.defenderId
          ? 'defender'
          : 'challenger',
      gift:
        duel.giftTransferred === null
          ? 'not-recorded'
          : duel.giftTransferred
            ? 'yes'
            : 'no',
      scoreChallenger: String(duel.scoreChallenger),
      scoreDefender: String(duel.scoreDefender),
    });
  };

  const saveEdit = (duel: DuelRecord) => {
    if (!draft) return;
    const tie = draft.winner === 'tie';
    onUpdateDuel({
      ...duel,
      tie,
      winnerId: tie
        ? null
        : draft.winner === 'challenger'
          ? duel.challengerId
          : duel.defenderId,
      loserId: tie
        ? null
        : draft.winner === 'challenger'
          ? duel.defenderId
          : duel.challengerId,
      giftTransferred:
        draft.gift === 'not-recorded' ? null : draft.gift === 'yes',
      scoreChallenger: Math.max(0, Math.round(Number(draft.scoreChallenger) || 0)),
      scoreDefender: Math.max(0, Math.round(Number(draft.scoreDefender) || 0)),
    });
    setEditingId(null);
    setDraft(null);
  };

  const confirmDelete = (duel: DuelRecord) => {
    const ok = window.confirm(
      `Delete duel #${duel.sequence} (${player(duel.challengerId).name} vs ${player(duel.defenderId).name})? This cannot be undone.`,
    );
    if (ok) {
      if (editingId === duel.id) {
        setEditingId(null);
        setDraft(null);
      }
      onDeleteDuel(duel.id);
    }
  };

  const confirmReset = () => {
    const ok = window.confirm(
      'Reset the whole event? Every recorded duel will be erased and the village starts fresh. Export first if you want to keep tonight\'s history.',
    );
    if (ok) onResetEvent();
  };

  const awardWinners = (stats: PlayerStats[], size: number) => (
    <div className="hof-award-people">
      {stats.map((s) => (
        <div className="hof-award-person" key={s.playerId}>
          <Avatar player={player(s.playerId)} size={size} />
          <span className="hof-award-name">{player(s.playerId).name}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="screen hof-screen">
      <div className="hof-sky" aria-hidden="true">
        <div className="hof-spotlight hof-spotlight-left" />
        <div className="hof-spotlight hof-spotlight-right" />
        {flakes.map((f, i) => (
          <span
            key={i}
            className={`hof-flake hof-flake-${f.tone}`}
            style={
              {
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                animationDelay: `${f.delay}s`,
                animationDuration: `${f.duration}s`,
                '--hof-drift': `${f.drift}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="hof-wrap">
        <div className="hof-topbar">
          <button type="button" className="btn btn-ghost btn-small" onClick={onBack}>
            <ArrowLeft size={18} /> Back to Village
          </button>
          <span className="eyebrow hof-topbar-eyebrow">Sibsmas Winter Games</span>
        </div>

        <header className="hof-header">
          <div className="hof-trophy-medallion">
            <Trophy size={54} strokeWidth={1.6} />
          </div>
          <p className="eyebrow">The Official Awards Ceremony</p>
          <h1 className="hof-title">THE SIBSMAS HALL OF FAME</h1>
          <div className="hof-ribbon" aria-hidden="true">
            <span />
            <Sparkles size={18} />
            <span />
          </div>
          <p className="hof-subtitle">
            {duels.length === 0
              ? 'Tonight\'s legends have yet to be written.'
              : `${plural(duels.length, 'duel')} fought under the village lights — here is who ruled the night.`}
          </p>
        </header>

        {duels.length === 0 ? (
          <section className="hof-empty panel">
            <Trophy size={64} strokeWidth={1.4} className="hof-empty-icon" />
            <h2>No duels yet tonight — the village awaits</h2>
            <p>
              Challenge a gift owner, win a game, and the first name will be
              carved into this hall in gold.
            </p>
            <button type="button" className="btn btn-gold btn-big" onClick={onBack}>
              <ArrowLeft size={22} /> Back to Village
            </button>
          </section>
        ) : (
          <>
            {/* ---------- Awards ---------- */}
            <section className="hof-awards" aria-label="Awards">
              {award.mostWins.length > 0 && (
                <article className="hof-award hof-award-featured">
                  <div className="hof-award-icon"><Crown size={30} /></div>
                  <p className="eyebrow">The Sibsmas Champion</p>
                  {awardWinners(award.mostWins, 104)}
                  <p className="hof-award-value">
                    {plural(award.mostWins[0].wins, 'win')}
                    {award.mostWins.length > 1 ? ' — a shared crown' : ''}
                  </p>
                </article>
              )}

              {award.mostPlayed.length > 0 && (
                <article className="hof-award">
                  <div className="hof-award-icon"><Flame size={26} /></div>
                  <p className="eyebrow">The Serial Competitor</p>
                  {awardWinners(award.mostPlayed, 72)}
                  <p className="hof-award-value">
                    {plural(award.mostPlayed[0].played, 'duel')} played
                  </p>
                </article>
              )}

              {award.bestWinRate.length > 0 && (
                <article className="hof-award">
                  <div className="hof-award-icon"><Percent size={26} /></div>
                  <p className="eyebrow">Highest Win Rate</p>
                  {awardWinners(award.bestWinRate, 72)}
                  <p className="hof-award-value">
                    {pct(award.bestWinRate[0].winRate)} · {award.bestWinRate[0].wins} of{' '}
                    {award.bestWinRate[0].played}
                  </p>
                  <p className="hof-award-note">
                    Minimum {plural(minWinRateGames, 'game')} to qualify
                  </p>
                </article>
              )}

              {award.bestChallenger.length > 0 && (
                <article className="hof-award">
                  <div className="hof-award-icon"><Swords size={26} /></div>
                  <p className="eyebrow">The Most Feared Challenger</p>
                  {awardWinners(award.bestChallenger, 72)}
                  <p className="hof-award-value">
                    {plural(award.bestChallenger[0].challengerWins, 'challenger win')}
                  </p>
                </article>
              )}

              {award.mostChallenged.length > 0 && (
                <article className="hof-award">
                  <div className="hof-award-icon"><Shield size={26} /></div>
                  <p className="eyebrow">Most Challenged</p>
                  {awardWinners(award.mostChallenged, 72)}
                  <p className="hof-award-value">
                    Defended {plural(award.mostChallenged[0].asDefender, 'time')}
                  </p>
                </article>
              )}

              {award.mostLosses.length > 0 && (
                <article className="hof-award">
                  <div className="hof-award-icon"><TrendingDown size={26} /></div>
                  <p className="eyebrow">Most Duel Losses</p>
                  {awardWinners(award.mostLosses, 72)}
                  <p className="hof-award-value">
                    {plural(award.mostLosses[0].losses, 'loss')}
                  </p>
                  <p className="hof-award-note">Brave hearts, empty hands</p>
                </article>
              )}

              {popular.length > 0 && (
                <article className="hof-award">
                  <div className="hof-award-icon"><Gamepad2 size={26} /></div>
                  <p className="eyebrow">Most Popular Game</p>
                  <div className="hof-award-games">
                    {popular.map(({ gameId }) => (
                      <span className="hof-award-game" key={gameId}>
                        {gameById(gameId).title}
                      </span>
                    ))}
                  </div>
                  <p className="hof-award-value">{plural(popular[0].count, 'duel')}</p>
                  <p className="hof-award-note">
                    {popular.map(({ gameId }) => gameById(gameId).building).join(' · ')}
                  </p>
                </article>
              )}

              <article className="hof-award">
                <div className="hof-award-icon"><Hash size={26} /></div>
                <p className="eyebrow">Total Duels Played</p>
                <p className="hof-award-big-number">{duels.length}</p>
                <p className="hof-award-value">
                  {plural(duels.filter((d) => d.giftTransferred).length, 'gift')} changed hands
                </p>
              </article>
            </section>

            {/* ---------- Leaderboard ---------- */}
            <section className="hof-section">
              <h2 className="hof-section-title">
                <Trophy size={28} /> Overall Leaderboard
              </h2>
              <div className="hof-table-wrap panel">
                <table className="hof-table">
                  <thead>
                    <tr>
                      <th scope="col">Rank</th>
                      <th scope="col">Player</th>
                      <th scope="col">Played</th>
                      <th scope="col">W–L–T</th>
                      <th scope="col">Win %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {board.map((s, i) => (
                      <tr key={s.playerId} className={i === 0 ? 'hof-row-champion' : undefined}>
                        <td>
                          <span className={`hof-rank hof-rank-${Math.min(i + 1, 4)}`}>
                            {i + 1}
                          </span>
                        </td>
                        <td>
                          <span className="hof-table-player">
                            <Avatar player={player(s.playerId)} size={48} />
                            <span>{player(s.playerId).name}</span>
                            {i === 0 && <Crown size={20} className="hof-crown" />}
                          </span>
                        </td>
                        <td>{s.played}</td>
                        <td className="hof-wlt">
                          {s.wins}–{s.losses}–{s.ties}
                        </td>
                        <td className="hof-winpct">{pct(s.winRate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ---------- Duel history ---------- */}
            <section className="hof-section">
              <h2 className="hof-section-title">
                <Swords size={28} /> Duel History
              </h2>
              <div className="hof-history">
                {history.map((duel) => {
                  const challenger = player(duel.challengerId);
                  const defender = player(duel.defenderId);
                  const editing = editingId === duel.id && draft;
                  return (
                    <article className="hof-duel panel" key={duel.id}>
                      <div className="hof-duel-main">
                        <span className="hof-duel-seq">#{duel.sequence}</span>
                        <div className="hof-duel-matchup">
                          <span className="hof-duel-side">
                            <Avatar player={challenger} size={44} />
                            <span className="hof-duel-name">
                              {challenger.name}
                              <small>Challenger</small>
                            </span>
                          </span>
                          <span className="hof-duel-score">
                            {duel.scoreChallenger} – {duel.scoreDefender}
                          </span>
                          <span className="hof-duel-side hof-duel-side-right">
                            <span className="hof-duel-name">
                              {defender.name}
                              <small>Defender</small>
                            </span>
                            <Avatar player={defender} size={44} />
                          </span>
                        </div>
                        <div className="hof-duel-meta">
                          <span className="hof-duel-game">{gameById(duel.gameId).title}</span>
                          <span
                            className={`hof-duel-result ${duel.tie ? 'hof-result-tie' : 'hof-result-win'}`}
                          >
                            {duel.tie
                              ? 'Tie'
                              : `${player(duel.winnerId ?? '').name} won`}
                          </span>
                          <span className="hof-duel-gift">
                            <Gift size={16} />
                            {duel.giftTransferred === null
                              ? 'Gift: not recorded'
                              : duel.giftTransferred
                                ? 'Gift transferred: yes'
                                : 'Gift transferred: no'}
                          </span>
                        </div>
                        <div className="hof-duel-actions">
                          <button
                            type="button"
                            className="btn btn-pine btn-small"
                            onClick={() => (editing ? setEditingId(null) : startEdit(duel))}
                          >
                            <Pencil size={16} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-small hof-delete-btn"
                            onClick={() => confirmDelete(duel)}
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        </div>
                      </div>

                      {editing && (
                        <div className="hof-edit">
                          <label className="hof-edit-field">
                            <span>Winner</span>
                            <select
                              value={draft.winner}
                              onChange={(e) =>
                                setDraft({ ...draft, winner: e.target.value as WinnerChoice })
                              }
                            >
                              <option value="challenger">{challenger.name} (challenger)</option>
                              <option value="defender">{defender.name} (defender)</option>
                              <option value="tie">Tie</option>
                            </select>
                          </label>
                          <label className="hof-edit-field">
                            <span>Gift transferred</span>
                            <select
                              value={draft.gift}
                              onChange={(e) =>
                                setDraft({ ...draft, gift: e.target.value as GiftChoice })
                              }
                            >
                              <option value="yes">Yes</option>
                              <option value="no">No</option>
                              <option value="not-recorded">Not recorded</option>
                            </select>
                          </label>
                          <label className="hof-edit-field hof-edit-score">
                            <span>{challenger.name} score</span>
                            <input
                              type="number"
                              min={0}
                              value={draft.scoreChallenger}
                              onChange={(e) =>
                                setDraft({ ...draft, scoreChallenger: e.target.value })
                              }
                            />
                          </label>
                          <label className="hof-edit-field hof-edit-score">
                            <span>{defender.name} score</span>
                            <input
                              type="number"
                              min={0}
                              value={draft.scoreDefender}
                              onChange={(e) =>
                                setDraft({ ...draft, scoreDefender: e.target.value })
                              }
                            />
                          </label>
                          <div className="hof-edit-actions">
                            <button
                              type="button"
                              className="btn btn-gold btn-small"
                              onClick={() => saveEdit(duel)}
                            >
                              <Check size={16} /> Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-small hof-cancel-btn"
                              onClick={() => {
                                setEditingId(null);
                                setDraft(null);
                              }}
                            >
                              <X size={16} /> Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ---------- Host controls ---------- */}
            <section className="hof-controls">
              <p className="eyebrow">Host Controls</p>
              <div className="host-row">
                <button
                  type="button"
                  className="btn btn-pine"
                  onClick={() =>
                    downloadFile(
                      'sibsmas-duels.json',
                      exportDuelsJSON(duels),
                      'application/json',
                    )
                  }
                >
                  <Download size={18} /> Export JSON
                </button>
                <button
                  type="button"
                  className="btn btn-pine"
                  onClick={() =>
                    downloadFile(
                      'sibsmas-duels.csv',
                      exportDuelsCSV(duels, players),
                      'text/csv',
                    )
                  }
                >
                  <Download size={18} /> Export CSV
                </button>
                <button
                  type="button"
                  className="btn btn-oxblood hof-reset-btn"
                  onClick={confirmReset}
                >
                  <RotateCcw size={18} /> Reset Event
                </button>
              </div>
              <p className="hof-controls-note">
                Resetting erases every duel from tonight. Export first to keep the record.
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
