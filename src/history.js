import { createRandom } from './planet-generator.js';
import { generateSpecies } from './species.js';

function pick(random, values) { return values[Math.floor(random() * values.length)]; }
export function generateHistory(world, civilization) {
    const random = createRandom(`${world.seed}:history`);
    const life = generateSpecies(world);
    const count = 6 + Math.floor(random() * 5);
    const start = 80 + Math.floor(random() * 700);
    const topics = life.inhabited ? ['Origin of life', 'First settlements', 'Cultural awakening', 'Environmental turning point', 'Scientific breakthrough', 'Age of long voyages', 'First orbital signal', 'Archive era', 'Contact with the wider universe'] : ['Planetary formation', 'First atmospheric change', 'Mineral age', 'The great storm cycle', 'A quiet century of observation', 'First probe encounter'];
    const descriptions = life.inhabited ? ['Self-replicating chemistry gathered in sheltered waters.', 'The first permanent shelters rose around a reliable energy source.', 'A shared calendar and constellation myths connected distant habitats.', 'A shift in the climate forced new migration routes and inventions.', 'Researchers learned to read the planet’s oldest geological memory.', 'Explorers crossed the upper atmosphere and returned with new maps.', 'A deliberate signal announced that the world was listening.'] : ['The young world cooled into its present geological pattern.', 'Gases settled into the atmospheric envelope recorded today.', 'Volcanic and mineral activity shaped the surface into distinct regions.', 'A long weather cycle erased evidence of any early surface biology.', 'Automated instruments began a patient survey of the world.', 'The first visitors catalogued the planet as a possible future outpost.'];
    return Array.from({ length: count }, (_, index) => ({ era: `${start - Math.floor(index * (start / count))} MYA`, title: topics[index % topics.length], description: descriptions[index % descriptions.length] + (index === count - 1 && civilization?.exists ? ` ${civilization.name} began recording this era as the beginning of interplanetary history.` : '') }));
}
