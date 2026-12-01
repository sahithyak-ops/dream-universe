import './style.css';
import { createGalaxy } from './galaxy.js';
import { readDiscoveries, saveDiscovery, deleteDiscovery } from './discovery-archive.js';
import { generateSpecies } from './species.js';
import { generateCivilization } from './civilization.js';
import { generateLanguage } from './language.js';
import { generateHistory } from './history.js';
import { applyDecision, advanceSimulation, getDecisions, jumpToYear, loadSimulation, resetSimulation, saveSimulation } from './simulation.js';

const galaxy = createGalaxy();
const toast = document.querySelector('#status-toast');
const seedInput = document.querySelector('#seed-input');
const archiveList = document.querySelector('#archive-list');
let toastTimer;
let currentWorld = galaxy.getWorld();
let dossierData;
let simulationState;
let simulationTimer = null;

const planetAccents = {
    volcanic: '#c36f3d', ocean: '#4d9fc2', frozen: '#87b9d6', forest: '#7e9c69',
    desert: '#d4a35a', crystalline: '#a88cff', 'gas giant': '#c7a66a', barren: '#8f98a3'
};

function setPlanetAccent(world) {
    const key = world.category.toLowerCase();
    const accent = planetAccents[key] || '#d4a35a';
    document.documentElement.style.setProperty('--accent', accent);
    document.documentElement.style.setProperty('--accent-soft', `${accent}2e`);
}

