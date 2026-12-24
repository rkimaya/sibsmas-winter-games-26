// Logo Showdown deck — host-editable.
// Add/remove entries freely; the game shuffles from whichever round types
// the host enables and never repeats a clue within one game.
// Logo clues are drawn as styled wordmarks / simple shapes in brand-ish
// colors (no hotlinked images), so `display` is what the room sees and
// `brand` is the hidden answer.

export type LogoRoundType = 'logo' | 'tagline' | 'commercial';

export interface LogoClue {
  id: string;
  brand: string; // answer
  display: string; // wordmark / letter shown on stage (may be empty for pure shapes)
  sub?: string; // small line under the wordmark, if any
  bg: string;
  fg: string;
  accent: string;
  motif: 'swoosh' | 'arches' | 'target' | 'stripes' | 'circle-star' | 'script' | 'block' | 'oval' | 'letter' | 'smile' | 'wave' | 'apple';
  hint: string; // host may read aloud if the room is stuck
}

export interface TaglineClue {
  id: string;
  brand: string; // answer brand
  beginning: string; // shown on stage
  completion: string; // hidden until reveal
}

export interface CommercialClue {
  id: string;
  brand: string; // answer
  description: string; // written description read/shown to the room
  campaign: string; // campaign name shown at reveal
}

export const LOGO_CLUES: LogoClue[] = [
  { id: 'nike', brand: 'Nike', display: '', bg: '#111111', fg: '#FFFFFF', accent: '#FFFFFF', motif: 'swoosh', hint: 'Athletic shoes and apparel.' },
  { id: 'mcdonalds', brand: "McDonald's", display: 'M', bg: '#DA291C', fg: '#FFC72C', accent: '#FFC72C', motif: 'arches', hint: 'Golden arches, fast food.' },
  { id: 'target', brand: 'Target', display: '', bg: '#FFFFFF', fg: '#CC0000', accent: '#CC0000', motif: 'target', hint: 'Big-box retailer with a bullseye.' },
  { id: 'adidas', brand: 'Adidas', display: 'adidas', bg: '#000000', fg: '#FFFFFF', accent: '#FFFFFF', motif: 'stripes', hint: 'Three stripes.' },
  { id: 'starbucks', brand: 'Starbucks', display: '', bg: '#00704A', fg: '#FFFFFF', accent: '#FFFFFF', motif: 'circle-star', hint: 'Coffeehouse chain; a siren lives in the green circle.' },
  { id: 'cocacola', brand: 'Coca-Cola', display: 'Coca-Cola', bg: '#F40009', fg: '#FFFFFF', accent: '#FFFFFF', motif: 'script', hint: 'The red can with white script.' },
  { id: 'lego', brand: 'LEGO', display: 'LEGO', bg: '#D01012', fg: '#FFFFFF', accent: '#FFD500', motif: 'block', hint: 'Building bricks from Denmark.' },
  { id: 'ikea', brand: 'IKEA', display: 'IKEA', bg: '#0058A3', fg: '#FFDB00', accent: '#FFDB00', motif: 'oval', hint: 'Flat-pack furniture, Swedish meatballs.' },
  { id: 'netflix', brand: 'Netflix', display: 'N', bg: '#000000', fg: '#E50914', accent: '#E50914', motif: 'letter', hint: 'Streaming service; the letter is ribbon-like.' },
  { id: 'amazon', brand: 'Amazon', display: 'amazon', bg: '#FFFFFF', fg: '#131921', accent: '#FF9900', motif: 'smile', hint: 'The arrow underneath points from a to z.' },
  { id: 'pepsi', brand: 'Pepsi', display: '', bg: '#FFFFFF', fg: '#005CB4', accent: '#E32934', motif: 'wave', hint: 'A red, white, and blue globe.' },
  { id: 'apple', brand: 'Apple', display: '', bg: '#F5F5F7', fg: '#1D1D1F', accent: '#1D1D1F', motif: 'apple', hint: 'Phones, laptops, and a bite taken out.' },
  { id: 'fedex', brand: 'FedEx', display: 'FedEx', bg: '#FFFFFF', fg: '#4D148C', accent: '#FF6600', motif: 'block', hint: 'Shipping company; look for the hidden arrow.' },
  { id: 'disney', brand: 'Disney', display: 'Disney', bg: '#113CCF', fg: '#FFFFFF', accent: '#FFFFFF', motif: 'script', hint: 'The castle, the mouse, the movies.' },
];

