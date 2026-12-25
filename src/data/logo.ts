// Logo Showdown clues — host-editable.
//
// LOGO_CLUES use the artwork in src/assets/logos, named by `id`. Each starts as
// a close-up around `focus` and zooms out. Aim `focus` at a telling detail rather
// than the brand's name.
// Taglines are plain text the host reads out.

export type LogoRoundType = 'logo' | 'tagline';

export interface LogoClue {
  id: string; // also the artwork's file name
  brand: string; // answer
  bg: string; // background behind the artwork
  ratio?: number; // artwork width divided by height, 1 if left out
  focus: [number, number]; // where the first close-up looks, 0–1 across and down
  closest?: number; // gentler first zoom for low-resolution artwork, 7 if left out
}

export interface TaglineClue {
  id: string;
  brand: string; // shown with the answer
  beginning: string; // shown on stage
  completion: string; // hidden until reveal
}

export const LOGO_CLUES: LogoClue[] = [
  { id: 'a24', brand: 'A24', bg: '#FFFFFF', ratio: 2.438, focus: [0.5, 0.4] },
  { id: 'adidas', brand: 'Adidas', bg: '#111111', focus: [0.55, 0.6] },
  { id: 'aesop', brand: 'Aesop', bg: '#FFFFFF', ratio: 3.154, focus: [0.3, 0.5] },
  { id: 'amul', brand: 'Amul', bg: '#FFFFFF', ratio: 0.827, focus: [0.32, 0.84], closest: 4.5 },
  { id: 'baskinrobbins', brand: 'Baskin-Robbins', bg: '#FFFFFF', focus: [0.42, 0.3] },
  { id: 'beats', brand: 'Beats by Dre', bg: '#FFFFFF', focus: [0.33, 0.45] },
  { id: 'carhartt', brand: 'Carhartt', bg: '#FFFFFF', ratio: 0.946, focus: [0.72, 0.22] },
  { id: 'columbia', brand: 'Columbia Pictures', bg: '#FFFFFF', ratio: 3.72, focus: [0.87, 0.35] },
  { id: 'dreamworks', brand: 'DreamWorks', bg: '#FFFFFF', ratio: 1.7, focus: [0.63, 0.24] },
  { id: 'dropbox', brand: 'Dropbox', bg: '#FFFFFF', focus: [0.5, 0.45] },
  { id: 'dunkin', brand: 'Dunkin’', bg: '#FFFFFF', ratio: 5.546, focus: [0.1, 0.5] },
  { id: 'fevicol', brand: 'Fevicol', bg: '#FFFFFF', ratio: 1.927, focus: [0.3, 0.3], closest: 3.5 },
  { id: 'firefox', brand: 'Firefox', bg: '#FFFFFF', focus: [0.4, 0.4] },
  { id: 'haldirams', brand: 'Haldiram’s', bg: '#FFFFFF', ratio: 1.751, focus: [0.14, 0.35] },
  { id: 'ikea', brand: 'IKEA', bg: '#FFFFFF', ratio: 2.5, focus: [0.1, 0.25] },
  { id: 'lacoste', brand: 'Lacoste', bg: '#FFFFFF', ratio: 5.643, focus: [0.8, 0.45] },
  { id: 'lego', brand: 'LEGO', bg: '#FFFFFF', focus: [0.12, 0.3] },
  { id: 'lululemon', brand: 'Lululemon', bg: '#FFFFFF', focus: [0.4, 0.7] },
  { id: 'mailchimp', brand: 'Mailchimp', bg: '#FFE01B', focus: [0.25, 0.6] },
  { id: 'mtv', brand: 'MTV', bg: '#FFFFFF', ratio: 1.303, focus: [0.68, 0.4] },
  { id: 'natgeo', brand: 'National Geographic', bg: '#FFFFFF', ratio: 5.195, focus: [0.03, 0.2] },
  { id: 'parleg', brand: 'Parle-G', bg: '#F9B800', focus: [0.72, 0.83] },
  { id: 'patagonia', brand: 'Patagonia', bg: '#FFFFFF', ratio: 5.128, focus: [0.06, 0.6] },
  { id: 'pinterest', brand: 'Pinterest', bg: '#FFFFFF', focus: [0.4, 0.75] },
  { id: 'playstation', brand: 'PlayStation', bg: '#0A3A8C', focus: [0.72, 0.68] },
  { id: 'redbull', brand: 'Red Bull', bg: '#FFFFFF', focus: [0.25, 0.5] },
  { id: 'rimowa', brand: 'Rimowa', bg: '#FFFFFF', ratio: 3.712, focus: [0.08, 0.35] },
  { id: 'spotify', brand: 'Spotify', bg: '#191414', focus: [0.3, 0.4] },
  { id: 'target', brand: 'Target', bg: '#FFFFFF', focus: [0.25, 0.3] },
  { id: 'thenorthface', brand: 'The North Face', bg: '#111111', focus: [0.82, 0.5] },
  { id: 'vans', brand: 'Vans', bg: '#FFFFFF', ratio: 2.473, focus: [0.2, 0.35] },
];

