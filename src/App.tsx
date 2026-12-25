import { useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX, Home, Trophy, Settings as SettingsIcon, Check, Sparkles, ArrowLeft, Play, Trash2, ClipboardList } from 'lucide-react';
import type { DuelRecord, GameId, GameResult, Player, Settings } from './types';
import { PLAYERS } from './config/players';
import { GAMES, gameById } from './config/games';
import { loadDuels, saveDuels, loadSettings, saveAsked, saveSettings } from './lib/storage';
import { snowedInShops } from './lib/snow';
import { setMuted, playFanfare, playChime } from './lib/sound';
import Village from './components/Village';
import Avatar from './components/Avatar';
import SnowGlobe from './components/SnowGlobe';
import Room from './components/village/Room';
import { ShopPortrait } from './components/village/Shops';
import { FullBody } from './components/village/Villager';
import HallOfFame from './components/HallOfFame';
import HostPanel from './components/HostPanel';
import LogoShowdown from './components/games/LogoShowdown';
import SpellingBee from './components/games/SpellingBee';
import GuessPrice from './components/games/GuessPrice';
import SingIt from './components/games/SingIt';
import SurveySays from './components/games/SurveySays';
import TriviaShowdown from './components/games/TriviaShowdown';
import './styles/app.css';

type Screen = 'village' | 'globe' | 'intro' | 'game' | 'winner' | 'hall';

