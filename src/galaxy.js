import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { generatePlanet, createRandom, hashSeed } from './planet-generator.js';

const TAU = Math.PI * 2;

function fract(value) { return value - Math.floor(value); }
function hash(x, y, seed = 0) { return fract(Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453); }
function noise(x, y, seed = 0) {
    const x0 = Math.floor(x), y0 = Math.floor(y), xf = x - x0, yf = y - y0;
    const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
    const a = hash(x0, y0, seed), b = hash(x0 + 1, y0, seed), c = hash(x0, y0 + 1, seed), d = hash(x0 + 1, y0 + 1, seed);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, sx), THREE.MathUtils.lerp(c, d, sx), sy);
}
function fbm(x, y, octaves = 5, seed = 0) {
    let value = 0, amplitude = 0.5, frequency = 1, total = 0;
    for (let i = 0; i < octaves; i += 1) { value += noise(x * frequency, y * frequency, seed + i * 13.37) * amplitude; total += amplitude; amplitude *= 0.5; frequency *= 2; }
    return value / total;
}

function domainWarp(x, y, seed = 0) {
    const warpX = fbm(x + 4.7, y - 1.3, 4, seed + 17);
    const warpY = fbm(x - 2.1, y + 5.9, 4, seed + 31);
    return [x + (warpX - 0.5) * 1.35, y + (warpY - 0.5) * 1.35];
}

function planetTexture(world, size = 768) {
    const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size / 2;
    const context = canvas.getContext('2d'); const image = context.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < image.height; y += 1) for (let x = 0; x < image.width; x += 1) {
        const u = x / image.width, v = y / image.height;
        const seed = hashSeed(world.seed);
        const warped = domainWarp(u * 4.6, v * 2.8, seed + 11);
        const broad = fbm(warped[0], warped[1], 6, seed + 11);
        const detail = fbm(warped[0] * 6.5, warped[1] * 6.5, 4, seed + 42);
        const micro = fbm(warped[0] * 21, warped[1] * 21, 3, seed + 72);
        const ridges = Math.pow(Math.max(0, Math.sin((warped[0] * 3.2 + broad * 2.2) * Math.PI) * 0.5 + 0.5), 8);
        const crystal = Math.pow(Math.max(0, (detail * 0.64 + micro * 0.3 + broad * 0.22) - 0.62), 1.25);
        const cloudField = fbm(warped[0] * 1.8 - 4, warped[1] * 2.2 + 6, 5, 91);
        const cloud = Math.pow(Math.max(0, cloudField - 0.52), 1.35);
        const lavenderCloud = Math.pow(Math.max(0, fbm(warped[0] * 3.5 + 8, warped[1] * 1.6 - 5, 4, 117) - 0.56), 1.4);
        const index = (y * image.width + x) * 4;
        const base = new THREE.Color(world.palette[0]);
        const terrain = new THREE.Color(world.palette[1]);
        const highlight = new THREE.Color(world.palette[2]);
        const terrainMix = THREE.MathUtils.clamp(broad * .66 + detail * .34 + ridges * .2, 0, 1);
        const colour = base.clone().lerp(terrain, terrainMix).lerp(highlight, Math.min(1, crystal * .72 + lavenderCloud * .22));
        colour.r = Math.min(1, colour.r + cloud * .18); colour.g = Math.min(1, colour.g + cloud * .1); colour.b = Math.min(1, colour.b + cloud * .22);
        image.data[index] = Math.min(255, colour.r * 255);
        image.data[index + 1] = Math.min(255, colour.g * 255);
        image.data[index + 2] = Math.min(255, colour.b * 255);
        image.data[index + 3] = 255;
    }
    context.putImageData(image, 0, 0); context.globalCompositeOperation = 'screen';
    const random = createRandom(world.seed);
    for (let i = 0; i < 28; i += 1) {
        const x = random() * size, y = random() * canvas.height, radius = 10 + random() * 42;
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, 'rgba(221,173,255,.22)'); gradient.addColorStop(.45, 'rgba(137,86,255,.08)'); gradient.addColorStop(1, 'rgba(0,0,0,0)');
        context.fillStyle = gradient; context.beginPath(); context.arc(x, y, radius, 0, TAU); context.fill();
    }
    return new THREE.CanvasTexture(canvas);
}