function showStatus(message) {
    toast.textContent = message; toast.classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function updateInterface(world) {
    currentWorld = world;
    setPlanetAccent(world);
    document.querySelector('.planet-card h2').textContent = world.name;
    document.querySelector('.planet-subtitle').textContent = `${world.category} world · ${world.id}`;
    document.querySelector('.planet-card .eyebrow').textContent = `DISCOVERY ${world.id} · ${world.category.toUpperCase()}`;
    document.querySelector('.planet-stats').innerHTML = `<div><dt>RADIUS</dt><dd>${world.radius} R⊕</dd></div><div><dt>GRAVITY</dt><dd>${world.gravity} G</dd></div><div><dt>STATUS</dt><dd><i></i> ${world.habitability.toUpperCase()}</dd></div>`;
    seedInput.value = world.seed;
}

function renderArchive(query = '') {
    const needle = query.trim().toLowerCase();
    const matches = readDiscoveries().filter((world) => !needle || `${world.name} ${world.id} ${world.category} ${world.seed}`.toLowerCase().includes(needle));
    archiveList.innerHTML = matches.length ? matches.map((world) => `<div class="archive-item"><button class="archive-load" data-seed="${world.seed}"><span>${world.name}</span><small>${world.id} · ${world.category}</small></button><button class="archive-delete" data-seed="${world.seed}" aria-label="Delete ${world.name}">×</button></div>`).join('') : '<div class="archive-item"><small>No discoveries saved.</small></div>';
}

function detailCard(label, value) { return `<div class="info-card"><b>${label}</b><span>${value}</span></div>`; }
function renderOverview(world) { return `<div class="generated-banner">FICTIONAL GENERATION · SEEDED FROM ${world.seed}</div><div class="overview-grid">${detailCard('WORLD TYPE', world.category)}${detailCard('CLIMATE', `${world.temperature} °C average`)}${detailCard('ATMOSPHERE', world.atmosphere)}${detailCard('RESOURCES', world.resources.join(' · '))}</div>`; }
function renderEcosystem(data) {
    if (!data.species.length) return `<div class="empty-state"><strong>${data.status}</strong><p>This world has no confirmed native species. Environmental signals remain ${data.status === 'BARREN' ? 'too hostile' : 'inconclusive'} for a life report.</p></div>`;
    return `<div class="section-intro"><span class="eyebrow">BIOSPHERE · ${data.status}</span><p>${data.species.length} species generated from temperature, atmosphere, gravity and resources.</p></div><div class="species-grid">${data.species.map((species) => `<article class="species-card"><span class="card-orb">✦</span><h3>${species.name}</h3><p class="card-kicker">${species.intelligence} · ${species.lifespan}</p><dl>${detailCard('PHYSICAL FORM', species.physical)}${detailCard('HABITAT', species.habitat)}${detailCard('DIET', species.diet)}${detailCard('ADAPTATIONS', species.adaptations)}${detailCard('ABILITY', species.ability)}</dl></article>`).join('')}</div>`;
}
function renderCivilization(data) {
    if (!data.exists) return `<div class="empty-state"><strong>NO CIVILIZATION CONFIRMED</strong><p>${data.reason} Intelligent life requires a stable biosphere, suitable conditions and a seeded emergence event.</p></div>`;
    return `<div class="civilization-card"><span class="eyebrow">FICTIONAL CIVILIZATION</span><h3>${data.name}</h3><p class="card-kicker">${data.population} inhabitants · capital ${data.capital}</p><div class="civilization-grid">${[['GOVERNMENT', data.government], ['CULTURE & TRADITIONS', data.culture], ['ENERGY SOURCE', data.energy], ['TECHNOLOGY', data.technology], ['ARCHITECTURE', data.architecture], ['TRANSPORT', data.transportation], ['ECONOMY', data.economy], ['SCIENTIFIC ACHIEVEMENT', data.achievements], ['UNIQUE DISCOVERY', data.discoveries]].map(([label, value]) => detailCard(label, value)).join('')}</div></div>`;
}
function renderLanguage(data) {
    if (!data.exists) return `<div class="empty-state"><strong>NO INTELLIGENT LANGUAGE RECORDED</strong><p>A language dossier will appear when this world produces a civilization.</p></div>`;
    return `<div class="language-card"><span class="eyebrow">FICTIONAL LANGUAGE · ${data.name}</span><h3>${data.greeting}</h3><p class="language-quote">“${data.motto}”</p><div class="language-meta">${detailCard('WRITING SYSTEM', data.writing)}${detailCard('PRONUNCIATION', data.pronunciation)}</div><div class="word-grid">${data.words.map(({ word, meaning }) => `<div><strong>${word}</strong><span>${meaning}</span></div>`).join('')}</div></div>`;
}
function renderHistory(events) {
    const evolvedEvents = simulationState?.events?.map((event) => ({ ...event, era: `T+${event.year} YEARS` })) || [];
    return `<div class="timeline">${[...evolvedEvents, ...events].map((event) => `<article class="timeline-event"><span class="timeline-dot"></span><time>${event.era}</time><h3>${event.title}</h3><p>${event.description}</p></article>`).join('')}</div>`;
}
function formatPopulation(value) { return `${value >= 1 ? value.toFixed(2) : value.toFixed(3)}B`; }
function evolutionBar(label, value, suffix = '', barValue = value) { return `<div class="evolution-stat"><div><b>${label}</b><span>${value}${suffix}</span></div><i><em style="width:${Math.min(100, Math.max(0, barValue))}%"></em></i></div>`; }
function renderEvolution(state, original) {
    if (!state?.exists) return `<div class="empty-state"><strong>EVOLUTION UNAVAILABLE</strong><p>This fictional world has no confirmed intelligent civilization. Planetary time can still be studied through its history, but no civilization will be simulated.</p></div>`;
    const decisions = getDecisions();
    const chart = ['technology', 'science', 'energy', 'stability', 'resources'].map((metric) => `<button class="chart-column" title="${metric}" data-chart-metric="${metric}"><span style="height:${Math.max(5, state[metric])}%"></span><b>${metric.slice(0, 4).toUpperCase()}</b></button>`).join('');
    const feed = state.events.length ? state.events.slice(0, 4).map((event) => `<article class="event-feed-item"><time>T+${event.year} YEARS</time><strong>${event.title}</strong><p>${event.description}</p></article>`).join('') : '<p class="muted-note">No events recorded. Advance the timeline to begin the historical feed.</p>';
    return `<div class="evolution-header"><span class="eyebrow">FICTIONAL · SIMPLIFIED SIMULATION</span><h3>${state.era.name}</h3><p>${state.years.toLocaleString()} years simulated · ${original.name}</p></div><div class="evolution-stats">${evolutionBar('POPULATION', formatPopulation(state.population), '', Math.min(100, state.population / 120 * 100))}${evolutionBar('TECHNOLOGY', Math.round(state.technology), '%')}${evolutionBar('ENERGY', Math.round(state.energy), '%')}${evolutionBar('RESOURCES', Math.round(state.resources), '%')}${evolutionBar('STABILITY', Math.round(state.stability), '%')}${evolutionBar('EDUCATION', Math.round(state.education), '%')}${evolutionBar('INFRASTRUCTURE', Math.round(state.infrastructure), '%')}${evolutionBar('SETTLEMENTS', state.settlements, '', Math.min(100, state.settlements / 100 * 100))}</div><div class="evolution-chart"><div class="chart-title"><span>DEVELOPMENT INDEX</span><small>click a bar to inspect its current level</small></div><div class="chart-columns">${chart}</div></div><div class="evolution-comparison"><b>ORIGINAL CIVILIZATION</b><span>${original.population} · ${original.government}</span><b>EVOLVED CIVILIZATION</b><span>${formatPopulation(state.population)} · ${state.era.name}</span></div><div class="timeline-controls"><button class="mini-button" data-step="10">+10 YRS</button><button class="mini-button" data-step="100">+100 YRS</button><button class="mini-button" data-step="500">+500 YRS</button><button class="mini-button" data-auto="true">${simulationTimer ? 'PAUSE AUTO' : 'AUTO SIMULATE'}</button><button class="mini-button" data-reset="true">RESET</button></div><input class="evolution-slider" data-slider="true" type="range" min="0" max="${Math.max(500, state.years)}" step="10" value="${state.years}" aria-label="Simulation timeline"><div class="event-feed"><span class="eyebrow">HISTORICAL EVENT FEED</span>${feed}</div><div class="decision-panel"><span class="eyebrow">GUIDE THE NEXT ERA</span><div class="decision-grid">${decisions.map((decision) => `<button class="decision-button" data-decision="${decision.id}"><strong>${decision.title}</strong><small>${decision.summary}</small></button>`).join('')}</div></div>`;
}
function stopSimulation() { if (simulationTimer) { clearInterval(simulationTimer); simulationTimer = null; } }
function advanceAndRender(years) { simulationState = advanceSimulation(currentWorld, simulationState, years); saveSimulation(currentWorld, simulationState); selectDossierTab('evolution'); }
function startSimulation() { stopSimulation(); simulationTimer = setInterval(() => advanceAndRender(10), 1800); selectDossierTab('evolution'); }
function selectDossierTab(tab = 'overview') {
    document.querySelectorAll('.dossier-tab').forEach((button) => { const active = button.dataset.tab === tab; button.classList.toggle('active', active); button.setAttribute('aria-selected', String(active)); });
    const content = document.querySelector('#dossier-tab-content');
    if (tab === 'overview') content.innerHTML = renderOverview(currentWorld);
    if (tab === 'ecosystem') content.innerHTML = renderEcosystem(dossierData.life);
    if (tab === 'civilization') content.innerHTML = renderCivilization(dossierData.civilization);
    if (tab === 'language') content.innerHTML = renderLanguage(dossierData.language);
    if (tab === 'history') content.innerHTML = renderHistory(dossierData.history);
    if (tab === 'evolution') content.innerHTML = renderEvolution(simulationState, dossierData.civilization);
}

function openDossier(world) {
    dossierData = { life: generateSpecies(world) };
    dossierData.civilization = generateCivilization(world);
    dossierData.language = generateLanguage(world, dossierData.civilization);
    dossierData.history = generateHistory(world, dossierData.civilization);
    simulationState = loadSimulation(world, dossierData.civilization);
    document.querySelector('#dossier-title').textContent = `${world.name} · ${world.category}`;
    document.querySelector('#dossier-report').textContent = world.report;
    document.querySelector('#dossier-details').innerHTML = [['DISCOVERY ID', world.id], ['RADIUS', `${world.radius} R⊕`], ['GRAVITY', `${world.gravity} G`], ['TEMPERATURE', `${world.temperature} °C`], ['ATMOSPHERE', world.atmosphere], ['ORBITAL DISTANCE', `${world.orbitalDistance} AU`], ['MOONS', world.moons], ['RINGS', world.rings ? 'PRESENT' : 'NONE'], ['RESOURCES', world.resources.join(' · ')], ['ESTIMATED AGE', world.age], ['HABITABILITY', `${world.habitability} · ${world.habitabilityScore}%`], ['ENVIRONMENT', world.description]].map(([label, value]) => `<div><b>${label}</b><span>${value}</span></div>`).join('');
    selectDossierTab(); document.querySelector('#dossier').classList.add('open'); document.querySelector('#dossier').setAttribute('aria-hidden', 'false');
}

function closeDossier() { stopSimulation(); document.querySelector('#dossier').classList.remove('open'); document.querySelector('#dossier').setAttribute('aria-hidden', 'true'); }

updateInterface(currentWorld); renderArchive();
document.querySelector('#explore-button').addEventListener('click', () => { galaxy.explore(); openDossier(currentWorld); });
document.querySelector('#generate-button').addEventListener('click', () => { stopSimulation(); closeDossier(); const requestedSeed = seedInput.value.trim(); const world = galaxy.generateWorld(requestedSeed && requestedSeed !== currentWorld.seed ? requestedSeed : undefined); updateInterface(world); showStatus(`NEW ${world.category.toUpperCase()} WORLD GENERATED`); });
document.querySelector('#copy-seed-button').addEventListener('click', async () => { await navigator.clipboard?.writeText(currentWorld.seed); showStatus('SEED COPIED TO CLIPBOARD'); });
document.querySelector('#camera-button').addEventListener('click', () => { galaxy.resetCamera(); showStatus('CAMERA RECALIBRATED'); });
document.querySelector('#rotation-button').addEventListener('click', (event) => { const enabled = galaxy.toggleRotation(); event.currentTarget.classList.toggle('active', !enabled); event.currentTarget.querySelector('b').textContent = enabled ? 'ON' : 'OFF'; showStatus(enabled ? 'PLANETARY ROTATION RESUMED' : 'PLANETARY ROTATION PAUSED'); });
document.querySelector('#dossier-close').addEventListener('click', closeDossier);
document.querySelector('#dossier').addEventListener('click', (event) => {
    if (event.target.id === 'dossier') { closeDossier(); return; }
    const step = event.target.closest('[data-step]')?.dataset.step;
    if (step) { advanceAndRender(Number(step)); return; }
    if (event.target.closest('[data-auto]')) { simulationTimer ? stopSimulation() : startSimulation(); selectDossierTab('evolution'); return; }
    if (event.target.closest('[data-reset]')) { stopSimulation(); simulationState = resetSimulation(currentWorld, dossierData.civilization); selectDossierTab('evolution'); showStatus('CIVILIZATION TIMELINE RESET'); return; }
    const decision = event.target.closest('[data-decision]')?.dataset.decision;
    if (decision) { simulationState = applyDecision(currentWorld, simulationState, decision); saveSimulation(currentWorld, simulationState); selectDossierTab('evolution'); showStatus('DECISION APPLIED TO SIMULATION'); return; }
    const chartMetric = event.target.closest('[data-chart-metric]')?.dataset.chartMetric;
    if (chartMetric) { showStatus(`${chartMetric.toUpperCase()}: ${Math.round(simulationState[chartMetric])}%`); return; }
});
document.querySelector('#dossier').addEventListener('input', (event) => { if (event.target.matches('[data-slider]')) { simulationState = jumpToYear(simulationState, Number(event.target.value)); saveSimulation(currentWorld, simulationState); selectDossierTab('evolution'); } });
document.querySelectorAll('.dossier-tab').forEach((button) => button.addEventListener('click', () => selectDossierTab(button.dataset.tab)));
document.querySelector('#save-discovery-button').addEventListener('click', () => { saveDiscovery(currentWorld); renderArchive(); showStatus('DISCOVERY ARCHIVED'); });
document.querySelector('#archive-toggle').addEventListener('click', (event) => { document.querySelector('.archive-card').classList.toggle('open'); event.currentTarget.textContent = document.querySelector('.archive-card').classList.contains('open') ? 'CLOSE' : 'OPEN'; });
document.querySelector('#archive-search').addEventListener('input', (event) => renderArchive(event.target.value));
archiveList.addEventListener('click', (event) => { const seed = event.target.closest('[data-seed]')?.dataset.seed; if (!seed) return; if (event.target.closest('.archive-delete')) { deleteDiscovery(seed); renderArchive(document.querySelector('#archive-search').value); showStatus('DISCOVERY REMOVED'); return; } stopSimulation(); closeDossier(); const world = galaxy.generateWorld(seed); updateInterface(world); showStatus(`${world.name.toUpperCase()} RESTORED FROM ARCHIVE`); });

document.querySelector('#hero-generate-button').addEventListener('click', () => document.querySelector('#generate-button').click());
document.querySelector('#view-archive-button').addEventListener('click', () => {
    const archive = document.querySelector('.archive-card');
    archive.classList.add('open');
    archive.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
});
document.querySelector('#generator-nav').addEventListener('click', () => {
    seedInput.focus();
    showStatus('ENTER A SEED OR GENERATE A NEW PLANET');
});
document.querySelector('#archive-nav').addEventListener('click', () => document.querySelector('#view-archive-button').click());
document.querySelector('#about-nav').addEventListener('click', () => showStatus('DREAM UNIVERSE IS A SEEDED FICTIONAL SPACE ATLAS'));
document.querySelectorAll('[data-feature-tab]').forEach((button) => button.addEventListener('click', () => {
    galaxy.explore();
    openDossier(currentWorld);
    selectDossierTab(button.dataset.featureTab);
}));
