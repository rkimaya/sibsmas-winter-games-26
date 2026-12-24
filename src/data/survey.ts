// Survey Says data.
//
// IMPORTANT: The points below are curated game points invented for this
// family game show. They are NOT real survey results and do not come from
// any poll. Answers are ordered by how likely we guessed a family might
// say them, and each question's points sum to 100 for tidiness.
//
// To edit: add/remove questions freely. Each answer needs `text`, `points`,
// and `synonyms` (alternate phrasings the matcher should accept). Matching
// is fuzzy (case/punctuation-insensitive, containment, small typos), so
// synonyms only need to cover genuinely different wordings.

export interface SurveyAnswer {
  text: string;
  points: number;
  synonyms: string[];
}

export interface SurveyQuestion {
  id: string;
  question: string;
  answers: SurveyAnswer[];
}

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'on-tree',
    question: 'Name something you put on a Christmas tree',
    answers: [
      { text: 'Ornaments', points: 32, synonyms: ['ornament', 'baubles', 'bauble', 'bulbs', 'decorations', 'decoration'] },
      { text: 'Lights', points: 24, synonyms: ['light', 'christmas lights', 'string lights', 'fairy lights'] },
      { text: 'A star', points: 16, synonyms: ['star', 'tree topper star', 'topper'] },
      { text: 'An angel', points: 10, synonyms: ['angel', 'tree topper angel'] },
      { text: 'Tinsel', points: 8, synonyms: ['icicles'] },
      { text: 'Garland', points: 6, synonyms: ['beads', 'popcorn garland', 'ribbon'] },
      { text: 'Candy canes', points: 4, synonyms: ['candy cane'] },
    ],
  },
  {
    id: 'christmas-movie',
    question: 'Name a Christmas movie families watch every year',
    answers: [
      { text: 'Home Alone', points: 28, synonyms: [] },
      { text: 'Elf', points: 22, synonyms: ['elf the movie'] },
      { text: 'The Grinch', points: 18, synonyms: ['how the grinch stole christmas', 'grinch'] },
      { text: 'A Christmas Story', points: 12, synonyms: ['christmas story'] },
      { text: "It's a Wonderful Life", points: 8, synonyms: ['wonderful life'] },
      { text: 'The Polar Express', points: 7, synonyms: ['polar express'] },
      { text: 'Miracle on 34th Street', points: 5, synonyms: ['miracle on thirty fourth street'] },
    ],
  },
  {
    id: 'christmas-eve',
    question: 'Name something people do on Christmas Eve',
    answers: [
      { text: 'Wrap presents', points: 26, synonyms: ['wrap gifts', 'wrapping presents', 'wrapping gifts', 'wrap'] },
      { text: 'Bake cookies', points: 20, synonyms: ['bake', 'baking', 'make cookies', 'baking cookies'] },
      { text: 'Watch Christmas movies', points: 16, synonyms: ['watch a movie', 'watch movies', 'movie night'] },
      { text: 'Go to a church service', points: 12, synonyms: ['church', 'midnight mass', 'go to church', 'service'] },
      { text: 'Open one gift early', points: 10, synonyms: ['open a present', 'open one present', 'open gifts'] },
      { text: 'Hang stockings', points: 8, synonyms: ['hang up stockings', 'put up stockings', 'stockings'] },
      { text: 'Leave cookies for Santa', points: 8, synonyms: ['cookies for santa', 'leave out cookies', 'milk and cookies'] },
    ],
  },
  {
    id: 'gift-for-kids',
    question: 'Name a popular Christmas gift for a kid',
    answers: [
      { text: 'Toys', points: 30, synonyms: ['toy'] },
      { text: 'Video games', points: 22, synonyms: ['video game', 'games', 'game console', 'console', 'nintendo', 'playstation', 'xbox'] },
      { text: 'A bicycle', points: 16, synonyms: ['bike', 'bicycle'] },
      { text: 'A doll', points: 12, synonyms: ['doll', 'dolls', 'barbie'] },
      { text: 'Building sets', points: 10, synonyms: ['lego', 'legos', 'blocks', 'building blocks'] },
      { text: 'Books', points: 6, synonyms: ['book'] },
      { text: 'Clothes', points: 4, synonyms: ['clothing', 'sweater', 'pajamas', 'socks'] },
    ],
  },
  {
    id: 'in-stocking',
    question: 'Name something you might find in a Christmas stocking',
    answers: [
      { text: 'Candy', points: 34, synonyms: ['chocolate', 'candy cane', 'candy canes', 'sweets'] },
      { text: 'Small toys', points: 20, synonyms: ['toys', 'toy', 'small toy'] },
      { text: 'A gift card', points: 16, synonyms: ['gift cards', 'giftcard'] },
      { text: 'Socks', points: 12, synonyms: ['sock'] },
      { text: 'An ornament', points: 8, synonyms: ['ornament'] },
      { text: 'An orange', points: 6, synonyms: ['orange', 'fruit', 'tangerine', 'clementine'] },
      { text: 'Money', points: 4, synonyms: ['cash', 'coins', 'coin'] },
    ],
  },
  {
    id: 'reindeer',
    question: "Name one of Santa's reindeer",
    answers: [
      { text: 'Rudolph', points: 38, synonyms: ['rudolph the red nosed reindeer'] },
      { text: 'Dasher', points: 14, synonyms: [] },
      { text: 'Dancer', points: 12, synonyms: [] },
      { text: 'Prancer', points: 10, synonyms: [] },
      { text: 'Vixen', points: 8, synonyms: [] },
      { text: 'Comet', points: 7, synonyms: [] },
      { text: 'Cupid', points: 6, synonyms: [] },
      { text: 'Blitzen', points: 5, synonyms: ['blitsen'] },
    ],
  },
  {
    id: 'christmas-baking',
    question: 'Name something people bake at Christmas',
    answers: [
      { text: 'Gingerbread cookies', points: 28, synonyms: ['gingerbread', 'gingerbread men', 'gingerbread house'] },
      { text: 'Sugar cookies', points: 24, synonyms: ['cookies', 'cookie', 'christmas cookies'] },
      { text: 'Fruitcake', points: 12, synonyms: ['fruit cake'] },
      { text: 'Pie', points: 12, synonyms: ['apple pie', 'pumpkin pie', 'pecan pie'] },
      { text: 'Cinnamon rolls', points: 10, synonyms: ['cinnamon roll'] },
      { text: 'Brownies', points: 8, synonyms: ['brownie'] },
      { text: 'Bread', points: 6, synonyms: ['banana bread', 'loaf'] },
    ],
  },
  {
    id: 'santa-associated',
    question: 'Name something associated with Santa Claus',
    answers: [
      { text: 'Red suit', points: 28, synonyms: ['suit', 'red coat', 'red outfit'] },
      { text: 'White beard', points: 22, synonyms: ['beard'] },
      { text: 'Sleigh', points: 18, synonyms: ['santa sleigh', 'sled'] },
      { text: 'Reindeer', points: 14, synonyms: ['reindeers'] },
      { text: 'Sack of toys', points: 10, synonyms: ['sack', 'bag of toys', 'toy sack', 'bag'] },
      { text: 'Black boots', points: 8, synonyms: ['boots', 'boot'] },
    ],
  },
  {
    id: 'holiday-place',
    question: 'Name a place people go during the holidays',
    answers: [
      { text: "Grandma's house", points: 32, synonyms: ['grandparents house', 'grandma', 'family home', 'home', 'relatives house', 'parents house'] },
      { text: 'Church', points: 18, synonyms: ['church service', 'mass'] },
      { text: 'The mall', points: 16, synonyms: ['mall', 'shopping', 'stores', 'shopping mall'] },
      { text: 'The airport', points: 12, synonyms: ['airport'] },
      { text: 'The mountains', points: 10, synonyms: ['ski resort', 'mountains', 'skiing', 'cabin'] },
      { text: 'The beach', points: 7, synonyms: ['beach', 'somewhere warm', 'hawaii', 'mexico'] },
      { text: 'An ice rink', points: 5, synonyms: ['ice rink', 'skating rink', 'ice skating'] },
    ],
  },
  {
    id: 'ruin-dinner',
    question: 'Name something that could ruin Christmas dinner',
    answers: [
      { text: 'Burnt food', points: 30, synonyms: ['burnt turkey', 'burned food', 'burnt', 'overcooked turkey', 'dry turkey'] },
      { text: 'Running out of food', points: 18, synonyms: ['not enough food', 'no food', 'ran out of food'] },
      { text: 'A family argument', points: 16, synonyms: ['argument', 'fight', 'family fight', 'arguing'] },
      { text: 'A power outage', points: 12, synonyms: ['power out', 'blackout', 'no power', 'electricity goes out'] },
      { text: 'Guests arriving late', points: 10, synonyms: ['late guests', 'guests late', 'people are late'] },
      { text: 'Bad weather', points: 8, synonyms: ['snowstorm', 'storm', 'blizzard', 'weather'] },
      { text: 'A broken oven', points: 6, synonyms: ['oven breaks', 'broken stove', 'oven not working'] },
    ],
  },
  {
    id: 'christmas-song',
    question: 'Name a famous Christmas song',
    answers: [
      { text: 'Jingle Bells', points: 30, synonyms: [] },
      { text: 'Silent Night', points: 20, synonyms: [] },
      { text: 'Rudolph the Red-Nosed Reindeer', points: 16, synonyms: ['rudolph'] },
      { text: 'White Christmas', points: 12, synonyms: [] },
      { text: 'Deck the Halls', points: 8, synonyms: ['deck the hall'] },
      { text: 'Frosty the Snowman', points: 8, synonyms: ['frosty'] },
      { text: 'All I Want for Christmas Is You', points: 6, synonyms: ['all i want for christmas'] },
    ],
  },
  {
    id: 'party-outfit',
    question: 'Name something people wear to a Christmas party',
    answers: [
      { text: 'An ugly Christmas sweater', points: 34, synonyms: ['ugly sweater', 'christmas sweater', 'sweater'] },
      { text: 'A red outfit', points: 20, synonyms: ['red dress', 'red', 'dress'] },
      { text: 'A Santa hat', points: 18, synonyms: ['santa hat', 'hat'] },
      { text: 'Pajamas', points: 12, synonyms: ['pjs', 'christmas pajamas', 'matching pajamas'] },
      { text: 'A suit', points: 8, synonyms: ['suit', 'tie'] },
      { text: 'Something sparkly', points: 8, synonyms: ['sparkles', 'sequins', 'glitter', 'sparkly dress'] },
    ],
  },
  {
    id: 'when-it-snows',
    question: 'Name something people do when it snows',
    answers: [
      { text: 'Build a snowman', points: 28, synonyms: ['snowman', 'make a snowman'] },
      { text: 'Have a snowball fight', points: 22, synonyms: ['snowball fight', 'throw snowballs'] },
      { text: 'Go sledding', points: 20, synonyms: ['sledding', 'sled', 'tobogganing'] },
      { text: 'Drink hot chocolate', points: 14, synonyms: ['hot chocolate', 'hot cocoa', 'cocoa'] },
      { text: 'Shovel the driveway', points: 9, synonyms: ['shovel', 'shoveling', 'shovel snow'] },
      { text: 'Go skiing', points: 7, synonyms: ['ski', 'skiing'] },
    ],
  },
  {
    id: 'hard-to-wrap',
    question: 'Name a gift that is hard to wrap',
    answers: [
      { text: 'A bicycle', points: 26, synonyms: ['bike', 'bicycle'] },
      { text: 'A ball', points: 22, synonyms: ['basketball', 'football', 'soccer ball', 'ball'] },
      { text: 'A stuffed animal', points: 18, synonyms: ['teddy bear', 'stuffed toy', 'plush'] },
      { text: 'A guitar', points: 12, synonyms: ['guitar'] },
      { text: 'A plant', points: 10, synonyms: ['plant', 'flowers'] },
      { text: 'A skateboard', points: 7, synonyms: ['skateboard'] },
      { text: 'A puppy', points: 5, synonyms: ['puppy', 'dog', 'kitten', 'cat'] },
    ],
  },
];
