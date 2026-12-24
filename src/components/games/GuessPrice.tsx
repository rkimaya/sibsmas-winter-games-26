import { useMemo, useState } from 'react';
import {
  Headphones, Gamepad2, Blocks, ChefHat, Wind, CookingPot, Coffee,
  Ticket, Milk, TreePine, CupSoda, Watch, Tv, Bike, type LucideIcon,
} from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import { PRICE_PRODUCTS, type PriceIcon, type PriceProduct } from '../../data/prices';
import '../../styles/games-a.css';

const ICONS: Record<PriceIcon, LucideIcon> = {
  headphones: Headphones,
  gamepad: Gamepad2,
  blocks: Blocks,
  mixer: ChefHat,
  dryer: Wind,
  pot: CookingPot,
  coffee: Coffee,
  ticket: Ticket,
  milk: Milk,
  tree: TreePine,
  tumbler: CupSoda,
  watch: Watch,
  tv: Tv,
  bike: Bike,
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const money = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Verdict = 'win' | 'lose' | 'over' | 'tie';

export default function GuessPrice({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<'setup' | 'play' | 'confirm'>('setup');
  const [deck, setDeck] = useState<PriceProduct[]>([]);
  const [idx, setIdx] = useState(0);
  const [round, setRound] = useState(1);
  const [targetRounds] = useState(3);
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [guessA, setGuessA] = useState('');
  const [guessB, setGuessB] = useState('');
  const [actual, setActual] = useState(0);
  const [editingPrice, setEditingPrice] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState('');

  const product = deck[idx];
  const winnerName = scoreA === scoreB ? null : scoreA > scoreB ? playerA.name : playerB.name;
  const numA = parseFloat(guessA);
  const numB = parseFloat(guessB);
  const guessesReady = Number.isFinite(numA) && numA >= 0 && Number.isFinite(numB) && numB >= 0;

  const verdicts = useMemo((): { a: Verdict; b: Verdict } | null => {
    if (!revealed || !guessesReady) return null;
    const overA = numA > actual;
    const overB = numB > actual;
    if (overA && overB) return { a: 'over', b: 'over' };
    if (overA) return { a: 'over', b: 'win' };
    if (overB) return { a: 'win', b: 'over' };
    const diffA = actual - numA;
    const diffB = actual - numB;
    if (Math.abs(diffA - diffB) < 0.005) return { a: 'tie', b: 'tie' };
    return diffA < diffB ? { a: 'win', b: 'lose' } : { a: 'lose', b: 'win' };
  }, [revealed, guessesReady, numA, numB, actual]);

  const loadProduct = (list: PriceProduct[], i: number) => {
    setDeck(list);
    setIdx(i);
    setActual(list[i].price);
    setGuessA(''); setGuessB('');
    setEditingPrice(false);
    setRevealed(false);
    setFeedback('');
  };

  const start = () => {
    const list = shuffle(PRICE_PRODUCTS);
    setScoreA(0); setScoreB(0); setRound(1);
    loadProduct(list, 0);
    setPhase('play');
  };

  const reveal = () => {
    if (!guessesReady || revealed) return;
    setRevealed(true);
    setEditingPrice(false);
    const overA = numA > actual;
    const overB = numB > actual;
    if (overA && overB) {
      playBuzzer();
      setFeedback('Both over — nobody scores this round!');
    } else if (overA) {
      playBell(); setScoreB((s) => s + 1);
      setFeedback(`${playerB.name} takes the point!`);
    } else if (overB) {
      playBell(); setScoreA((s) => s + 1);
      setFeedback(`${playerA.name} takes the point!`);
    } else if (Math.abs((actual - numA) - (actual - numB)) < 0.005) {
      playBell(); setScoreA((s) => s + 1); setScoreB((s) => s + 1);
      setFeedback('Dead even — a point each!');
    } else if (actual - numA < actual - numB) {
      playBell(); setScoreA((s) => s + 1);
      setFeedback(`${playerA.name} is closest — point!`);
    } else {
      playBell(); setScoreB((s) => s + 1);
      setFeedback(`${playerB.name} is closest — point!`);
    }
  };

  const nextProduct = () => {
    setRound((r) => r + 1);
    if (idx + 1 < deck.length) {
      loadProduct(deck, idx + 1);
    } else {
      // Reshuffle, avoiding an immediate repeat of the last product.
      let list = shuffle(PRICE_PRODUCTS);
      if (list[0].id === product?.id && list.length > 1) [list[0], list[1]] = [list[1], list[0]];
      loadProduct(list, 0);
    }
  };

  const verdictText = (guess: number, v: Verdict | undefined) => {
    if (!v) return '';
    const diff = Math.abs(actual - guess);
    if (v === 'over') return `Over by ${money(diff)} — too much!`;
    if (diff < 0.005) return 'Exactly right!';
    if (v === 'win') return `Under by ${money(diff)} — closest wins!`;
    if (v === 'tie') return `Under by ${money(diff)} — tied, point each!`;
    return `Under by ${money(diff)}.`;
  };

  const Icon = product ? ICONS[product.icon] : Coffee;

  return (
    <div className="ga-screen ga-price-bg">
      <header className="game-head">
        <div className="eyebrow">Santa's Price Emporium</div>
        <h2>Guess the Price</h2>
      </header>

      <div className="scorebar">
        <div className={`score-card${scoreA > scoreB ? ' leading' : ''}`}>
          <Avatar player={playerA} size={54} />
          <div><div className="who">{playerA.name}</div><div className="role">Thief</div></div>
          <div className="pts"><span key={scoreA} className="ga-pop">{scoreA}</span></div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={54} />
          <div><div className="who">{playerB.name}</div><div className="role">Gift owner</div></div>
          <div className="pts"><span key={scoreB} className="ga-pop">{scoreB}</span></div>
        </div>
      </div>

      <main className="game-stage">
        {phase === 'setup' && (
          <section className="panel ga-setup ga-rise">
            <div className="eyebrow" style={{ color: 'var(--oxblood)' }}>Host Setup</div>
            <h3>Come on down to the Emporium</h3>
            <p>
              {targetRounds} products to start — the host can keep going for more.
              Closest guess <b>without going over</b> wins the point. Both over means
              nobody scores. An exact tie in distance gives <b>both players a point</b>.
            </p>
            <p style={{ marginTop: '.8rem' }}>
              Prices in the deck are samples: verify them before the event, or use the
              host edit button to correct a price before each reveal.
            </p>
            <div className="host-row" style={{ marginTop: '1.4rem' }}>
              <button type="button" className="btn btn-gold btn-big" onClick={start}>Open the Emporium</button>
            </div>
          </section>
        )}

        {phase === 'play' && product && (
          <>
            <div className="round-label">
              Product {round}{round <= targetRounds ? ` of ${targetRounds}` : ' · bonus round'}
            </div>
            <div className="ga-rule">
              Closest without going over wins · both over = nobody scores · tied distance = a point each
            </div>

            <section className="ga-product ga-rise" key={`${product.id}-${round}`}>
              <div className="ga-display-frame">
                <Icon size={170} strokeWidth={1.4} aria-hidden="true" />
              </div>
              <div className="ga-product-info">
                <div className="eyebrow">What does it cost?</div>
                <h3>{product.name}</h3>
                <p>{product.detail}</p>
                {revealed && (
                  <div style={{ marginTop: '1.2rem' }}>
                    <div className="ga-tag ga-flip">
                      <div className="ga-tag-label">Actual price</div>
                      <div className="ga-tag-price">{money(actual)}</div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="ga-guesses">
              {([
                { player: playerA, guess: guessA, setGuess: setGuessA, num: numA, verdict: verdicts?.a },
                { player: playerB, guess: guessB, setGuess: setGuessB, num: numB, verdict: verdicts?.b },
              ] as const).map(({ player, guess, setGuess, num, verdict }) => (
                <section key={player.id} className="panel ga-guess-card">
                  <div className="ga-guess-who">
                    <Avatar player={player} size={44} /> {player.name}'s guess
                  </div>
                  <div className="ga-money">
                    <span>$</span>
                    <input
                      type="number" min="0" step="0.01" inputMode="decimal"
                      aria-label={`${player.name}'s guess in dollars`}
                      placeholder="0.00" value={guess} disabled={revealed}
                      onChange={(e) => setGuess(e.target.value)}
                    />
                  </div>
                  {revealed && verdict && (
                    <div className={`ga-verdict ${verdict === 'win' || verdict === 'tie' ? 'win' : verdict === 'over' ? 'over' : ''}`}>
                      {verdictText(num, verdict)}
                    </div>
                  )}
                </section>
              ))}
            </div>

            {!revealed && (
              <div className="host-row">
                <button type="button" className="btn btn-ghost btn-small"
                  onClick={() => setEditingPrice((e) => !e)}>
                  {editingPrice ? 'Hide Price Editor' : 'Host: Edit Actual Price'}
                </button>
              </div>
            )}
            {editingPrice && !revealed && (
              <div className="ga-edit-price ga-rise">
                <span style={{ fontWeight: 800 }}>Host only — actual price ($):</span>
                <input
                  type="number" min="0" step="0.01" inputMode="decimal"
                  aria-label="Actual price in dollars"
                  value={Number.isFinite(actual) ? actual : ''}
                  onChange={(e) => setActual(parseFloat(e.target.value))}
                />
                <span style={{ fontSize: '.9rem', color: 'var(--ice)' }}>
                  {product.sourceNote} · {product.dateChecked}
                </span>
              </div>
            )}

            {feedback && <div className="ga-feedback" aria-live="polite">{feedback}</div>}

            <div className="host-row">
              {!revealed ? (
                <button type="button" className="btn btn-gold btn-big"
                  disabled={!guessesReady || !Number.isFinite(actual) || actual < 0}
                  onClick={reveal}>
                  Reveal the Price
                </button>
              ) : round < targetRounds ? (
                <button type="button" className="btn btn-gold btn-big" onClick={nextProduct}>
                  Next Product
                </button>
              ) : (
                <>
                  <button type="button" className="btn btn-pine btn-big" onClick={nextProduct}>
                    One More Product
                  </button>
                  <button type="button" className="btn btn-gold btn-big" onClick={() => setPhase('confirm')}>
                    Finish Game
                  </button>
                </>
              )}
            </div>
            {!revealed && !guessesReady && (
              <div className="ga-sample-note">Enter both guesses to reveal. Sample prices — host, verify or edit before revealing.</div>
            )}
          </>
        )}

        {phase === 'confirm' && (
          <section className="panel ga-confirm ga-rise">
            <div className="eyebrow" style={{ color: 'var(--oxblood)' }}>Final Score</div>
            <h3>{winnerName ? `${winnerName} knows the Emporium best!` : `A tie! ${playerB.name} keeps the gift.`}</h3>
            <div className="ga-final-score">
              <div className="ga-final-side">
                <Avatar player={playerA} size={72} />
                <div className="ga-final-name">{playerA.name}</div>
                <div className="ga-final-pts">{scoreA}</div>
              </div>
              <div className="ga-final-dash">—</div>
              <div className="ga-final-side">
                <Avatar player={playerB} size={72} />
                <div className="ga-final-name">{playerB.name}</div>
                <div className="ga-final-pts">{scoreB}</div>
              </div>
            </div>
            <div className="host-row">
              <button type="button" className="btn btn-ghost" style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}
                onClick={() => setPhase(deck.length ? 'play' : 'setup')}>
                Back
              </button>
              <button type="button" className="btn btn-gold btn-big"
                onClick={() => onFinish({
                  scoreA, scoreB,
                  winnerId: scoreA === scoreB ? null : scoreA > scoreB ? playerA.id : playerB.id,
                  tie: scoreA === scoreB,
                })}>
                Announce Winner
              </button>
            </div>
          </section>
        )}

        <div className="host-row">
          <button type="button" className="btn btn-ghost btn-small" onClick={onExit}>Exit to Village</button>
          {phase === 'play' && (
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setPhase('confirm')}>
              Finish Game
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
