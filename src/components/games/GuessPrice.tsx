import { useState } from 'react';
import {
  Armchair, Bike, Candy, Car, ChefHat, Coffee, Cookie, CookingPot, CupSoda, Disc3, Flame, Gem, Glasses,
  IceCreamBowl, Laptop, Milk, Rabbit, ShoppingBag, Sparkles, Speaker, Tv, Watch, Wind, type LucideIcon,
} from 'lucide-react';
import type { GameProps } from '../../types';
import Avatar from '../Avatar';
import { playBell, playBuzzer } from '../../lib/sound';
import { loadAsked, saveAsked } from '../../lib/storage';
import { drawQuestion } from '../../lib/quiz';
import { PRICE_ROUNDS, judgePrice, roundPool, type PriceWinner } from '../../lib/price';
import { PRICE_PRODUCTS, type PriceIcon, type PriceProduct } from '../../data/prices';
import '../../styles/games-a.css';

const ICONS: Record<PriceIcon, LucideIcon> = {
  air: Wind, bag: ShoppingBag, beauty: Sparkles, bike: Bike, bottle: Milk, can: CupSoda, candy: Candy,
  car: Car, card: Flame, chair: Armchair, coffee: Coffee, cookie: Cookie, glasses: Glasses, icecream: IceCreamBowl,
  jewelry: Gem, laptop: Laptop, mixer: ChefHat, pot: CookingPot, robot: Disc3, speaker: Speaker,
  toy: Rabbit, tv: Tv, watch: Watch,
};

