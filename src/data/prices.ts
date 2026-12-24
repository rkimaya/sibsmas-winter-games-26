// Guess the Price deck — host-editable.
//
// IMPORTANT: every price below is a SAMPLE / placeholder based on a typical
// US retail price. Prices change and vary by store and region, so the host
// should verify (and edit) each price before the event. The game also lets
// the host edit the actual price on screen before each reveal.
// `icon` is a key the GuessPrice component maps to a local lucide icon —
// no hotlinked product images are used.

export type PriceIcon =
  | 'headphones' | 'gamepad' | 'blocks' | 'mixer' | 'dryer' | 'pot'
  | 'coffee' | 'ticket' | 'milk' | 'tree' | 'tumbler' | 'watch' | 'tv' | 'bike';

export interface PriceProduct {
  id: string;
  name: string;
  detail: string; // short descriptor shown under the name
  icon: PriceIcon;
  price: number; // sample price, USD
  currency: 'USD';
  sourceNote: 'Sample price — verify/edit before the event';
  dateChecked: '2026-12-24 (sample)';
}

const NOTE = 'Sample price — verify/edit before the event' as const;
const DATE = '2026-12-24 (sample)' as const;

export const PRICE_PRODUCTS: PriceProduct[] = [
  { id: 'airpods-pro', name: 'Wireless Noise-Cancelling Earbuds', detail: 'A popular pro model with a charging case', icon: 'headphones', price: 249, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'switch-oled', name: 'Handheld Game Console (OLED)', detail: 'The dockable one with detachable controllers', icon: 'gamepad', price: 349.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'lego-set', name: 'Large Building-Brick Set', detail: 'A mid-size set, roughly 1,000 pieces', icon: 'blocks', price: 99.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'stand-mixer', name: 'Tilt-Head Stand Mixer', detail: 'The classic countertop mixer bakers swear by', icon: 'mixer', price: 379.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'hair-dryer', name: 'Premium Hair Dryer', detail: 'The fancy salon-style one with attachments', icon: 'dryer', price: 429.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'pressure-cooker', name: 'Electric Pressure Cooker', detail: '6-quart multi-cooker for weeknight dinners', icon: 'pot', price: 89.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'latte', name: 'Grande Latte', detail: 'A 16 oz café latte, no extras', icon: 'coffee', price: 5.95, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'movie-ticket', name: 'Movie Ticket', detail: 'One adult evening ticket at a big-city cinema', icon: 'ticket', price: 17.5, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'milk', name: 'Gallon of Milk', detail: 'Whole milk from a typical US grocery store', icon: 'milk', price: 4.19, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'christmas-tree', name: 'Real Christmas Tree', detail: 'A fresh-cut 6-foot fir from a tree lot', icon: 'tree', price: 85, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'tumbler', name: 'Insulated 40 oz Tumbler', detail: 'The viral handled cup everyone carries', icon: 'tumbler', price: 45, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'smartwatch', name: 'Smartwatch', detail: 'The current base model with GPS', icon: 'watch', price: 399, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'tv', name: '55-inch 4K TV', detail: 'A mainstream smart TV for the living room', icon: 'tv', price: 449.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
  { id: 'bike', name: 'City Bicycle', detail: 'A basic hybrid bike from a big retailer', icon: 'bike', price: 329.99, currency: 'USD', sourceNote: NOTE, dateChecked: DATE },
];
