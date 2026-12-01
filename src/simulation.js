import { createEvent, createDecisionEvent } from './events.js';

const STORAGE_PREFIX = 'dream-universe-evolution:';
const POPULATION_CAP = 120;
const ERA_NAMES = ['Early settlements', 'Agricultural civilization', 'Industrial civilization', 'Digital civilization', 'Advanced planetary civilization', 'Spacefaring civilization', 'Interstellar civilization'];
const DECISIONS = [
    { id: 'science', title: 'Invest in scientific research', summary: '+science · +technology · -energy', consequence: 'Research investment accelerates discovery but temporarily diverts power from daily systems.', delta: { science: 8, technology: 2, energy: -4, resources: -2 } },
    { id: 'ecosystem', title: 'Protect the ecosystem', summary: '+stability · +resources · -infrastructure', consequence: 'Protected habitats recover, though expansion plans slow while the biosphere heals.', delta: { stability: 9, resources: 6, infrastructure: -2 } },
    { id: 'renewable', title: 'Develop renewable energy', summary: '+energy · +stability · -resources', consequence: 'A costly transition creates a cleaner and more reliable energy grid.', delta: { energy: 12, stability: 3, resources: -5, technology: 1 } },
    { id: 'settlements', title: 'Expand settlements', summary: '+settlements · +infrastructure · -stability', consequence: 'New settlements increase reach and capacity but put pressure on social cohesion.', delta: { settlements: 3, infrastructure: 8, stability: -5, resources: -6 } },
    { id: 'education', title: 'Improve education', summary: '+education · +science · -energy', consequence: 'A broad education program improves long-term research capacity at an immediate cost.', delta: { education: 10, science: 4, energy: -3 } },
    { id: 'explore', title: 'Explore neighboring planets', summary: '+science · chance of resources · -energy', consequence: 'Deep-space expeditions expand the civilization’s map and consume launch energy.', delta: { science: 5, technology: 1, energy: -7, infrastructure: 2 } }
];

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
const round = (value, places = 2) => Number(value.toFixed(places));

function storageKey(world) { return `${STORAGE_PREFIX}${world.seed}`; }
function eraFor(state) {
    const threshold = [0, 18, 32, 47, 63, 79, 93];
    let index = threshold.findIndex((value, position) => state.technology < value && position > 0) - 1;
    if (index < 0) index = threshold[threshold.length - 1] <= state.technology ? 6 : 0;
    const resourceGate = state.resources < 18 && index > 4 ? 4 : index;
    return { index: resourceGate, name: ERA_NAMES[resourceGate] };
}

function snapshot(state) {
    const copy = { ...state };
    delete copy.snapshots;
    return copy;
}

function addEvent(state, event) {
    if (!event) return;
    Object.entries(event.delta).forEach(([key, value]) => {
        if (key === 'population') state.population = Math.max(.02, state.population + value);
        else if (key === 'settlements') state.settlements = Math.max(1, Math.round(state.settlements + value));
        else if (key in state) state[key] = clamp(state[key] + value);
    });
    state.events.unshift(event);
    state.events = state.events.slice(0, 24);
}

function normalize(state) {
    state.events = Array.isArray(state.events) ? state.events.filter((event) => event && typeof event.title === 'string') : [];
    const snapshotKeys = ['population', 'technology', 'energy', 'resources', 'stability', 'education', 'infrastructure', 'settlements', 'science'];
    state.snapshots = Array.isArray(state.snapshots) ? state.snapshots.filter((item) => item && Number.isFinite(Number(item.years)) && snapshotKeys.every((key) => Number.isFinite(Number(item[key])))) : [];
    ['technology', 'energy', 'resources', 'stability', 'education', 'infrastructure', 'science'].forEach((key) => { state[key] = round(clamp(Number(state[key]) || 0)); });
    state.population = round(Math.min(POPULATION_CAP, Math.max(.02, Number(state.population) || .02)), 3);
    state.settlements = Math.max(1, Math.round(Number(state.settlements) || 1));
    state.era = eraFor(state);
    return state;
}

