import { createRandom } from './planet-generator.js';

const SYLLABLES = ['ae', 'vo', 'ka', 'shi', 'ul', 'ren', 'tai', 'om', 'qel', 'iri', 'saa', 'ny'];
const MEANINGS = ['star', 'home', 'water', 'friend', 'sky', 'memory', 'fire', 'journey', 'life', 'truth'];
function pick(random, values) { return values[Math.floor(random() * values.length)]; }
function word(random) { return `${pick(random, SYLLABLES)}${pick(random, SYLLABLES)}${random() > .45 ? pick(random, SYLLABLES) : ''}`; }

export function generateLanguage(world, civilization) {
    if (!civilization?.exists) return { exists: false };
    const random = createRandom(`${world.seed}:language`);
    const words = MEANINGS.map((meaning) => ({ word: word(random), meaning }));
    return { exists: true, name: `${pick(random, ['Aev', 'Koru', 'Velic', 'Numa', 'Thalen'])} ${pick(random, ['cant', 'script', 'tongue', 'lingua'])}`, writing: pick(random, ['spiral glyphs written from the centre outward', 'vertical knot marks etched into crystal', 'three-line light notation', 'braided pictograms']), pronunciation: pick(random, ['Vowels are long and open; doubled consonants are whispered.', 'Stress falls on the second syllable; q is a soft click.', 'Words end in vowels and r is lightly rolled.']), words, greeting: `${words[3].word} ${words[1].word}`, motto: `${words[9].word} ${words[7].word} ${words[0].word}` };
}