export const TAGLINE_CLUES: TaglineClue[] = [
  { id: 't-nike', brand: 'Nike', beginning: 'Just ___', completion: 'Do It' },
  { id: 't-mcdonalds', brand: "McDonald's", beginning: "I'm ___", completion: "Lovin' It" },
  { id: 't-loreal', brand: "L'Oréal", beginning: "Because you're ___", completion: 'worth it' },
  { id: 't-subway', brand: 'Subway', beginning: 'Eat ___', completion: 'Fresh' },
  { id: 't-kfc', brand: 'KFC', beginning: "Finger lickin' ___", completion: 'good' },
  { id: 't-mastercard', brand: 'Mastercard', beginning: "There are some things money can't buy. For everything else, there's ___", completion: 'Mastercard' },
  { id: 't-statefarm', brand: 'State Farm', beginning: 'Like a good neighbor, ___', completion: 'State Farm is there' },
  { id: 't-skittles', brand: 'Skittles', beginning: 'Taste the ___', completion: 'Rainbow' },
  { id: 't-mms', brand: "M&M's", beginning: 'Melts in your mouth, ___', completion: 'not in your hands' },
  { id: 't-debeers', brand: 'De Beers', beginning: 'A diamond is ___', completion: 'forever' },
  { id: 't-burgerking', brand: 'Burger King', beginning: 'Have it ___', completion: 'your way' },
  { id: 't-maybelline', brand: 'Maybelline', beginning: "Maybe she's born with it. Maybe it's ___", completion: 'Maybelline' },
  { id: 't-capitalone', brand: 'Capital One', beginning: "What's in your ___?", completion: 'wallet' },
  { id: 't-allstate', brand: 'Allstate', beginning: "You're in good hands with ___", completion: 'Allstate' },
];

export const COMMERCIAL_CLUES: CommercialClue[] = [
  { id: 'c-coke-trucks', brand: 'Coca-Cola', campaign: 'Holidays Are Coming', description: 'A convoy of glowing red trucks rolls through a snowy town at night while a choir sings that the holidays are coming.' },
  { id: 'c-budweiser', brand: 'Budweiser', campaign: 'Clydesdales', description: 'A team of giant Clydesdale horses pulls a red wagon through the snow, often befriending a puppy along the way.' },
  { id: 'c-apple1984', brand: 'Apple', campaign: '1984', description: 'In a grey dystopia, a woman in bright shorts sprints down an aisle and hurls a sledgehammer at a giant screen.' },
  { id: 'c-oldspice', brand: 'Old Spice', campaign: 'The Man Your Man Could Smell Like', description: 'A man in a towel tells you to look at your man, then back at him, while the scenery impossibly changes around him.' },
  { id: 'c-geico', brand: 'GEICO', campaign: 'The Gecko', description: 'A small green lizard with a British accent keeps explaining that fifteen minutes could save you money on car insurance.' },
  { id: 'c-progressive', brand: 'Progressive', campaign: 'Flo', description: 'An enthusiastic insurance clerk in a white apron and a name tag works in a stark white store full of insurance boxes.' },
  { id: 'c-snickers', brand: 'Snickers', campaign: "You're Not You When You're Hungry", description: 'Betty White gets tackled in a backyard football game, eats a candy bar, and turns back into a young player.' },
  { id: 'c-mms-santa', brand: "M&M's", campaign: 'They Do Exist', description: 'Two candy characters tiptoe downstairs on Christmas Eve, meet Santa, and both faint in shock.' },
  { id: 'c-hershey', brand: "Hershey's Kisses", campaign: 'Christmas Bells', description: 'Chocolate kisses arranged like handbells ring out “We Wish You a Merry Christmas,” with one wiping its brow at the end.' },
  { id: 'c-corona', brand: 'Corona', campaign: 'O Tannenpalm', description: 'On a quiet beach at night, a single palm tree suddenly lights up with Christmas lights while someone whistles.' },
  { id: 'c-dosequis', brand: 'Dos Equis', campaign: 'The Most Interesting Man in the World', description: 'A silver-bearded gentleman is praised for absurd feats, then advises you to stay thirsty.' },
  { id: 'c-always', brand: 'Always', campaign: 'Like a Girl', description: 'People are asked to run, throw, and fight “like a girl” — then young girls show what that really looks like.' },
];
