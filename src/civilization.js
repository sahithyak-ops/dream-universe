import { createRandom } from './planet-generator.js';
import { generateSpecies, assessLifeSupport } from './species.js';

const FIRST = ['The', 'Astra', 'Vel', 'Cinder', 'Lumen', 'Orion', 'Serein', 'Morrow'];
const SECOND = ['Concord', 'Accord', 'Ascendancy', 'Hearths', 'Assembly', 'League', 'Enclave', 'Continuum'];
function pick(random, values) { return values[Math.floor(random() * values.length)]; }
function title(random, values) { return `${pick(random, values)} ${pick(random, SECOND)}`; }

export function generateCivilization(world) {
    const life = generateSpecies(world);
    const random = createRandom(`${world.seed}:civilization`);
    const intelligent = life.species.find((item) => ['sentient', 'highly sentient', 'collective intelligence'].includes(item.intelligence));
    const suitable = assessLifeSupport(world).score >= 62 && intelligent;
    if (!suitable) return { exists: false, life, reason: life.inhabited ? 'No species has established a planetary-scale civilization.' : 'No stable biosphere has been confirmed.' };
    const energy = { Ocean: 'tidal generators', Forest: 'bioelectric mycelia', Desert: 'orbital solar arrays', Frozen: 'geothermal wells', Crystalline: 'resonant crystal reactors' }[world.category] || 'thermal gradients';
    const tech = world.resources.some((resource) => /crystal|glass|alloy|ore/i.test(resource)) ? 'advanced materials science' : 'mature ecological engineering';
    const name = title(random, FIRST);
    return {
        exists: true, life, name, population: `${(1.4 + random() * 98).toFixed(1)} billion`, capital: `${pick(random, ['Auralis', 'Neme', 'Veyra', 'Keth', 'Orris', 'Liora'])} ${pick(random, ['Prime', 'Underlight', 'Station', 'Reach', 'Crown'])}`,
        government: pick(random, ['council of ecological stewards', 'rotating city-synod', 'federated habitat republic', 'hereditary guild compact']),
        culture: pick(random, ['They mark each season with communal light sculptures and oral star maps.', 'Their oldest tradition is a silent migration beneath the night sky.', 'Every household keeps a living archive of ancestors and weather patterns.']),
        energy, technology: tech, architecture: pick(random, ['terraced habitats grown from living wood', 'pressure-sealed towers beneath the ice', 'floating reef platforms linked by light bridges', 'heat-shielded arcologies carved into canyon walls', 'resonant crystalline chambers']),
        transportation: pick(random, ['magnetic sail skiffs', 'subsurface rail and glider craft', 'tidal lift capsules', 'silent canopy walkers', 'orbital elevator pods']),
        economy: pick(random, ['knowledge exchange and mineral stewardship', 'water rights and living-material craft', 'energy credits backed by tidal output', 'scientific services and curated seed banks']),
        achievements: pick(random, ['mapped the planet’s deep mantle without drilling', 'built a weather-stabilising orbital lattice', 'decoded the memory patterns of their biosphere', 'created the first self-repairing habitat']),
        discoveries: pick(random, ['a dormant moon signal that mirrors their oldest songs', 'a crystal capable of storing atmospheric history', 'a native microbe that cleans toxic metals', 'a stable passage through the planet’s magnetic storms'])
    };
}