export const TAGLINE_CLUES: TaglineClue[] = [
  { id: 't-thumsup', brand: 'Thums Up', beginning: 'Taste the ___', completion: 'Thunder' },
  { id: 't-pringles', brand: 'Pringles', beginning: 'Once you pop, ___', completion: 'the fun don’t stop' },
  { id: 't-loreal', brand: 'L’Oréal', beginning: 'Because you’re ___', completion: 'worth it' },
  { id: 't-debeers', brand: 'De Beers', beginning: 'A diamond is ___', completion: 'forever' },
  { id: 't-maybelline', brand: 'Maybelline', beginning: 'Maybe she’s born with it. Maybe it’s ___', completion: 'Maybelline' },
  { id: 't-mms', brand: 'M&M’s', beginning: 'Melts in your mouth, ___', completion: 'not in your hands' },
  { id: 't-capitalone', brand: 'Capital One', beginning: 'What’s in your ___?', completion: 'wallet' },
  { id: 't-bmw', brand: 'BMW', beginning: 'The Ultimate ___', completion: 'Driving Machine' },
  { id: 't-vegas', brand: 'Las Vegas', beginning: 'What happens here, ___', completion: 'stays here' },
  { id: 't-dunkin', brand: 'Dunkin’', beginning: 'America runs on ___', completion: 'Dunkin’' },
  { id: 't-bounty', brand: 'Bounty', beginning: 'The quicker ___', completion: 'picker‑upper' },
  { id: 't-lays', brand: 'Lay’s', beginning: 'Betcha can’t ___', completion: 'eat just one' },
  { id: 't-verizon', brand: 'Verizon', beginning: 'Can you hear me now? ___', completion: 'Good' },
  { id: 't-gillette', brand: 'Gillette', beginning: 'The best a man ___', completion: 'can get' },
  { id: 't-nyt', brand: 'The New York Times', beginning: 'All the news that’s ___', completion: 'fit to print' },
  { id: 't-hbo', brand: 'HBO', beginning: 'It’s not TV. It’s ___', completion: 'HBO' },
  { id: 't-snickers', brand: 'Snickers', beginning: 'You’re not you when you’re ___', completion: 'hungry' },
  { id: 't-apple', brand: 'Apple', beginning: 'Think ___', completion: 'different' },
  { id: 't-budweiser', brand: 'Budweiser', beginning: 'The King of ___', completion: 'Beers' },
  { id: 't-corona', brand: 'Corona', beginning: 'Find your ___', completion: 'beach' },
  { id: 't-dosequis', brand: 'Dos Equis', beginning: 'Stay thirsty, ___', completion: 'my friends' },
  { id: 't-oldspice', brand: 'Old Spice', beginning: 'The man your man could ___', completion: 'smell like' },
];
