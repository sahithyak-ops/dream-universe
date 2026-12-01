const STORAGE_KEY = 'dream-universe-discoveries';

export function readDiscoveries() {
    try { const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

export function saveDiscovery(world) {
    const discoveries = readDiscoveries().filter((item) => item.seed !== world.seed);
    discoveries.unshift({ ...world, savedAt: new Date().toISOString() });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(discoveries.slice(0, 40))); } catch { /* persistence is a progressive enhancement */ }
    return discoveries;
}

export function deleteDiscovery(seed) {
    const discoveries = readDiscoveries().filter((item) => item.seed !== seed);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(discoveries)); } catch { /* persistence is a progressive enhancement */ }
    return discoveries;
}
