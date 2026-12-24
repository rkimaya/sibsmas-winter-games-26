import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX, Home, Trophy, Settings as SettingsIcon, Gift, Check, Sparkles, ArrowLeft, Play } from 'lucide-react';
import type { DuelRecord, GameId, GameResult, Settings } from './types';
import { PLAYERS } from './config/players';
import { gameById } from './config/games';
import { loadDuels, saveDuels, loadSettings, saveSettings } from './lib/storage';
import { setMuted, playFanfare, playChime } from './lib/sound';
import Village from './components/Village';
import MatchupSelect from './components/MatchupSelect';
import SnowGlobe from './components/SnowGlobe';
import Room from './components/village/Room';
import { ShopPortrait } from './components/village/Shops';
import { FullBody } from './components/village/Villager';
import HallOfFame from './components/HallOfFame';
import LogoShowdown from './components/games/LogoShowdown';
import SpellingBee from './components/games/SpellingBee';
import GuessPrice from './components/games/GuessPrice';
import SingIt from './components/games/SingIt';
import SurveySays from './components/games/SurveySays';
import TriviaShowdown from './components/games/TriviaShowdown';
import './styles/app.css';

type Screen = 'village' | 'intro' | 'select' | 'globe' | 'game' | 'winner' | 'hall';

const playerById = (id: string) => PLAYERS.find((p) => p.id === id)!;
const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `duel-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export default function App() {
  const [screen, setScreen] = useState<Screen>('village');
  const [gameId, setGameId] = useState<GameId>('logo');
  const [challengerId, setChallengerId] = useState<string | null>(null);
  const [defenderId, setDefenderId] = useState<string | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [giftTransferred, setGiftTransferred] = useState<boolean | null>(null);
  const [recorded, setRecorded] = useState(false);
  const [duels, setDuels] = useState<DuelRecord[]>(() => loadDuels());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => { saveDuels(duels); }, [duels]);
  useEffect(() => { saveSettings(settings); setMuted(settings.muted); }, [settings]);

  const game = gameById(gameId);
  const challenger = challengerId ? playerById(challengerId) : null;
  const defender = defenderId ? playerById(defenderId) : null;
  const winner = result?.winnerId ? playerById(result.winnerId) : null;

  const confetti = useMemo(
    () => Array.from({ length: 90 }, (_, i) => ({
      left: (i * 37) % 100, delay: (i % 18) * 0.14, dur: 2.6 + (i % 7) * 0.35,
      color: ['#FFC94A', '#FF6B63', '#3FC5A3', '#8DC9F5', '#B79BFF'][i % 5],
      rot: (i * 53) % 360, round: i % 3 === 0,
    })), [screen === 'winner']);

  const goVillage = (confirmLeave = false) => {
    if (confirmLeave && !window.confirm('Leave this duel? Unrecorded progress will be lost.')) return;
    setScreen('village'); setResult(null); setRecorded(false); setGiftTransferred(null);
  };

  const recordDuel = () => {
    if (recorded || !result || !challengerId || !defenderId) return;
    const loserId = result.tie || !result.winnerId ? null
      : result.winnerId === challengerId ? defenderId : challengerId;
    const duel: DuelRecord = {
      id: uid(), challengerId, defenderId, gameId,
      winnerId: result.tie ? null : result.winnerId, loserId, tie: result.tie,
      scoreChallenger: result.scoreA, scoreDefender: result.scoreB,
      giftTransferred, timestamp: new Date().toISOString(), sequence: duels.length + 1,
    };
    setDuels((d) => [...d, duel]);
    setRecorded(true);
    playChime();
  };

  const GameComponent = {
    logo: LogoShowdown, spelling: SpellingBee, price: GuessPrice,
    sing: SingIt, survey: SurveySays, trivia: TriviaShowdown,
  }[gameId];

  return (
    <div className={`app ${settings.reducedMotion ? 'reduced-motion' : ''}`}>
      {screen !== 'village' && <Room key={screen === 'hall' ? 'hall' : gameId} id={screen === 'hall' ? 'hall' : gameId} />}
      <div className="toolbar">
        {screen !== 'village' && (
          <button className="tool-btn" onClick={() => goVillage(screen === 'game' || (screen === 'winner' && !recorded))}>
            <Home size={16} /> Village
          </button>
        )}
        {screen !== 'hall' && screen !== 'village' && (
          <button className="tool-btn" onClick={() => setScreen('hall')}><Trophy size={16} /> Hall of Fame</button>
        )}
        <button className="tool-btn" aria-label={settings.muted ? 'Unmute' : 'Mute'}
          onClick={() => setSettings((s) => ({ ...s, muted: !s.muted }))}>
          {settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button className="tool-btn" aria-label="Settings" onClick={() => setShowSettings((v) => !v)}>
          <SettingsIcon size={16} />
        </button>
      </div>

      {showSettings && (
        <div className="settings-pop panel">
          <h3>Host Settings</h3>
          <label>
            Min. games for win-rate award
            <input type="number" min={1} max={20} value={settings.minWinRateGames}
              onChange={(e) => setSettings((s) => ({ ...s, minWinRateGames: Math.max(1, Number(e.target.value) || 1) }))} />
          </label>
          <label className="check">
            <input type="checkbox" checked={settings.reducedMotion}
              onChange={(e) => setSettings((s) => ({ ...s, reducedMotion: e.target.checked }))} />
            Reduced motion
          </label>
          <label className="check">
            <input type="checkbox" checked={settings.muted}
              onChange={(e) => setSettings((s) => ({ ...s, muted: e.target.checked }))} />
            Mute sounds
          </label>
          <p className="settings-note">Roster &amp; avatars: edit <code>src/config/players.ts</code>. Results save automatically in this browser.</p>
          <button className="btn btn-pine btn-small" onClick={() => setShowSettings(false)}>Done</button>
        </div>
      )}

      {screen === 'village' && (
        <Village duelCount={duels.length}
          onSelect={(id) => { setGameId(id); setScreen('intro'); }}
          onHallOfFame={() => setScreen('hall')} />
      )}

      {screen === 'intro' && (
        <div className="screen intro" style={{ ['--accent' as string]: game.accent }}>
          <div className="intro-card panel">
            <ShopPortrait id={gameId} />
            <div className="eyebrow">{game.building}</div>
            <h1>{game.title}</h1>
            <p className="intro-tagline">{game.tagline}</p>
            <p className="intro-desc">{game.description}</p>
            <div className="host-row">
              <button className="btn btn-ghost dark" onClick={() => goVillage()}><ArrowLeft size={18} /> Village</button>
              <button className="btn btn-gold btn-big" onClick={() => setScreen('select')}>
                <Play size={22} /> Start Challenge
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'select' && (
        <MatchupSelect gameId={gameId} onBack={() => setScreen('intro')}
          onConfirm={(c, d) => { setChallengerId(c); setDefenderId(d); setScreen('globe'); }} />
      )}

      {screen === 'globe' && challenger && defender && (
        <SnowGlobe playerA={challenger} playerB={defender} gameId={gameId}
          reducedMotion={settings.reducedMotion}
          onBack={() => setScreen('select')} onPlay={() => setScreen('game')} />
      )}

      {screen === 'game' && challenger && defender && (
        <div className="screen game-screen" style={{ ['--accent' as string]: game.accent }}>
          <GameComponent playerA={challenger} playerB={defender}
            onExit={() => goVillage(true)}
            onFinish={(r) => { setResult(r); setRecorded(false); setGiftTransferred(null); setScreen('winner'); playFanfare(); }} />
        </div>
      )}

      {screen === 'winner' && result && challenger && defender && (
        <div className="screen winner">
          <div className="confetti" aria-hidden>
            {confetti.map((c, i) => (
              <span key={i} style={{ left: `${c.left}%`, animationDelay: `${c.delay}s`,
                animationDuration: `${c.dur}s`, background: c.color,
                borderRadius: c.round ? '50%' : '2px', transform: `rotate(${c.rot}deg)` }} />
            ))}
          </div>
          <div className="eyebrow"><Sparkles size={16} /> {game.title} — Final Result</div>
          {result.tie || !winner ? (
            <>
              <h1 className="winner-title">It's a Tie!</h1>
              <div className="winner-pair">
                <div><FullBody player={challenger} /><div className="winner-name">{challenger.name}</div></div>
                <div className="winner-vs">VS</div>
                <div><FullBody player={defender} /><div className="winner-name">{defender.name}</div></div>
              </div>
            </>
          ) : (
            <>
              <h1 className="winner-title">{winner.name} Wins!</h1>
              <div className="winner-spotlight"><FullBody player={winner} wave /></div>
            </>
          )}
          <div className="winner-score">
            {challenger.name} <strong>{result.scoreA}</strong> — <strong>{result.scoreB}</strong> {defender.name}
          </div>

          <div className="panel record-panel">
            <div className="record-q"><Gift size={20} /> Did the gift change hands?</div>
            <div className="host-row">
              {([true, false, null] as const).map((v) => (
                <button key={String(v)} disabled={recorded}
                  className={`btn btn-small ${giftTransferred === v ? 'btn-gold' : 'btn-ghost dark'}`}
                  onClick={() => setGiftTransferred(v)}>
                  {v === true ? 'Yes, gift stolen' : v === false ? 'No, gift stayed' : "Don't record"}
                </button>
              ))}
            </div>
            {recorded ? (
              <div className="recorded-note"><Check size={20} /> Duel recorded in the Hall of Fame log.</div>
            ) : (
              <button className="btn btn-oxblood btn-big" onClick={recordDuel}>Record This Duel</button>
            )}
            <div className="host-row">
              <button className="btn btn-pine" onClick={() => goVillage(!recorded)}>
                <Home size={18} /> Return to Village
              </button>
              <button className="btn btn-ghost dark" onClick={() => { if (recorded || window.confirm('Leave without recording this duel?')) setScreen('hall'); }}>
                <Trophy size={18} /> Hall of Fame
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'hall' && (
        <HallOfFame duels={duels} players={PLAYERS} minWinRateGames={settings.minWinRateGames}
          onBack={() => goVillage()}
          onUpdateDuel={(d) => setDuels((all) => all.map((x) => (x.id === d.id ? d : x)))}
          onDeleteDuel={(id) => setDuels((all) => all.filter((x) => x.id !== id).map((x, i) => ({ ...x, sequence: i + 1 })))}
          onResetEvent={() => setDuels([])} />
      )}
    </div>
  );
}
