import { createRandom } from './planet-generator.js';

const NAME_A = ['Aru', 'Vel', 'Nym', 'Oro', 'Iri', 'Kae', 'Seli', 'Thal', 'Vey', 'Uma'];
const NAME_B = ['vori', 'lith', 'ari', 'uun', 'essa', 'yra', 'on', 'eth', 'ai', 'ora'];
const FEATURES = ['opaline skin', 'silicate plates', 'wide membrane fins', 'velvet thermal fur', 'translucent fronds', 'segmented glass limbs', 'bioluminescent markings', 'three ringed eyes'];
const ABILITIES = ['can sense magnetic fields', 'stores sunlight in living tissue', 'communicates through polarized light', 'regenerates damaged organs', 'sings through solid rock', 'changes its skin reflectivity', 'breathes through its outer membrane', 'shares memories through touch'];

function pick(random, values) { return values[Math.floor(random() * values.length)]; }
function range(random, min, max, digits = 0) { const value = min + random() * (max - min); return digits ? value.toFixed(digits) : Math.round(value); }
function name(random, used) { let result; do { result = `${pick(random, NAME_A)}${pick(random, NAME_B)}`; } while (used.has(result)); used.add(result); return result; }

export function assessLifeSupport(world) {
    const temperature = world.temperature;
    const warm = temperature >= -40 && temperature <= 70;
    const gravity = world.gravity >= 0.35 && world.gravity <= 1.65;
    const atmosphere = world.category !== 'Gas Giant' && world.category !== 'Barren' && world.category !== 'Volcanic';
    const categoryBonus = { Ocean: 28, Forest: 34, Desert: 16, Crystalline: 12, Frozen: 8 }[world.category] || 0;
    const score = Math.round((warm ? 22 : 0) + (gravity ? 15 : 0) + (atmosphere ? 18 : 0) + categoryBonus + world.habitabilityScore * 0.28);
    const roll = createRandom(`${world.seed}:life`)();
    const inhabited = world.category !== 'Gas Giant' && world.category !== 'Barren' && score >= 48 && roll > (world.category === 'Volcanic' ? 0.8 : 0.16);
    return { score: Math.min(100, score), inhabited, status: inhabited ? 'INHABITED' : score > 25 ? 'UNEXPLORED' : 'BARREN' };
}

export function generateSpecies(world) {
    const support = assessLifeSupport(world);
    if (!support.inhabited) return { ...support, species: [] };
    const random = createRandom(`${world.seed}:species`);
    const count = 2 + Math.floor(random() * 4);
    const used = new Set();
    const habitatByCategory = {
        Ocean: 'sunlit shallows and abyssal trenches', Forest: 'canopy cities and root caverns', Desert: 'salt flats and cool underground aquifers',
        Frozen: 'subglacial oceans and geothermal vents', Crystalline: 'resonant crystal valleys'
    };
    const dietByCategory = { Ocean: ['filter-feeder', 'carnivorous swimmer', 'chemosynthetic grazer'], Forest: ['fruit and resin', 'fungal networks', 'omnivorous forager'], Desert: ['mineral sap', 'nocturnal hunter', 'photosynthetic dust'], Frozen: ['ice algae', 'thermal microbes', 'migratory plankton'], Crystalline: ['light-eating', 'silicate grazer', 'resonant spores'] };
    const species = Array.from({ length: count }, () => {
        const cold = world.temperature < -20;
        const hot = world.temperature > 45;
        return {
            name: name(random, used),
            physical: `${pick(random, FEATURES)}, ${range(random, .6, 3.8, 1)} metres tall, with ${pick(random, ['radial', 'bilateral', 'triangular'])} symmetry`,
            habitat: habitatByCategory[world.category] || 'sheltered terrain',
            diet: pick(random, dietByCategory[world.category] || ['omnivorous']),
            intelligence: pick(random, ['sentient', 'highly sentient', 'collective intelligence', 'proto-sentient']),
            lifespan: `${range(random, 18, 240)} local years`,
            adaptations: `${cold ? 'antifreeze proteins' : hot ? 'heat-shedding tissues' : pick(random, ['efficient oxygen exchange', 'low-light vision', 'pressure-resistant cells'])}; ${world.gravity > 1.25 ? 'dense load-bearing muscles' : 'lightweight skeletal lattice'}`,
            ability: pick(random, ABILITIES)
        };
    });
    return { ...support, species };
}