function moonTexture(size = 512, seed = 'MOON') {
    const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size / 2;
    const context = canvas.getContext('2d'); context.fillStyle = '#64708d'; context.fillRect(0, 0, size, size / 2);
    for (let y = 0; y < size / 2; y += 1) for (let x = 0; x < size; x += 1) {
        const tone = 75 + Math.floor(fbm(x / 90, y / 90, 3, 7) * 50); context.fillStyle = `rgb(${tone},${tone + 8},${tone + 25})`; context.fillRect(x, y, 1, 1);
    }
    context.globalCompositeOperation = 'multiply';
    const random = createRandom(seed);
    for (let i = 0; i < 38; i += 1) {
        const x = random() * size, y = random() * size / 2, radius = 2 + random() * 12;
        context.fillStyle = 'rgba(16,20,42,.42)'; context.beginPath(); context.arc(x, y, radius, 0, TAU); context.fill();
        context.strokeStyle = 'rgba(182,194,232,.18)'; context.lineWidth = 1.5; context.stroke();
    }
    return new THREE.CanvasTexture(canvas);
}

function nebulaTexture(size = 1024) {
    const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size; const context = canvas.getContext('2d');
    const image = context.createImageData(size, size);
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
        const nx = x / size * 5.2, ny = y / size * 5.2;
        const warped = domainWarp(nx, ny, 204);
        const cloudA = fbm(warped[0] * 0.72, warped[1] * 0.72, 6, 201);
        const cloudB = fbm(warped[0] * 1.65 + 6, warped[1] * 1.1 - 3, 5, 222);
        const wisps = Math.pow(Math.max(0, cloudA * 0.7 + cloudB * 0.35 - 0.54), 1.8);
        const blue = Math.pow(Math.max(0, fbm(warped[0] * 1.2 - 4, warped[1] * 1.4 + 7, 4, 240) - 0.58), 1.6);
        const index = (y * size + x) * 4;
        image.data[index] = 2 + wisps * 45;
        image.data[index + 1] = 3 + wisps * 17 + blue * 18;
        image.data[index + 2] = 12 + wisps * 80 + blue * 75;
        image.data[index + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

function ringParticles(count = 900, seed = 'RING') {
    const geometry = new THREE.BufferGeometry(), positions = [];
    const random = createRandom(seed);
    for (let i = 0; i < count; i += 1) { const angle = random() * TAU, radius = 1.88 + Math.pow(random(), .72) * .92; positions.push(Math.cos(angle) * radius, (random() - .5) * .018, Math.sin(angle) * radius); }
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return new THREE.Points(geometry, new THREE.PointsMaterial({ color: 0xd8c5ff, size: .018, transparent: true, opacity: .8, blending: THREE.AdditiveBlending }));
}

function createRingSystem(world) {
    const group = new THREE.Group();
    group.rotation.x = Math.PI / 2.5; group.rotation.y = .2;
    if (!world.rings) return group;
    const bands = [[1.82, 1.94, .18], [1.99, 2.08, .29], [2.14, 2.24, .17], [2.32, 2.49, .24], [2.55, 2.67, .14], [2.72, 2.78, .2]];
    bands.forEach(([inner, outer, opacity], index) => {
        const colour = new THREE.Color(world.palette[index % world.palette.length]);
        group.add(new THREE.Mesh(new THREE.RingGeometry(inner, outer, 192), new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })));
    });
    group.add(ringParticles(1100, `${world.seed}:rings`));
    return group;
}