const ALL_SHOPS = GAMES.map((g) => g.id);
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
  const [stolen, setStolen] = useState(false);
  /** set while the pair race through the village to a shop */
  const [runTo, setRunTo] = useState<GameId | null>(null);
  const [duels, setDuels] = useState<DuelRecord[]>(() => loadDuels());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  /** also opens by itself at `#host`, for the host's phone */
  const [showHost, setShowHost] = useState(() => window.location.hash === '#host');

  useEffect(() => {
    const onHash = () => { if (window.location.hash === '#host') setShowHost(true); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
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

  const snowedIn = useMemo(() => snowedInShops(defenderId, duels, ALL_SHOPS), [defenderId, duels]);

  const clearPlayers = () => { setChallengerId(null); setDefenderId(null); };

  /** Back to the street for the next steal. */
  const goVillage = () => {
    setScreen('village'); setResult(null); setRunTo(null); clearPlayers();
  };

  /** True when nothing would be lost, or the host is happy to lose it. */
  const okToLeave = () =>
    (screen !== 'game' && screen !== 'winner') || window.confirm('Leave without saving this duel?');

  const pickPlayer = (p: Player) => {
    if (p.id === challengerId) setChallengerId(null);
    else if (!challengerId) setChallengerId(p.id);
    else setDefenderId(p.id);
  };

  const headFor = (id: GameId) => { setGameId(id); setScreen('village'); setRunTo(id); };


  const saveDuel = () => {
    if (!result || !challengerId || !defenderId) return;
    const loserId = result.tie || !result.winnerId ? null
      : result.winnerId === challengerId ? defenderId : challengerId;
    const duel: DuelRecord = {
      id: uid(), challengerId, defenderId, gameId,
      winnerId: result.tie ? null : result.winnerId, loserId, tie: result.tie,
      scoreChallenger: result.scoreA, scoreDefender: result.scoreB,
      giftTransferred: stolen, timestamp: new Date().toISOString(), sequence: duels.length + 1,
    };
    setDuels((d) => [...d, duel]);
    playChime();
    goVillage();
  };

  const openHost = () => {
    const playing = screen === 'intro' || screen === 'game';
    if (playing && !window.confirm('The host panel shows every answer on this screen. Open it?')) return;
    setShowHost(true);
  };
  const closeHost = () => {
    if (window.location.hash === '#host') window.history.replaceState(null, '', window.location.pathname);
    setShowHost(false);
  };

  const onStreet = screen === 'village' || screen === 'globe';

  const GameComponent = {
    logo: LogoShowdown, spelling: SpellingBee, price: GuessPrice,
    sing: SingIt, survey: SurveySays, trivia: TriviaShowdown,
  }[gameId];

  return (
    <div className={`app ${settings.reducedMotion ? 'reduced-motion' : ''}`}>
      {!onStreet && <Room key={screen === 'hall' ? 'hall' : gameId} id={screen === 'hall' ? 'hall' : gameId} />}
      <div className="toolbar">
        {!onStreet && (
          <button className="tool-btn" onClick={() => { if (okToLeave()) goVillage(); }}>
            <Home size={16} /> Village
          </button>
        )}
        {!onStreet && screen !== 'hall' && (
          <button className="tool-btn" onClick={() => { if (okToLeave()) setScreen('hall'); }}><Trophy size={16} /> Hall of Fame</button>
        )}
        <button className="tool-btn" aria-label={settings.muted ? 'Unmute' : 'Mute'}
          onClick={() => setSettings((s) => ({ ...s, muted: !s.muted }))}>
          {settings.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button className="tool-btn" aria-label="Host panel" title="Host panel (shows all answers)" onClick={openHost}>
          <ClipboardList size={16} />
        </button>
        <button className="tool-btn" aria-label="Settings" onClick={() => setShowSettings((v) => !v)}>
          <SettingsIcon size={16} />
        </button>
      </div>

      {showHost && <HostPanel initial={onStreet || screen === 'hall' ? 'trivia' : gameId} onClose={closeHost} />}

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

      {onStreet && (
        <Village thief={challenger} owner={defender} snowedIn={snowedIn} runTo={runTo} veiled={screen === 'globe'}
          calm={settings.reducedMotion} duelCount={duels.length}
          onPickPlayer={pickPlayer}
          onSwap={() => { setChallengerId(defenderId); setDefenderId(challengerId); }}
          onClear={clearPlayers}
          onSelect={headFor}
          onArrive={() => { setRunTo(null); setScreen('intro'); }}
          onSurprise={() => setScreen('globe')}
          onHallOfFame={() => setScreen('hall')} />
      )}

      {screen === 'globe' && (
        <SnowGlobe shops={ALL_SHOPS.filter((id) => !snowedIn.includes(id))}
          reducedMotion={settings.reducedMotion}
          onBack={() => setScreen('village')} onPlay={headFor} />
      )}

      {screen === 'intro' && challenger && defender && (
        <div className="screen intro" style={{ ['--accent' as string]: game.accent }}>
          <div className="intro-card panel">
            <ShopPortrait id={gameId} />
            <div className="eyebrow">{game.building}</div>
            <h1>{game.title}</h1>
            <p className="intro-tagline">{game.tagline}</p>
            <p className="intro-desc">{game.description}</p>
            <div className="intro-match">
              <Avatar player={challenger} size={64} />
              <div><strong>{challenger.name}</strong><span>wants the gift</span></div>
              <b className="intro-vs">VS</b>
              <div><strong>{defender.name}</strong><span>keeps it if they tie</span></div>
              <Avatar player={defender} size={64} />
            </div>
            <div className="host-row">
              <button className="btn btn-ghost dark" onClick={() => setScreen('village')}><ArrowLeft size={18} /> Change shop</button>
              <button className="btn btn-gold btn-big" onClick={() => setScreen('game')}>
                <Play size={22} /> Let&rsquo;s play
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'game' && challenger && defender && (
        <div className="screen game-screen" style={{ ['--accent' as string]: game.accent }}>
          <GameComponent playerA={challenger} playerB={defender}
            onExit={() => { if (okToLeave()) goVillage(); }}
            onFinish={(r) => { setResult(r); setStolen(!r.tie && r.winnerId === challengerId); setScreen('winner'); playFanfare(); }} />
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
          <h1 className="winner-title">{stolen ? `${challenger.name} steals the gift!` : `${defender.name} keeps the gift!`}</h1>
          <div className="winner-spotlight"><FullBody player={stolen ? challenger : defender} wave /></div>
          <div className="winner-score">
            {result.tie || !winner ? 'A tie goes to the gift owner' : 'Final score'} · {challenger.name} <strong>{result.scoreA}</strong> — <strong>{result.scoreB}</strong> {defender.name}
          </div>

          <div className="panel record-panel">
            <div className="gift-switch" role="group" aria-label="Where did the gift end up?">
              {([[true, `${challenger.name} takes it`], [false, `${defender.name} keeps it`]] as const).map(([v, label]) => (
                <button key={label} className={stolen === v ? 'on' : ''} aria-pressed={stolen === v} onClick={() => setStolen(v)}>
                  {stolen === v && <Check size={18} aria-hidden />} {label}
                </button>
              ))}
            </div>
            <div className="host-row">
              <button className="btn btn-ghost dark" onClick={() => { if (window.confirm('Throw this result away?')) goVillage(); }}>
                <Trash2 size={18} /> Discard
              </button>
              <button className="btn btn-gold btn-big" onClick={saveDuel}>
                <Home size={22} /> Save &amp; back to the village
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
          onResetEvent={() => { setDuels([]); saveAsked('trivia', []); saveAsked('logo', []); saveAsked('price', []); saveAsked('spelling', []); saveAsked('survey', []); }} />
      )}
    </div>
  );
}