export function getDecisions() { return DECISIONS; }

export function createInitialSimulation(world, civilization) {
    if (!civilization?.exists) return { exists: false, seed: world.seed, years: 0, events: [], snapshots: [] };
    const state = normalize({ exists: true, seed: world.seed, years: 0, population: Number.parseFloat(civilization.population), technology: 27, energy: 48, resources: 68, stability: 72, education: 34, infrastructure: 31, settlements: 4, science: 29, decisionCount: 0, events: [], snapshots: [] });
    state.snapshots = [snapshot(state)];
    return state;
}

export function loadSimulation(world, civilization) {
    if (!civilization?.exists) return createInitialSimulation(world, civilization);
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey(world)) || 'null');
        const valid = saved?.seed === world.seed && saved.exists === true && Number.isFinite(Number(saved.years)) && Array.isArray(saved.events) && Array.isArray(saved.snapshots);
        if (valid) {
            const state = normalize({ ...createInitialSimulation(world, civilization), ...saved });
            if (!state.snapshots.length) state.snapshots = [snapshot(state)];
            return state;
        }
    } catch { /* localStorage can be unavailable in private browsing */ }
    return createInitialSimulation(world, civilization);
}

export function saveSimulation(world, state) {
    if (!state?.exists) return;
    try { localStorage.setItem(storageKey(world), JSON.stringify(state)); } catch { /* persistence is a progressive enhancement */ }
}

export function resetSimulation(world, civilization) {
    try { localStorage.removeItem(storageKey(world)); } catch { /* ignore storage failures */ }
    return createInitialSimulation(world, civilization);
}

export function advanceSimulation(world, state, years) {
    if (!state?.exists) return state;
    const yearsPassed = Math.max(10, Number(years) || 10);
    const pressure = state.population * yearsPassed * .00016;
    const growthRate = .004 + state.stability * .000018 + state.education * .000006 + state.energy * .000004 - pressure * .0002;
    state.population = Math.min(POPULATION_CAP, state.population * (1 + growthRate * yearsPassed));
    state.technology += yearsPassed * (.006 + state.science * .00007 + state.education * .00004 + state.resources * .00002);
    state.science += yearsPassed * (.0007 + state.education * .000018 + state.technology * .000006);
    state.energy += yearsPassed * (.00055 + state.technology * .000012 + state.infrastructure * .000018 - state.population * .000004);
    state.resources -= pressure + yearsPassed * .002;
    state.stability += yearsPassed * (.00012 + state.education * .000006 - pressure * .0001);
    state.education += yearsPassed * (.00018 + state.infrastructure * .000008 + state.science * .000004);
    state.infrastructure += yearsPassed * (.00022 + state.energy * .00001 + state.technology * .000006);
    state.settlements += Math.floor(yearsPassed * (state.infrastructure + state.technology) / 12000);
    state.years += yearsPassed;
    state.decisionCount += 1;
    normalize(state);
    addEvent(state, createEvent(world, state));
    normalize(state);
    state.snapshots = [...(state.snapshots || []), snapshot(state)].slice(-40);
    return state;
}

export function applyDecision(world, state, decisionId) {
    const decision = DECISIONS.find((item) => item.id === decisionId);
    if (!state?.exists || !decision) return state;
    state.decisionCount += 1;
    addEvent(state, createDecisionEvent(world, state, decision));
    normalize(state);
    state.snapshots = [...(state.snapshots || []), snapshot(state)].slice(-40);
    return state;
}

export function jumpToYear(state, year) {
    if (!state?.exists || !state.snapshots?.length) return state;
    const selected = state.snapshots.reduce((best, item) => Math.abs(item.years - year) < Math.abs(best.years - year) ? item : best, state.snapshots[0]);
    return { ...selected, snapshots: state.snapshots };
}