export function createGalaxy() {
    let currentWorld = generatePlanet('AETHERION-07');
    const scene = new THREE.Scene(); scene.background = nebulaTexture();
    const universe = document.getElementById('universe');
    const initialBounds = universe.getBoundingClientRect();
    const camera = new THREE.PerspectiveCamera(52, initialBounds.width / Math.max(1, initialBounds.height), .1, 1000); camera.position.set(.2, .8, 7.6);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setSize(Math.max(1, initialBounds.width), Math.max(1, initialBounds.height), false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
    universe.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = .035; controls.minDistance = 3.2; controls.maxDistance = 18; controls.target.set(0, 0, 0);

    const planetMaterial = new THREE.MeshStandardMaterial({ map: planetTexture(currentWorld), roughness: .66, metalness: .04, emissive: 0x2a1452, emissiveIntensity: .16 });
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1.5, 96, 96), planetMaterial); planet.name = 'Aetherion'; scene.add(planet);
    const atmosphereMaterial = new THREE.ShaderMaterial({ uniforms: { glowColor: { value: new THREE.Color(currentWorld.atmosphereColor) } }, vertexShader: 'varying vec3 vNormal;void main(){vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}', fragmentShader: 'uniform vec3 glowColor;varying vec3 vNormal;void main(){float rim=pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),3.5);gl_FragColor=vec4(glowColor,rim*.32);}', side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.57, 64, 64), atmosphereMaterial); scene.add(atmosphere);

    let ringGroup = createRingSystem(currentWorld); scene.add(ringGroup);

    const moonGroup = new THREE.Group(); scene.add(moonGroup);
    let moons = [];
    function buildMoons(world) {
        moons.forEach(({ mesh }) => { mesh.geometry.dispose(); mesh.material.map?.dispose(); mesh.material.dispose(); });
        moonGroup.clear(); moons = [];
        for (let i = 0; i < world.moons; i += 1) {
            const angle = i / Math.max(1, world.moons) * TAU;
            const distance = 2.65 + i * .2;
            const moonMap = moonTexture(512, `${world.seed}:moon:${i}`);
            const mesh = new THREE.Mesh(new THREE.SphereGeometry(.12 + (i % 3) * .04, 28, 28), new THREE.MeshStandardMaterial({ map: moonMap, roughness: .95, bumpMap: moonMap, bumpScale: .025 }));
            mesh.position.set(Math.cos(angle) * distance, Math.sin(angle * .7) * .3, Math.sin(angle) * distance);
            moonGroup.add(mesh); moons.push({ mesh, distance, speed: .15 + i * .025, angle });
        }
    }
    buildMoons(currentWorld);
    const starGeometry = new THREE.BufferGeometry(), starPositions = [], starColors = [];
    const starRandom = createRandom(`${currentWorld.seed}:stars`);
    for (let i = 0; i < 6500; i += 1) { const radius = 40 + starRandom() * 180, theta = starRandom() * TAU, phi = Math.acos(2 * starRandom() - 1); starPositions.push(radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta)); const tint = new THREE.Color().setHSL(.62 + starRandom() * .15, .45, .72 + starRandom() * .28); starColors.push(tint.r, tint.g, tint.b); }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3)); starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: .11, vertexColors: true, transparent: true, opacity: .82, sizeAttenuation: true })); scene.add(stars);
    scene.add(new THREE.HemisphereLight(0x6d76ff, 0x09000e, .8)); const sunlight = new THREE.DirectionalLight(0xe8ddff, 3.6); sunlight.position.set(5, 3, 5); scene.add(sunlight); const violetFill = new THREE.PointLight(0x713cff, 10, 12, 2); violetFill.position.set(-4, -1, 3); scene.add(violetFill);

    const clock = new THREE.Timer(); clock.connect(document); let rotationEnabled = true; let frameId;
    function animate(timestamp) { frameId = requestAnimationFrame(animate); clock.update(timestamp); const delta = clock.getDelta(); if (rotationEnabled) planet.rotation.y += delta * .11; stars.rotation.y += delta * .006; ringGroup.rotation.z += delta * .018; moons.forEach(({ mesh, distance, speed }, index) => { const angle = clock.getElapsed() * speed + index; mesh.position.set(Math.cos(angle) * distance, Math.sin(angle * .7) * .3, Math.sin(angle) * distance); mesh.rotation.y += delta * .08; }); controls.update(); renderer.render(scene, camera); }
    function handleResize() { const bounds = universe.getBoundingClientRect(); const width = Math.max(1, bounds.width); const height = Math.max(1, bounds.height); camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false); }
    const resizeObserver = new ResizeObserver(handleResize); resizeObserver.observe(universe); handleResize();
    animate();
    return {
        toggleRotation() { rotationEnabled = !rotationEnabled; return rotationEnabled; },
        resetCamera() { camera.position.set(.2, .8, 7.6); controls.target.set(0, 0, 0); controls.update(); },
        explore() { controls.target.set(0, 0, 0); camera.position.set(0, .35, 4.1); controls.update(); },
        generateWorld(seed) {
            currentWorld = generatePlanet(seed);
            const nextTexture = planetTexture(currentWorld);
            planetMaterial.map?.dispose(); planetMaterial.map = nextTexture; planetMaterial.needsUpdate = true;
            atmosphereMaterial.uniforms.glowColor.value.set(currentWorld.atmosphereColor);
            buildMoons(currentWorld);
            const nextRings = createRingSystem(currentWorld);
            scene.remove(ringGroup); ringGroup.traverse((object) => { object.geometry?.dispose(); object.material?.dispose(); }); ringGroup = nextRings; scene.add(ringGroup);
            planet.name = currentWorld.name;
            return currentWorld;
        },
        getWorld() { return currentWorld; }
        ,dispose() {
            cancelAnimationFrame(frameId); resizeObserver.disconnect(); controls.dispose();
            [planet, atmosphere, stars].forEach((object) => { object.geometry.dispose(); object.material.map?.dispose(); object.material.dispose(); });
            moons.forEach(({ mesh }) => { mesh.geometry.dispose(); mesh.material.map?.dispose(); mesh.material.dispose(); });
            ringGroup.traverse((object) => { object.geometry?.dispose(); object.material?.dispose(); });
            clock.dispose(); renderer.dispose(); renderer.domElement.remove(); scene.background?.dispose?.();
        }
    };
}
