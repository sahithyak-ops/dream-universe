import assert from 'node:assert/strict';
import test from 'node:test';
import { CATEGORIES, generatePlanet } from '../src/planet-generator.js';
import { generateCivilization } from '../src/civilization.js';
import { generateHistory } from '../src/history.js';
import { generateLanguage } from '../src/language.js';
import { generateSpecies } from '../src/species.js';
import { applyDecision, advanceSimulation, createInitialSimulation, getDecisions, jumpToYear, loadSimulation, resetSimulation } from '../src/simulation.js';

function findCivilizedPlanet() {
    for (let index = 0; index < 2000; index += 1) {
        const world = generatePlanet(`TEST-CIV-${index}`);
        const civilization = generateCivilization(world);
        if (civilization.exists) return { world, civilization };
    }
    throw new Error('No deterministic civilized test world found');
}

test('identical seeds reproduce identical planets', () => {
    assert.deepEqual(generatePlanet('QA-SEED-01'), generatePlanet('QA-SEED-01'));
    assert.notDeepEqual(generatePlanet('QA-SEED-01'), generatePlanet('QA-SEED-02'));
});

test('the generator can produce all eight planet categories with consistent properties', () => {
    const worlds = new Map();
    for (let index = 0; index < 2000 && worlds.size < CATEGORIES.length; index += 1) {
        const world = generatePlanet(`QA-CATEGORY-${index}`);
        worlds.set(world.category, world);
    }
    assert.equal(worlds.size, CATEGORIES.length);
    worlds.forEach((world) => {
        assert.ok(world.radius >= .45 && world.radius <= 2.9);
        assert.ok(Number.isFinite(world.temperature));
        assert.ok(world.resources.length >= 1);
        assert.ok(world.moons >= 0);
        assert.equal(typeof world.rings, 'boolean');
    });
});

test('life, civilization, language and history remain structurally valid', () => {
    const { world, civilization } = findCivilizedPlanet();
    const life = generateSpecies(world);
    assert.ok(life.species.length >= 2 && life.species.length <= 5);
    assert.ok(civilization.population && civilization.capital && civilization.government);
    const language = generateLanguage(world, civilization);
    assert.equal(language.words.length, 10);
    assert.ok(language.greeting && language.motto);
    const history = generateHistory(world, civilization);
    assert.ok(history.length >= 6 && history.length <= 10);
    assert.ok(history.every((event, index) => index === 0 || Number.parseInt(event.era, 10) <= Number.parseInt(history[index - 1].era, 10)));
});

test('barren worlds do not create civilizations or simulations', () => {
    let world;
    for (let index = 0; index < 2000; index += 1) {
        const candidate = generatePlanet(`QA-BARREN-${index}`);
        if (candidate.category === 'Barren') { world = candidate; break; }
    }
    assert.ok(world);
    assert.equal(world.category, 'Barren');
    const civilization = generateCivilization(world);
    assert.equal(civilization.exists, false);
    assert.equal(createInitialSimulation(world, civilization).exists, false);
});

test('simulation advances within bounds, emits events and progresses eras', () => {
    const { world, civilization } = findCivilizedPlanet();
    let state = createInitialSimulation(world, civilization);
    state = advanceSimulation(world, state, 10);
    state = advanceSimulation(world, state, 100);
    state = advanceSimulation(world, state, 500);
    assert.equal(state.years, 610);
    for (const key of ['technology', 'energy', 'resources', 'stability', 'education', 'infrastructure', 'science']) assert.ok(state[key] >= 0 && state[key] <= 100);
    assert.ok(state.population >= .02 && state.population <= 120);
    assert.ok(state.settlements >= 1);
    assert.equal(state.snapshots.length, 4);
    assert.ok(state.era.name);
});

test('decisions, reset, slider snapshots and corrupted storage are safe', () => {
    const { world, civilization } = findCivilizedPlanet();
    let first = createInitialSimulation(world, civilization);
    first = advanceSimulation(world, first, 100);
    first = applyDecision(world, first, getDecisions()[0].id);
    assert.ok(first.events.some((event) => event.type === 'decision'));
    const second = createInitialSimulation(world, civilization);
    const sameFirst = applyDecision(world, advanceSimulation(world, second, 100), getDecisions()[0].id);
    assert.deepEqual(first, sameFirst);
    const earlier = jumpToYear(first, 0);
    assert.equal(earlier.years, 0);
    assert.equal(resetSimulation(world, civilization).years, 0);

    const originalStorage = globalThis.localStorage;
    const values = new Map();
    globalThis.localStorage = { getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
    values.set(`dream-universe-evolution:${world.seed}`, '{bad json');
    assert.equal(loadSimulation(world, civilization).years, 0);
    globalThis.localStorage = originalStorage;
});
