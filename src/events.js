import { createRandom } from './planet-generator.js';

const EVENT_TYPES = [
    { type: 'science', title: 'Scientific breakthrough', description: 'A new model of the planet unlocks a more efficient research cycle.', chance: 0.2, delta: { technology: 2.4, science: 5, education: 1 } },
    { type: 'resource', title: 'Rare resource discovered', description: 'Survey teams locate a deep reserve that eases material pressure.', chance: 0.16, delta: { resources: 10, infrastructure: 1.5 } },
    { type: 'environment', title: 'Environmental shift', description: 'A long climate cycle changes the conditions around several settlements.', chance: 0.16, delta: { stability: -7, resources: -4, population: -0.08 } },
    { type: 'energy', title: 'Energy shortage', description: 'Demand briefly outpaces production across the oldest habitats.', chance: 0.12, delta: { energy: -9, infrastructure: -2, stability: -3 } },
    { type: 'culture', title: 'Cultural renaissance', description: 'Artists and educators create a shared tradition that strengthens cooperation.', chance: 0.14, delta: { education: 5, stability: 4, science: 1.5 } },
    { type: 'species', title: 'New species catalogued', description: 'Biologists confirm a previously unseen branch of native life.', chance: 0.1, delta: { science: 3, education: 2, stability: 1 } },
    { type: 'space', title: 'Space exploration milestone', description: 'A crewed probe completes the first durable survey beyond the local orbit.', chance: 0.07, delta: { technology: 4, science: 4, infrastructure: 3 } },
    { type: 'restoration', title: 'Ecological restoration', description: 'A damaged habitat is repaired and returns to the planetary cycle.', chance: 0.05, delta: { stability: 8, resources: 5, population: 0.05 } }
];

export function createEvent(world, state) {
    const random = createRandom(`${world.seed}:event:${state.years}:${state.decisionCount}`);
    const roll = random();
    let cursor = 0;
    const selected = EVENT_TYPES.find((event) => { cursor += event.chance; return roll < cursor; });
    if (!selected) return null;
    return { id: `${world.seed}-${state.years}-${state.decisionCount}`, year: state.years, type: selected.type, title: selected.title, description: selected.description, delta: { ...selected.delta } };
}

export function createDecisionEvent(world, state, decision) {
    return { id: `${world.seed}-decision-${state.years}-${state.decisionCount}`, year: state.years, type: 'decision', title: decision.title, description: decision.consequence, delta: { ...decision.delta } };
}
