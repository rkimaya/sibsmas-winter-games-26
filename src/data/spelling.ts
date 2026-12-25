// Spelling Bee word lists — host-editable.
// Each round both players get a word from the same list. The screen shows only
// the word's number (M7, H3); the host looks it up in the host panel. Every
// sentence must contain the word exactly, because the screen blanks it out.

export type Difficulty = 'medium' | 'hard';

export interface SpellingWord {
  word: string;
  definition: string;
  partOfSpeech: string;
  sentence: string;
}

export const SPELLING_WORDS: Record<Difficulty, SpellingWord[]> = {
  medium: [
    { word: 'conscientious', definition: 'Careful, thorough, and responsible.', partOfSpeech: 'adjective', sentence: 'She was conscientious about checking every detail before submitting the project.' },
    { word: 'embarrassment', definition: 'A feeling of awkwardness or shame.', partOfSpeech: 'noun', sentence: 'He turned red with embarrassment when he realized his microphone was on.' },
    { word: 'exaggerate', definition: 'To make something seem greater or more extreme than it is.', partOfSpeech: 'verb', sentence: 'Don’t exaggerate how difficult the hike was.' },
    { word: 'miscellaneous', definition: 'Made up of various different things.', partOfSpeech: 'adjective', sentence: 'The drawer was filled with miscellaneous cables and supplies.' },
    { word: 'perseverance', definition: 'Continued effort despite difficulty.', partOfSpeech: 'noun', sentence: 'Her perseverance helped her finish the marathon.' },
    { word: 'maintenance', definition: 'The process of keeping something in good condition.', partOfSpeech: 'noun', sentence: 'Regular maintenance can help the car last longer.' },
    { word: 'privilege', definition: 'A special advantage or benefit.', partOfSpeech: 'noun', sentence: 'It was a privilege to be invited to the ceremony.' },
    { word: 'acquaintance', definition: 'Someone you know, but not necessarily well.', partOfSpeech: 'noun', sentence: 'I ran into an old acquaintance at the airport.' },
    { word: 'definitely', definition: 'Without doubt; certainly.', partOfSpeech: 'adverb', sentence: 'We are definitely going to the party this weekend.' },
    { word: 'occurrence', definition: 'Something that happens; an event.', partOfSpeech: 'noun', sentence: 'Snow in this part of the city is a rare occurrence.' },
    { word: 'recommendation', definition: 'A suggestion or endorsement.', partOfSpeech: 'noun', sentence: 'I booked the restaurant based on her recommendation.' },
    { word: 'entrepreneur', definition: 'Someone who starts and runs a business.', partOfSpeech: 'noun', sentence: 'The entrepreneur launched her first company while still in college.' },
    { word: 'questionnaire', definition: 'A set of questions used to collect information.', partOfSpeech: 'noun', sentence: 'Everyone completed a questionnaire before the workshop.' },
    { word: 'convenient', definition: 'Easy to use or suitable for a particular situation.', partOfSpeech: 'adjective', sentence: 'The train station is in a convenient spot near the hotel.' },
    { word: 'simultaneous', definition: 'Happening at the same time.', partOfSpeech: 'adjective', sentence: 'The fireworks and the music were simultaneous.' },
    { word: 'unnecessary', definition: 'Not needed or required.', partOfSpeech: 'adjective', sentence: 'Adding another meeting would be unnecessary.' },
    { word: 'pronunciation', definition: 'The way a word is spoken.', partOfSpeech: 'noun', sentence: 'The teacher corrected his pronunciation of the French word.' },
    { word: 'irresistible', definition: 'Too appealing or tempting to refuse.', partOfSpeech: 'adjective', sentence: 'The smell of freshly baked cookies was irresistible.' },
    { word: 'hierarchy', definition: 'A system in which people or things are ranked.', partOfSpeech: 'noun', sentence: 'The company has a clear management hierarchy.' },
    { word: 'surveillance', definition: 'Close observation, usually for security purposes.', partOfSpeech: 'noun', sentence: 'The building uses surveillance cameras to monitor its entrances.' },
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

/** The word's number in the host panel: M7 is the seventh medium word. */
export const wordNumber = (d: Difficulty, word: string) =>
  `${d[0].toUpperCase()}${SPELLING_WORDS[d].findIndex((w) => w.word === word) + 1}`;

/** The sentence with a gap where the word goes. */
export const gapSentence = ({ word, sentence }: SpellingWord) => sentence.replace(new RegExp(word, 'i'), '_____');
