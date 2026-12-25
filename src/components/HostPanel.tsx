import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Search, X } from 'lucide-react';
import type { GameId } from '../types';
import { GAMES, gameById } from '../config/games';
import { LOGO_CLUES, TAGLINE_CLUES } from '../data/logo';
import { PRICE_PRODUCTS } from '../data/prices';
import { SPELLING_WORDS, type SpellingWord } from '../data/spelling';
import { SURVEY_QUESTIONS } from '../data/survey';
import { TRIVIA_QUESTIONS, type TriviaQuestion } from '../data/trivia';
import { roundPool } from '../lib/price';
import LogoArt, { ZOOMS } from './LogoArt';
import { LETTER_POOL } from './games/SingIt';
import '../styles/host.css';

/*
 * Host panel: every question, answer and rule, game by game. The lists are
 * read from the same data the games use, so they can't drift apart. It opens
 * over whatever is on screen (a game underneath keeps its score), or on its
 * own at `#host`, e.g. on the host's phone.
 */

interface Item {
  /** what the room sees or hears */
  ask: ReactNode;
  answer?: string;
  note?: string;
  tag?: string;
  options?: { text: string; right: boolean }[];
  board?: { text: string; points: number; also: string[] }[];
  /** everything the search box looks through */
  text: string;
}
interface Section { name: string; code: string; items: Item[] }
interface Guide { rules: string[]; sections: Section[]; warning?: string }

const trivia = (q: TriviaQuestion): Item => ({
  ask: q.question, answer: q.options[q.correct],
  options: q.options.map((text, i) => ({ text, right: i === q.correct })),
  text: [q.question, ...q.options].join(' '),
});
const spelling = (w: SpellingWord): Item => ({
  ask: w.definition, answer: w.word, tag: w.partOfSpeech, note: `“${w.sentence}”`,
  text: [w.word, w.definition, w.sentence].join(' '),
});
const dollars = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const GUIDES: Record<GameId, Guide> = {
  trivia: {
    rules: [
      'First to 3 points wins, with 5 questions at most. After 5, the higher score wins.',
      'Shout your own name to buzz in. The host taps whoever was first, and only they answer.',
      'One guess each. After a wrong guess, the other player gets one try at the choices left. If both miss, nobody scores.',
      'The game marks the answer. If the host taps the wrong thing, they can change who got the point.',
      'Questions don’t repeat until the whole category has been asked. Reset Event starts them over.',
    ],
    sections: [
      { name: 'General', code: 'G', items: TRIVIA_QUESTIONS.filter((q) => q.category === 'general').map(trivia) },
      { name: 'Christmas', code: 'C', items: TRIVIA_QUESTIONS.filter((q) => q.category === 'christmas').map(trivia) },
    ],
  },
  logo: {
    rules: [
      'First to 3 points wins, with 5 clues at most. After 5, the higher score wins.',
      'Logos and taglines take turns. A logo starts as a close-up, and the host can zoom out three times.',
      'Shout your own name to buzz in. One guess each, and the host judges it. If both miss, nobody scores.',
      'The last zoom shows the whole logo, name included, so it’s a race to shout.',
      'Clues don’t repeat until that type has been used up. Reset Event starts them over.',
    ],
    sections: [
      { name: 'Logos', code: 'L', items: LOGO_CLUES.map((c) => ({
        ask: <span className="hp-logos">{ZOOMS.map((z) => <LogoArt key={z} clue={c} zoom={z} alt={`${c.brand}, zoom ${z}`} />)}</span>,
        answer: c.brand, text: c.brand,
      })) },
      { name: 'Taglines', code: 'T', items: TAGLINE_CLUES.map((c) => ({
        ask: c.beginning, answer: c.completion, tag: c.brand, text: `${c.beginning} ${c.completion} ${c.brand}`,
      })) },
    ],
  },
  spelling: {
    rules: [
      '2 words each (or 3 or 5), one point per correct spelling, taking turns.',
      'Each round, both players get words of the same difficulty. “Mixed” alternates medium and hard.',
      'The screen shows the word’s number, like M7. Find it here and read the word out. The definition, part of speech and sentence are fair to share too.',
      'A 30-second timer is optional.',
      'Words don’t repeat until the whole list has been used. Reset Event starts them over.',
    ],
    sections: (['medium', 'hard'] as const).map((d) => ({
      name: d[0].toUpperCase() + d.slice(1), code: d[0].toUpperCase(), items: SPELLING_WORDS[d].map(spelling),
    })),
  },
  price: {
    rules: [
      '3 products, and prices climb each round. The closest guess without going over takes the point.',
      'If both go over, nobody scores. Equally close guesses get a point each.',
      'If a price is wrong, the host can fix it after the reveal, and the game marks the round again.',
      'Products don’t repeat until everything in that round’s price range has come up. Reset Event starts them over.',
    ],
    sections: [{ name: 'Products', code: 'P', items: PRICE_PRODUCTS.map((p) => ({
      ask: p.name, answer: dollars(p.price), tag: p.store ? `${p.category}, ${p.store}` : p.category, note: `${p.detail}. Round ${[1, 2, 3].find((r) => roundPool(PRICE_PRODUCTS, r).includes(p))}.`,
      text: [p.name, p.detail, p.category, p.store].join(' '),
    })) }],
  },
  sing: {
    rules: [
      'First to win 3 rounds (or 5).',
      'A letter appears, and players sing a lyric whose first word starts with it. The host picks the round’s winner.',
      'A lyric can’t be used twice in a duel. If a round is tied, nobody scores.',
      'The timer can be 10, 20 or 30 seconds.',
    ],
    sections: [{ name: 'Letters', code: '', items: LETTER_POOL.map((l) => ({ ask: l, text: l })) }],
  },
  survey: {
    rules: [
      '2 questions, and the higher total wins. The host can add more.',
      'The host picks who is answering and types their guess. A match scores that answer’s points.',
      'Wrong guesses are strikes, shared by both players. At three, the board locks.',
      'If the game misses a good answer, tap its hidden slot to award it. If it marks something wrong, tap Undo.',
      'Questions are shuffled, and none repeats until all 25 have come up. Reset Event starts them over.',
    ],
    sections: [{ name: 'Questions', code: 'S', items: SURVEY_QUESTIONS.map((q) => ({
      ask: q.question, board: q.answers.map((a) => ({ text: a.text, points: a.points, also: a.synonyms })),
      text: [q.question, ...q.answers.flatMap((a) => [a.text, ...a.synonyms])].join(' '),
    })) }],
  },
};

