// Spelling Bee word lists — host-editable.
// Each round both players get a word from the same difficulty (a balanced
// pair). The word itself is host-only on screen until after the attempt;
// definition / part of speech / sentence are there for the host to read aloud.

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface SpellingWord {
  word: string;
  definition: string;
  partOfSpeech: string;
  sentence: string;
}

export const SPELLING_WORDS: Record<Difficulty, SpellingWord[]> = {
  easy: [
    { word: 'mitten', definition: 'A glove with one section for the thumb and one for the fingers.', partOfSpeech: 'noun', sentence: 'She lost one mitten in the snow.' },
    { word: 'cocoa', definition: 'A hot drink made from powdered chocolate.', partOfSpeech: 'noun', sentence: 'We drank cocoa by the fire.' },
    { word: 'jingle', definition: 'To make a light ringing sound.', partOfSpeech: 'verb', sentence: 'The bells jingle on the sleigh.' },
    { word: 'ribbon', definition: 'A narrow strip of fabric used for tying or decorating.', partOfSpeech: 'noun', sentence: 'He tied a red ribbon around the gift.' },
    { word: 'candle', definition: 'A stick of wax with a wick that burns to give light.', partOfSpeech: 'noun', sentence: 'One candle glowed in the window.' },
    { word: 'frosty', definition: 'Covered with frost; very cold.', partOfSpeech: 'adjective', sentence: 'The frosty morning made the grass sparkle.' },
    { word: 'cookie', definition: 'A small, flat, sweet baked treat.', partOfSpeech: 'noun', sentence: 'Grandma baked a ginger cookie for each of us.' },
    { word: 'sleigh', definition: 'A vehicle on runners used for traveling over snow.', partOfSpeech: 'noun', sentence: 'The sleigh glided across the frozen lake.' },
    { word: 'chimney', definition: 'A vertical pipe or structure that carries smoke from a fire.', partOfSpeech: 'noun', sentence: 'Smoke curled from the chimney all evening.' },
    { word: 'stocking', definition: 'A long sock, often hung up to be filled with gifts.', partOfSpeech: 'noun', sentence: 'Her stocking hung from the mantel.' },
    { word: 'winter', definition: 'The coldest season of the year.', partOfSpeech: 'noun', sentence: 'Winter arrived with the first snowfall.' },
    { word: 'holly', definition: 'An evergreen shrub with spiny leaves and red berries.', partOfSpeech: 'noun', sentence: 'A sprig of holly decorated the door.' },
    { word: 'carol', definition: 'A joyful song, especially one sung at Christmas.', partOfSpeech: 'noun', sentence: 'The choir sang a carol in the square.' },
    { word: 'tinsel', definition: 'Shiny strips of material used as decoration.', partOfSpeech: 'noun', sentence: 'Tinsel shimmered on every branch.' },
    { word: 'eggnog', definition: 'A rich drink made with milk, eggs, and spices.', partOfSpeech: 'noun', sentence: 'He sprinkled nutmeg over the eggnog.' },
    { word: 'wreath', definition: 'A ring of leaves or flowers used as decoration.', partOfSpeech: 'noun', sentence: 'A wreath of pine hung on the gate.' },
  ],
  medium: [
    { word: 'mistletoe', definition: 'A plant with white berries, traditionally hung as a Christmas decoration.', partOfSpeech: 'noun', sentence: 'They hung mistletoe above the doorway.' },
    { word: 'ornament', definition: 'An object used to decorate something.', partOfSpeech: 'noun', sentence: 'Each ornament on the tree told a story.' },
    { word: 'reindeer', definition: 'A large deer of northern regions, kept for pulling sleds.', partOfSpeech: 'noun', sentence: 'The reindeer pulled the sled through the drifts.' },
    { word: 'blizzard', definition: 'A severe snowstorm with strong winds.', partOfSpeech: 'noun', sentence: 'The blizzard closed every road in town.' },
    { word: 'cinnamon', definition: 'A warm spice made from the bark of a tropical tree.', partOfSpeech: 'noun', sentence: 'Cinnamon filled the kitchen with its scent.' },
    { word: 'fireplace', definition: 'A structure in a room where a fire can be built.', partOfSpeech: 'noun', sentence: 'Stockings lined the fireplace.' },
    { word: 'peppermint', definition: 'A mint plant, or the strong flavor made from it.', partOfSpeech: 'noun', sentence: 'The candy cane tasted of peppermint.' },
    { word: 'garland', definition: 'A wreath or chain of leaves, flowers, or tinsel.', partOfSpeech: 'noun', sentence: 'A garland of evergreen wrapped the staircase.' },
    { word: 'icicle', definition: 'A hanging spike of ice formed by dripping water freezing.', partOfSpeech: 'noun', sentence: 'An icicle glittered from the roof edge.' },
    { word: 'toboggan', definition: 'A long, flat-bottomed sled.', partOfSpeech: 'noun', sentence: 'Four of us piled onto the toboggan.' },
    { word: 'chestnut', definition: 'The edible nut of the chestnut tree.', partOfSpeech: 'noun', sentence: 'A roasted chestnut warmed his hands.' },
    { word: 'cranberry', definition: 'A small, tart red berry.', partOfSpeech: 'noun', sentence: 'Cranberry sauce sat beside the turkey.' },
    { word: 'evergreen', definition: 'A plant that keeps its green leaves all year.', partOfSpeech: 'noun', sentence: 'The evergreen stayed bright through January.' },
    { word: 'solstice', definition: 'The day when the sun is farthest from the equator, giving the longest or shortest day.', partOfSpeech: 'noun', sentence: 'The winter solstice brought the longest night.' },
    { word: 'nutcracker', definition: 'A device for cracking nuts, often shaped like a figure.', partOfSpeech: 'noun', sentence: 'The wooden nutcracker stood guard by the tree.' },
    { word: 'gingerbread', definition: 'A spiced cake or cookie flavored with ginger.', partOfSpeech: 'noun', sentence: 'They built a gingerbread house together.' },
  ],
  hard: [
    { word: 'poinsettia', definition: 'A plant with bright red leaves, popular at Christmas.', partOfSpeech: 'noun', sentence: 'A poinsettia sat in the center of the table.' },
    { word: 'frankincense', definition: 'An aromatic resin burned as incense.', partOfSpeech: 'noun', sentence: 'Frankincense was one of the gifts of the Magi.' },
    { word: 'myrrh', definition: 'A fragrant gum resin used in perfume and incense.', partOfSpeech: 'noun', sentence: 'Myrrh has been prized since ancient times.' },
    { word: 'kaleidoscope', definition: 'A tube with mirrors and colored pieces that form changing patterns.', partOfSpeech: 'noun', sentence: 'The lights looked like a kaleidoscope.' },
    { word: 'mnemonic', definition: 'A device or pattern that helps you remember something.', partOfSpeech: 'noun', sentence: 'She used a mnemonic to recall the list.' },
    { word: 'onomatopoeia', definition: 'A word that imitates the sound it describes, like buzz.', partOfSpeech: 'noun', sentence: 'Onomatopoeia makes poetry fun to read aloud.' },
    { word: 'conscientious', definition: 'Careful and thorough in doing one’s work or duty.', partOfSpeech: 'adjective', sentence: 'The conscientious elf checked every toy twice.' },
    { word: 'questionnaire', definition: 'A set of written questions for gathering information.', partOfSpeech: 'noun', sentence: 'Please fill out the questionnaire before Friday.' },
    { word: 'embarrassment', definition: 'A feeling of shame or awkwardness.', partOfSpeech: 'noun', sentence: 'He laughed off the embarrassment.' },
    { word: 'occurrence', definition: 'An incident or event.', partOfSpeech: 'noun', sentence: 'Snow in April is a rare occurrence here.' },
    { word: 'millennium', definition: 'A period of one thousand years.', partOfSpeech: 'noun', sentence: 'The cathedral has stood for a millennium.' },
    { word: 'sacrilegious', definition: 'Showing disrespect toward something sacred.', partOfSpeech: 'adjective', sentence: 'It felt sacrilegious to skip the family toast.' },
    { word: 'supersede', definition: 'To take the place of something.', partOfSpeech: 'verb', sentence: 'The new schedule will supersede the old one.' },
    { word: 'rendezvous', definition: 'A meeting at an agreed time and place.', partOfSpeech: 'noun', sentence: 'Their rendezvous was set for the village square.' },
    { word: 'silhouette', definition: 'The dark outline of a shape against a lighter background.', partOfSpeech: 'noun', sentence: 'The silhouette of the tree filled the window.' },
    { word: 'chandelier', definition: 'A large, branched decorative light fixture hanging from a ceiling.', partOfSpeech: 'noun', sentence: 'Crystals sparkled on the chandelier.' },
  ],
};
