import type { GameId } from '../types';

export interface GameMeta {
  id: GameId;
  title: string;
  building: string;
  tagline: string;
  description: string;
  accent: string;
}

export const GAMES: GameMeta[] = [
  { id: 'logo', title: 'Logo Showdown', building: 'North Pole Department Store',
    tagline: 'Logos up close & famous taglines',
    description: 'Guess the brand from a tiny piece of its logo, or finish the tagline. Shout your own name to buzz in. First to three.',
    accent: '#722D39' },
  { id: 'spelling', title: 'Spelling Bee', building: 'Sibsmas Spelling Bee',
    tagline: 'Head-to-head holiday spelling',
    description: 'Alternate spelling words aloud at matched difficulty. The host holds the word — no peeking.',
    accent: '#8A5A2B' },
  { id: 'price', title: 'Guess the Price', building: "Santa's Price Emporium",
    tagline: 'Closest without going over',
    description: 'Both competitors guess the price. Closest guess without going over wins the round.',
    accent: '#A8523A' },
  { id: 'sing', title: 'Sing It', building: 'North Pole Karaoke Club',
    tagline: 'A letter drops — sing it first',
    description: 'A random letter appears. Sing a lyric whose first word starts with that letter. First to three.',
    accent: '#7A4E7E' },
  { id: 'survey', title: 'Survey Says', building: 'Sibsmas Family Feud Hall',
    tagline: 'Top answers on the board',
    description: 'Name what the board is hiding. Reveal answers, bank the points, beat your rival.',
    accent: '#244735' },
  { id: 'trivia', title: 'Trivia Showdown', building: 'North Pole Quiz Club',
    tagline: 'General knowledge & Christmas lore',
    description: 'Shout your own name to buzz in. You get one guess, and a miss gives your rival a try. First to three.',
    accent: '#3E5C76' },
];

export const gameById = (id: GameId): GameMeta => GAMES.find((g) => g.id === id)!;