/** $24, $5.98, $132,300 */
const money = (n: number) =>
  `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** Keeps what's typed to a price, with commas so long ones are readable from the sofa. */
const tidy = (typed: string) => {
  const [, whole, cents] = typed.replace(/[^\d.]/g, '').match(/^(\d{0,7})\d*(\.\d{0,2})?/) ?? [];
  return (whole ?? '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+$)/g, ',') + (cents ?? '');
};
const amount = (typed: string) => parseFloat(typed.replace(/,/g, ''));

export default function GuessPrice({ playerA, playerB, onFinish, onExit }: GameProps) {
  const [phase, setPhase] = useState<'setup' | 'play' | 'confirm'>('setup');
  const [shown, setShown] = useState<PriceProduct[]>([]); // this duel's products, current one last
  const [won, setWon] = useState<PriceWinner[]>([]); // who took each revealed product
  const [guessA, setGuessA] = useState('');
  const [guessB, setGuessB] = useState('');
  const [priceText, setPriceText] = useState('');
  const [fixing, setFixing] = useState(false);

  const round = shown.length;
  const product = shown[round - 1];
  const revealed = round > 0 && won.length === round;
  const points = (side: 'A' | 'B') => won.filter((w) => w === side || w === 'both').length;
  const scoreA = points('A');
  const scoreB = points('B');
  const winnerName = scoreA === scoreB ? null : scoreA > scoreB ? playerA.name : playerB.name;

  const actual = amount(priceText);
  const numA = amount(guessA);
  const numB = amount(guessB);
  const guessesReady = Number.isFinite(numA) && Number.isFinite(numB);
  const result = won[round - 1];

  const nextProduct = (before: PriceProduct[] = shown) => {
    const { question, asked } = drawQuestion(
      roundPool(PRICE_PRODUCTS, before.length + 1), loadAsked('price'), before.map((p) => p.id));
    saveAsked('price', asked);
    setShown([...before, question]);
    setPriceText(tidy(String(question.price)));
    setGuessA(''); setGuessB('');
    setFixing(false);
  };

  const start = () => { setWon([]); nextProduct([]); setPhase('play'); };

  const reveal = () => {
    if (!guessesReady || revealed) return;
    const winner = judgePrice(numA, numB, actual);
    if (winner) playBell(); else playBuzzer();
    setWon([...won, winner]);
  };

  /** A corrected price re-marks the product that was just revealed. */
  const fixPrice = (typed: string) => {
    const next = tidy(typed);
    setPriceText(next);
    if (Number.isFinite(amount(next))) setWon([...won.slice(0, -1), judgePrice(numA, numB, amount(next))]);
  };

  const feedback = !revealed ? '' : result === 'both' ? 'Dead even: a point each!'
    : result === null ? 'Both went over. No point this time!'
    : `Point to ${result === 'A' ? playerA.name : playerB.name}!`;

  const verdict = (guess: number, side: 'A' | 'B') => {
    if (!Number.isFinite(actual)) return null;
    const diff = Math.round(Math.abs(actual - guess) * 100) / 100;
    if (guess > actual) return { look: 'over', text: `Over by ${money(diff)}` };
    const look = result === side || result === 'both' ? 'win' : '';
    return { look, text: diff === 0 ? 'Exactly right!' : `Under by ${money(diff)}` };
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
          <Avatar player={playerA} size={88} />
          <div><div className="who">{playerA.name}</div><div className="role">Thief</div></div>
          <div className="pts"><span key={scoreA} className="ga-pop">{scoreA}</span></div>
        </div>
        <div className={`score-card right${scoreB > scoreA ? ' leading' : ''}`}>
          <Avatar player={playerB} size={88} />
          <div><div className="who">{playerB.name}</div><div className="role">Gift owner</div></div>
          <div className="pts"><span key={scoreB} className="ga-pop">{scoreB}</span></div>
        </div>
      </div>

      <main className="game-stage">
        {phase === 'setup' && (
          <section className="panel ga-setup ga-rise">
            <div className="eyebrow" style={{ color: 'var(--oxblood)' }}>{PRICE_ROUNDS} products</div>
            <h3>Come on down!</h3>
            <p><b>Closest without going over</b> takes the point. If you both go over, nobody scores.</p>
            <p style={{ marginTop: '.6rem' }}><b>Prices climb every round</b>, from snacks to sports cars.</p>
            <p style={{ marginTop: '.6rem' }}>{playerB.name} keeps the gift if it’s a tie.</p>
            <div className="host-row" style={{ marginTop: '1.4rem' }}>
              <button type="button" className="btn btn-gold btn-big" onClick={start}>Open the Emporium</button>
            </div>
          </section>
        )}

        {phase === 'play' && product && (
          <>
            <div className="round-label">
              {round <= PRICE_ROUNDS ? `Product ${round} of ${PRICE_ROUNDS}` : 'Bonus product'} · Closest without going over
            </div>
            <section className="ga-product ga-rise" key={product.id}>
              <div className="ga-display-frame">
                <Icon size={170} strokeWidth={1.4} aria-hidden="true" />
              </div>
              <div className="ga-product-info">
                <div className="eyebrow">{product.category}{product.store && ` · Sold at ${product.store}`}</div>
                <h3>{product.name}</h3>
                <p>{product.detail}</p>
                {revealed && (
                  <div style={{ marginTop: '1.2rem' }}>
                    <div className="ga-tag ga-flip">
                      <div className="ga-tag-label">Actual price</div>
                      <div className="ga-tag-price">{Number.isFinite(actual) ? money(actual) : '…'}</div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="ga-guesses">
              {([
                { player: playerA, guess: guessA, setGuess: setGuessA, mark: revealed && verdict(numA, 'A') },
                { player: playerB, guess: guessB, setGuess: setGuessB, mark: revealed && verdict(numB, 'B') },
              ] as const).map(({ player, guess, setGuess, mark }) => (
                <section key={player.id} className="panel ga-guess-card">
                  <div className="ga-guess-who">
                    <Avatar player={player} size={56} /> {player.name}'s guess
                  </div>
                  <div className="ga-money">
                    <span>$</span>
                    <input
                      inputMode="decimal" autoComplete="off"
                      aria-label={`${player.name}'s guess in dollars`}
                      placeholder="0" value={guess} disabled={revealed}
                      onChange={(e) => setGuess(tidy(e.target.value))}
                    />
                  </div>
                  {mark && <div className={`ga-verdict ${mark.look}`}>{mark.text}</div>}
                </section>
              ))}
            </div>

            {feedback && <div className="ga-feedback" aria-live="polite">{feedback}</div>}

            <div className="host-row">
              {!revealed ? (
                <button type="button" className="btn btn-gold btn-big"
                  disabled={!guessesReady}
                  onClick={reveal}>
                  Reveal the Price
                </button>
              ) : round < PRICE_ROUNDS ? (
                <button type="button" className="btn btn-gold btn-big" onClick={() => nextProduct()}>
                  Next Product
                </button>
              ) : (
                <>
                  <button type="button" className="btn btn-pine btn-big" onClick={() => nextProduct()}>
                    One More Product
                  </button>
                  <button type="button" className="btn btn-gold btn-big" onClick={() => setPhase('confirm')}>
                    Finish Game
                  </button>
                </>
              )}
            </div>
            {revealed && (
              <div className="gb-fix">
                {fixing ? (
                  <label>Host fix: real price ${' '}
                    <input inputMode="decimal" autoComplete="off" value={priceText} onChange={(e) => fixPrice(e.target.value)} />
                  </label>
                ) : <button onClick={() => setFixing(true)}>Host fix: wrong price?</button>}
              </div>
            )}
          </>
        )}

        {phase === 'confirm' && (
          <section className="panel ga-confirm ga-rise">
            <div className="eyebrow" style={{ color: 'var(--oxblood)' }}>Final Score</div>
            <h3>{winnerName ? `${winnerName} knows the Emporium best!` : `A tie! ${playerB.name} keeps the gift.`}</h3>
            <div className="ga-final-score">
              <div className="ga-final-side">
                <Avatar player={playerA} size={112} />
                <div className="ga-final-name">{playerA.name}</div>
                <div className="ga-final-pts">{scoreA}</div>
              </div>
              <div className="ga-final-dash">—</div>
              <div className="ga-final-side">
                <Avatar player={playerB} size={112} />
                <div className="ga-final-name">{playerB.name}</div>
                <div className="ga-final-pts">{scoreB}</div>
              </div>
            </div>
            <div className="host-row">
              <button type="button" className="btn btn-ghost" style={{ color: 'var(--ink)', borderColor: 'rgba(42,33,24,.4)' }}
                onClick={() => setPhase('play')}>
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