export default function HostPanel({ initial, onClose }: { initial: GameId; onClose: () => void }) {
  const [id, setId] = useState<GameId>(initial);
  const [section, setSection] = useState('');
  const [query, setQuery] = useState('');
  const body = useRef<HTMLDivElement>(null);
  const game = gameById(id);
  const guide = GUIDES[id];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const open = (next: GameId) => {
    setId(next); setSection(''); setQuery('');
    body.current?.scrollTo(0, 0);
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guide.sections
      .filter((s) => !section || s.name === section)
      .map((s) => ({ ...s, items: s.items.map((item, i) => ({ item, no: `${s.code}${i + 1}` }))
        .filter(({ item, no }) => !q || no.toLowerCase() === q || item.text.toLowerCase().includes(q)) }))
      .filter((s) => s.items.length);
  }, [guide, section, query]);

  return (
    <div className="hp" role="dialog" aria-modal="true" aria-label="Host panel">
      <header className="hp-head">
        <h2>Host panel</h2>
        <button className="btn btn-ghost btn-small" onClick={onClose} autoFocus><X size={18} aria-hidden /> Close</button>
      </header>
      <nav className="hp-tabs" aria-label="Games">
        {GAMES.map((g) => (
          <button key={g.id} className={g.id === id ? 'on' : ''} aria-pressed={g.id === id} onClick={() => open(g.id)}>{g.title}</button>
        ))}
      </nav>
      <div className="hp-body" ref={body}>
        <section className="hp-rules">
          <h3>{game.building}: rules</h3>
          <ul>{guide.rules.map((r) => <li key={r}>{r}</li>)}<li>A tie goes to the gift owner.</li></ul>
          {guide.warning && <p className="hp-warning">{guide.warning}</p>}
        </section>

        {id === 'sing' ? (
          <section>
            <h3>Letters <small>{LETTER_POOL.length}</small></h3>
            <p className="hp-letters">{LETTER_POOL.map((l) => <b key={l}>{l}</b>)}</p>
            <p>Q, X and Z are left out because so few songs start with them. There are no answers to list: the host judges each lyric.</p>
          </section>
        ) : (
          <>
            <div className="hp-find">
              {guide.sections.length > 1 && ['', ...guide.sections.map((s) => s.name)].map((name) => (
                <button key={name} className={section === name ? 'on' : ''} aria-pressed={section === name} onClick={() => setSection(name)}>{name || 'All'}</button>
              ))}
              <label><Search size={18} aria-hidden />
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label={`Search ${game.title}`} />
              </label>
            </div>
            {shown.length === 0 && <p>Nothing matches “{query}”.</p>}
            {shown.map((s) => (
              <section key={s.name}>
                <h3>{s.name} <small>{s.items.length}</small></h3>
                <ol className="hp-list">
                  {s.items.map(({ item, no }) => (
                    <li key={no}>
                      <span className="hp-no">{no}</span>
                      <div className="hp-ask">
                        <div>{item.ask}{item.tag && <em>{item.tag}</em>}</div>
                        {item.note && <p>{item.note}</p>}
                        {item.options && (
                          <p className="hp-options">{item.options.map((o) => (
                            <span key={o.text} className={o.right ? 'right' : ''}>{o.right && <Check size={14} aria-label="Correct:" />}{o.text}</span>
                          ))}</p>
                        )}
                        {item.board && (
                          <table><tbody>{item.board.map((a) => (
                            <tr key={a.text}><th scope="row">{a.text}</th><td>{a.points}</td><td>{a.also.length > 0 && `Also accepts: ${a.also.join(', ')}`}</td></tr>
                          ))}</tbody></table>
                        )}
                      </div>
                      {item.answer && <strong className="hp-answer">{item.answer}</strong>}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
