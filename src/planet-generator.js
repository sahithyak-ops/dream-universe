const CATEGORIES = [
    { name: 'Ocean', palette: ['#081d4e', '#1d67a4', '#55c9d2'], atmosphere: '#54d5ff', temperature: [-12, 28], gravity: [0.72, 1.18], moons: [1, 3], rings: false, habitability: 'High', resources: ['Abyssal water', 'Luminous algae', 'Tidal minerals'] },
    { name: 'Volcanic', palette: ['#26051e', '#8d1f3f', '#ff9a4d'], atmosphere: '#ff6b4f', temperature: [480, 920], gravity: [0.9, 1.5], moons: [0, 2], rings: true, habitability: 'Trace', resources: ['Obsidian glass', 'Thermal crystals', 'Iridium'] },
    { name: 'Frozen', palette: ['#11244e', '#7eb6df', '#e9f4ff'], atmosphere: '#a4eaff', temperature: [-210, -74], gravity: [0.45, 0.95], moons: [2, 5], rings: true, habitability: 'Low', resources: ['Cryo-silicates', 'Blue ice', 'Ammonia salts'] },
    { name: 'Forest', palette: ['#071e1c', '#276b4b', '#b6de8d'], atmosphere: '#8fe0b7', temperature: [8, 34], gravity: [0.8, 1.3], moons: [1, 2], rings: false, habitability: 'High', resources: ['Bioluminescent resin', 'Living wood', 'Rare spores'] },
    { name: 'Desert', palette: ['#351c29', '#aa5c52', '#e7c078'], atmosphere: '#e29c76', temperature: [42, 188], gravity: [0.6, 1.12], moons: [0, 2], rings: false, habitability: 'Moderate', resources: ['Solar glass', 'Helium-3', 'Rose quartz'] },
    { name: 'Crystalline', palette: ['#160b35', '#633fba', '#e9b8ff'], atmosphere: '#d3a0ff', temperature: [-34, 72], gravity: [0.7, 1.42], moons: [1, 4], rings: true, habitability: 'Unknown', resources: ['Aether shards', 'Prismatic ore', 'Resonant dust'] },
    { name: 'Gas Giant', palette: ['#241636', '#9c5db1', '#efb58e'], atmosphere: '#d99eff', temperature: [-140, 54], gravity: [1.8, 4.4], moons: [4, 12], rings: true, habitability: 'Not applicable', resources: ['Storm hydrogen', 'Neon', 'Pressure diamonds'] },
    { name: 'Barren', palette: ['#141426', '#49426a', '#b59ab5'], atmosphere: '#9787ba', temperature: [-96, 144], gravity: [0.32, 0.88], moons: [0, 1], rings: false, habitability: 'None', resources: ['Ancient alloys', 'Regolith fossils', 'Rare metals'] }
];

const NAMES_A = ['Aeth', 'Vel', 'Nyx', 'Cael', 'Oria', 'Vey', 'Ilyr', 'Sol', 'Thal', 'Ery'];
const NAMES_B = ['erion', 'ara', 'is', 'une', 'ora', 'yss', 'eth', 'ion', 'aris', 'on'];

export function hashSeed(input) {
    const text = String(input || 'AETHERION-07');
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 16777619); }
    return hash >>> 0;
}

export function createRandom(seed) {
    let state = hashSeed(seed) || 1;
    return () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
}

export function generatePlanet(seedInput) {
    const seed = String(seedInput || Math.floor(Math.random() * 0xffffffff).toString(36)).toUpperCase();
    const random = createRandom(seed);
    const category = CATEGORIES[Math.floor(random() * CATEGORIES.length)];
    const pick = (range) => Math.round((range[0] + random() * (range[1] - range[0])) * 10) / 10;
    const name = `${NAMES_A[Math.floor(random() * NAMES_A.length)]}${NAMES_B[Math.floor(random() * NAMES_B.length)]}`;
    const radius = pick([0.45, 2.9]);
    const gravity = pick(category.gravity);
    const temperature = pick(category.temperature);
    const moons = Math.floor(category.moons[0] + random() * (category.moons[1] - category.moons[0] + 1));
    const ringPresence = category.rings && random() > 0.18;
    const id = `DU-${hashSeed(seed).toString(16).toUpperCase().padStart(8, '0')}`;
    return {
        seed, id, name, category: category.name, palette: category.palette, atmosphereColor: category.atmosphere,
        radius, gravity, temperature, moons, rings: ringPresence, habitability: category.habitability,
        orbitalDistance: Math.round((0.24 + random() * 7.4) * 100) / 100,
        age: `${(1.2 + random() * 10.8).toFixed(1)} billion years`,
        atmosphere: category.name === 'Gas Giant' ? 'Hydrogen · Helium · Neon' : `${['Nitrogen', 'Argon', 'Methane', 'Oxygen'][Math.floor(random() * 4)]} · ${['oxygen traces', 'water vapour', 'carbon compounds'][Math.floor(random() * 3)]}`,
        resources: [category.resources[Math.floor(random() * category.resources.length)], category.resources[Math.floor(random() * category.resources.length)]],
        habitabilityScore: Math.round(random() * 100),
        description: `${category.name} world with ${ringPresence ? 'a fractured ring system' : 'an open sky'} and a dynamic atmospheric envelope shaped by deep-space weather.`,
        report: `Long-range instruments first caught ${name} as a slow colour shift beyond the Veil. The expedition array confirmed a ${category.name.toLowerCase()} world whose surface signals remain unusually active.`
    };
}

export { CATEGORIES };
