/* ============================================================
   ONLY YOU — main.js (v5.0 — locked envelope, popup gate)
   ============================================================ */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';

/* ---------- 0. UTILITIES ---------- */
const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const isMobile = matchMedia('(max-width: 640px)').matches;

const SECRET_CODE = 'tharu';

function showError(msg) {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;bottom:10px;left:10px;z-index:99999;
    background:rgba(60,0,0,0.92);color:#ffb3b3;padding:10px 14px;
    font:12px/1.4 monospace;border-radius:8px;max-width:90vw;
    border:1px solid #a33;`;
  el.textContent = '⚠ ' + msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 8000);
}
window.addEventListener('error', (e) => showError(e.message || 'Unknown error'));
window.addEventListener('unhandledrejection', (e) => showError(String(e.reason)));

/* ---------- 1. THREE SETUP ---------- */
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x04050d, 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x04050d, 0.0005);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 9000);
camera.position.set(0, 0, 60);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight), 1.5, 0.75, 0.12
));

/* ---------- 2. STARFIELD ---------- */
const starCount = isMobile ? 3000 : 9000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
const starCol = new Float32Array(starCount * 3);
const palette = [
  new THREE.Color('#ffffff'), new THREE.Color('#a05fff'),
  new THREE.Color('#5fd4ff'), new THREE.Color('#ff5fa2'),
  new THREE.Color('#ffd27a'),
];
for (let i = 0; i < starCount; i++) {
  const r = 1200 + Math.random() * 1800;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
  starPos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
  starPos[i*3+2] = r * Math.cos(phi);
  const c = palette[Math.floor(Math.random() * palette.length)];
  starCol[i*3] = c.r; starCol[i*3+1] = c.g; starCol[i*3+2] = c.b;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
  size: 5, vertexColors: true, transparent: true, opacity: 0.9,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
}));
scene.add(stars);

/* ---------- 3. NEBULA SPRITES ---------- */
const nebulaCanvas = document.createElement('canvas');
nebulaCanvas.width = 256; nebulaCanvas.height = 256;
const nctx = nebulaCanvas.getContext('2d');
const nGrad = nctx.createRadialGradient(128, 128, 0, 128, 128, 128);
nGrad.addColorStop(0, 'rgba(255,255,255,0.8)');
nGrad.addColorStop(0.4, 'rgba(160,95,255,0.3)');
nGrad.addColorStop(1, 'rgba(0,0,0,0)');
nctx.fillStyle = nGrad;
nctx.fillRect(0, 0, 256, 256);
const nebulaTex = new THREE.CanvasTexture(nebulaCanvas);

const nebulae = [];
const nebColors = [0xa05fff, 0x5fd4ff, 0xff5fa2, 0xffd27a];
for (let i = 0; i < 8; i++) {
  const mat = new THREE.SpriteMaterial({
    map: nebulaTex,
    color: nebColors[i % nebColors.length],
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(
    (Math.random() - 0.5) * 1600,
    (Math.random() - 0.5) * 900,
    -600 - Math.random() * 1200
  );
  sprite.scale.setScalar(400 + Math.random() * 600);
  scene.add(sprite);
  nebulae.push(sprite);
}

/* ---------- 4. GALAXY ---------- */
const galaxyGroup = new THREE.Group();
scene.add(galaxyGroup);

const galCount = isMobile ? 3000 : 8000;
const galGeo = new THREE.BufferGeometry();
const galPos = new Float32Array(galCount * 3);
const galCol = new Float32Array(galCount * 3);
const branches = 5;
for (let i = 0; i < galCount; i++) {
  const radius = Math.pow(Math.random(), 0.65) * 320;
  const branchAngle = (i % branches) * (Math.PI * 2 / branches);
  const spin = radius * 0.013;
  const angle = branchAngle + spin + (Math.random() - 0.5) * 0.55;
  const scatter = (Math.random() - 0.5) * (radius * 0.13);
  galPos[i*3]   = Math.cos(angle) * radius + scatter;
  galPos[i*3+1] = (Math.random() - 0.5) * 40 * (1 - radius / 350);
  galPos[i*3+2] = Math.sin(angle) * radius + scatter;
  const inner = new THREE.Color('#ffd27a');
  const mid   = new THREE.Color('#ff5fa2');
  const outer = new THREE.Color('#5fd4ff');
  const t = radius / 320;
  const c = t < 0.5
    ? inner.clone().lerp(mid, t * 2)
    : mid.clone().lerp(outer, (t - 0.5) * 2);
  galCol[i*3] = c.r; galCol[i*3+1] = c.g; galCol[i*3+2] = c.b;
}
galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
galGeo.setAttribute('color', new THREE.BufferAttribute(galCol, 3));
const galaxy = new THREE.Points(galGeo, new THREE.PointsMaterial({
  size: 2.6, vertexColors: true, transparent: true, opacity: 0.95,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
}));
galaxy.rotation.x = 0.5;
galaxyGroup.add(galaxy);
galaxyGroup.position.set(0, 0, -400);
galaxyGroup.visible = false;

/* ---------- 5. TUNNEL ---------- */
const tunnelCount = isMobile ? 2500 : 6500;
const tunnelGeo = new THREE.BufferGeometry();
const tPos = new Float32Array(tunnelCount * 3);
const tCol = new Float32Array(tunnelCount * 3);
const tunnelPalette = [
  new THREE.Color('#ff5fa2'), new THREE.Color('#a05fff'),
  new THREE.Color('#5fd4ff'), new THREE.Color('#ffd27a'),
];
for (let i = 0; i < tunnelCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 5 + Math.random() * 26;
  const z = -Math.random() * 1400;
  tPos[i*3]   = Math.cos(angle) * radius;
  tPos[i*3+1] = Math.sin(angle) * radius;
  tPos[i*3+2] = z;
  const c = tunnelPalette[i % tunnelPalette.length];
  tCol[i*3] = c.r; tCol[i*3+1] = c.g; tCol[i*3+2] = c.b;
}
tunnelGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
tunnelGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
const tunnel = new THREE.Points(tunnelGeo, new THREE.PointsMaterial({
  size: 1.8, vertexColors: true, transparent: true, opacity: 0.95,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
}));
tunnel.visible = false;
scene.add(tunnel);

/* ---------- 6. SHOCKWAVE RINGS ---------- */
const rings = [];
function spawnRing(pos, color = 0xff5fa2) {
  const geo = new THREE.RingGeometry(0.1, 0.5, 64);
  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 1,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.position.copy(pos);
  ring.lookAt(camera.position);
  scene.add(ring);
  rings.push({ mesh: ring, age: 0, life: 1.4 });
}
function updateRings(dt) {
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.age += dt;
    const t = r.age / r.life;
    if (t >= 1) {
      scene.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.mesh.material.dispose();
      rings.splice(i, 1);
      continue;
    }
    r.mesh.scale.setScalar(1 + t * 40);
    r.mesh.material.opacity = (1 - t) * 0.9;
  }
}

/* ---------- 7. FIREWORKS ---------- */
class Firework {
  constructor(origin, color) {
    this.particles = [];
    const count = isMobile ? 80 : 160;
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 20 + Math.random() * 55;
      this.particles.push({
        pos: origin.clone(),
        vel: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.sin(phi) * Math.sin(theta) * speed,
          Math.cos(phi) * speed
        ),
        life: 1,
        decay: 0.007 + Math.random() * 0.012,
        color: color.clone(),
        trail: [],
      });
    }
    this.alive = true;
  }
  update() {
    let anyAlive = false;
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.trail.push(p.pos.clone());
      if (p.trail.length > 4) p.trail.shift();
      p.pos.add(p.vel);
      p.vel.multiplyScalar(0.965);
      p.vel.y -= 0.4;
      p.life -= p.decay;
      anyAlive = true;
    }
    this.alive = anyAlive;
  }
}

const fireworks = [];
const MAX_FW = isMobile ? 1500 : 4000;
const fwGeo = new THREE.BufferGeometry();
const fwPositions = new Float32Array(MAX_FW * 3);
const fwColors = new Float32Array(MAX_FW * 3);
fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPositions, 3));
fwGeo.setAttribute('color', new THREE.BufferAttribute(fwColors, 3));
const fwPoints = new THREE.Points(fwGeo, new THREE.PointsMaterial({
  size: 2.0, vertexColors: true, transparent: true, opacity: 1,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
}));
fwPoints.frustumCulled = false;
scene.add(fwPoints);

function spawnFirework(origin, color) {
  if (fireworks.length > 50) return;
  fireworks.push(new Firework(origin, color));
  spawnRing(origin, color.getHex());
}

function updateFireworks() {
  let idx = 0;
  for (const fw of fireworks) {
    fw.update();
    for (const p of fw.particles) {
      if (p.life <= 0) continue;
      if (idx >= MAX_FW) break;
      fwPositions[idx*3]   = p.pos.x;
      fwPositions[idx*3+1] = p.pos.y;
      fwPositions[idx*3+2] = p.pos.z;
      const fade = Math.max(p.life, 0);
      fwColors[idx*3]   = p.color.r * fade;
      fwColors[idx*3+1] = p.color.g * fade;
      fwColors[idx*3+2] = p.color.b * fade;
      idx++;
      for (let t = 0; t < p.trail.length; t++) {
        if (idx >= MAX_FW) break;
        const trailFade = fade * ((t + 1) / (p.trail.length + 1)) * 0.5;
        const pos = p.trail[t];
        fwPositions[idx*3]   = pos.x;
        fwPositions[idx*3+1] = pos.y;
        fwPositions[idx*3+2] = pos.z;
        fwColors[idx*3]   = p.color.r * trailFade;
        fwColors[idx*3+1] = p.color.g * trailFade;
        fwColors[idx*3+2] = p.color.b * trailFade;
        idx++;
      }
    }
  }
  for (let i = idx; i < MAX_FW; i++) {
    fwPositions[i*3] = 0; fwPositions[i*3+1] = 0; fwPositions[i*3+2] = -9999;
    fwColors[i*3] = 0; fwColors[i*3+1] = 0; fwColors[i*3+2] = 0;
  }
  fwGeo.attributes.position.needsUpdate = true;
  fwGeo.attributes.color.needsUpdate = true;
  for (let i = fireworks.length - 1; i >= 0; i--) {
    if (!fireworks[i].alive) fireworks.splice(i, 1);
  }
}

/* ---------- 8. CAMERA SHAKE ---------- */
let shakeIntensity = 0;
function shake(amount = 1) {
  shakeIntensity = Math.max(shakeIntensity, amount);
}

/* ---------- 9. RENDER LOOP ---------- */
const clock = new THREE.Clock();
let tunnelActive = false;

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  stars.rotation.y = t * 0.008;
  stars.rotation.x = Math.sin(t * 0.1) * 0.02;

  for (let i = 0; i < nebulae.length; i++) {
    const n = nebulae[i];
    n.position.x += Math.sin(t * 0.2 + i) * 0.15;
    n.position.y += Math.cos(t * 0.15 + i) * 0.1;
    n.material.opacity = 0.25 + Math.sin(t * 0.5 + i) * 0.12;
  }

  if (galaxyGroup.visible) galaxy.rotation.z = t * 0.08;

  if (tunnelActive) {
    tunnel.position.z += 5;
    if (tunnel.position.z > 700) tunnel.position.z = 0;
  }

  if (shakeIntensity > 0.001) {
    camera.position.x = (Math.random() - 0.5) * shakeIntensity * 2;
    camera.position.y = (Math.random() - 0.5) * shakeIntensity * 2;
    camera.position.z += (Math.random() - 0.5) * shakeIntensity;
    shakeIntensity *= 0.92;
  } else if (!tunnelActive) {
    camera.position.x = 0;
    camera.position.y = 0;
  }

  updateRings(dt);
  updateFireworks();
  composer.render();
  requestAnimationFrame(animate);
}
animate();

/* ---------- 10. RESIZE ---------- */
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

/* ---------- 11. AUDIO ---------- */
let audioCtx = null;
let muted = false;

function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone({ freq = 440, duration = 0.15, type = 'sine', gain = 0.06 }) {
  if (muted) return;
  try {
    ensureAudio();
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, audioCtx.currentTime);
    g.gain.linearRampToValueAtTime(gain, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(g).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {}
}

function playWhoosh() {
  if (muted) return;
  try {
    ensureAudio();
    const len = audioCtx.sampleRate * 1.0;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const g = audioCtx.createGain();
    g.gain.value = 0.18;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(150, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3500, audioCtx.currentTime + 0.8);
    src.connect(filter).connect(g).connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

function playBoom() {
  if (muted) return;
  try {
    ensureAudio();
    const len = audioCtx.sampleRate * 0.7;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const g = audioCtx.createGain();
    g.gain.value = 0.3;
    src.connect(g).connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

$('#mute').addEventListener('click', () => {
  muted = !muted;
  $('#mute').textContent = muted ? '🔇' : '🔊';
});

/* ---------- 12. TYPEWRITER ---------- */
async function typeText(el, text, speed = 24) {
  if (!el) return;
  for (let i = 0; i < text.length; i++) {
    el.textContent += text[i];
    if (text[i] !== ' ' && text[i] !== '\n') {
      playTone({ freq: 660 + Math.random() * 200, duration: 0.04, type: 'square', gain: 0.015 });
    }
    await wait(speed);
  }
}

/* ---------- 13. DOM ---------- */
const actEnvelope    = $('#act-envelope');
const actHighlights  = $('#act-highlights');
const actFinale      = $('#act-finale');
const envelope       = $('#envelope');
const terminal       = $('#terminal');
const terminalText   = $('#terminal-text');
const codePopup      = $('#codePopup');
const codePopupClose = $('#codePopupClose');
const codePopupCard  = document.querySelector('.code-popup-card');
const codeForm       = $('#codeForm');
const codeInput      = $('#codeInput');
const codeMsg        = $('#codeMsg');

/* ---------- 14. JOURNEY ---------- */
let started = false;

async function startJourney() {
  if (started) return;

  // 🔒 HARD GUARD — refuse to start if envelope is still locked
  if (envelope && envelope.classList.contains('locked')) {
    console.warn('🔒 still locked — enter the secret first');
    return;
  }

  started = true;
  document.body.classList.add('cinematic');

  playTone({ freq: 880, duration: 0.3, type: 'sine', gain: 0.08 });
  playTone({ freq: 1320, duration: 0.4, type: 'sine', gain: 0.06 });

  envelope.classList.add('open');
  await wait(900);

  /* ===== ACT 2: COSMIC PULLBACK ===== */
  $('#chromatic').classList.add('flash');
  setTimeout(() => $('#chromatic').classList.remove('flash'), 700);

  gsap.to(actEnvelope, {
    opacity: 0, duration: 1.2, ease: 'power2.inOut',
    onComplete: () => actEnvelope.classList.add('hidden'),
  });

  galaxyGroup.visible = true;
  galaxyGroup.position.set(0, 0, -1400);
  galaxyGroup.scale.setScalar(0.01);

  gsap.to(camera.position, { z: 1600, duration: 7, ease: 'power3.inOut' });
  gsap.to(galaxyGroup.position, { z: -300, duration: 7, ease: 'power2.inOut' });
  gsap.to(galaxyGroup.scale, { x: 1, y: 1, z: 1, duration: 7, ease: 'power2.inOut' });
  gsap.to(galaxyGroup.rotation, { x: 0.2, z: Math.PI * 0.7, duration: 7, ease: 'power2.inOut' });

  playWhoosh();
  shake(2);
  await wait(3000);

  /* ===== ACT 3: CONTROL PANEL ===== */
  gsap.to(galaxyGroup.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 2.8, ease: 'power2.in' });
  gsap.to(camera.position, {
    z: 60, duration: 3.2, ease: 'power2.inOut',
    onComplete: () => { galaxyGroup.visible = false; },
  });

  await wait(1400);

  actHighlights.classList.remove('hidden');
  actHighlights.style.opacity = 1;

  await wait(900);

  terminal.classList.remove('hidden');
  await wait(500);
  playTone({ freq: 440, duration: 0.1, type: 'square', gain: 0.04 });

  await typeText(terminalText, '> scanning year 2026...\n', 26);
  await wait(500);
  await typeText(terminalText, '> loading highlights  [████████████████████] 100%\n', 16);
  await wait(700);
  await typeText(terminalText, '> indexing memories...\n', 26);
  await wait(600);
  await typeText(terminalText, '> ERROR: too many highlights to display\n', 22);

  terminal.classList.add('error');
  playBoom();
  shake(4);
  $('#chromatic').classList.add('flash');
  setTimeout(() => $('#chromatic').classList.remove('flash'), 700);
  await wait(1000);

  await typeText(terminalText, '> retrying...\n', 40);
  await wait(500);
  await typeText(terminalText, '> ...\n', 100);
  await wait(900);
  await typeText(terminalText, '> filtering... removing duplicates...\n', 28);
  await wait(700);
  await typeText(terminalText, '> 1 result found\n', 55);
  await wait(1400);

  terminal.classList.remove('error');
  playTone({ freq: 880, duration: 0.6, type: 'sine', gain: 0.08 });
  await wait(400);

  const youEl = document.createElement('span');
  youEl.style.cssText = 'color:#ff5fa2;text-shadow:0 0 26px #ff5fa2,0 0 52px #ff5fa2;font-weight:700;';
  youEl.textContent = '\n> MY HIGHLIGHT: ONLY YOU\n';
  terminalText.appendChild(youEl);
  playTone({ freq: 1320, duration: 0.8, type: 'sine', gain: 0.08 });

  await wait(1100);

  /* Big "ONLY YOU!" reveal */
  const youReveal = $('#you-reveal');
  terminal.classList.add('hidden');
  youReveal.classList.remove('hidden');
  playTone({ freq: 1560, duration: 0.5, type: 'sine', gain: 0.1 });
  playTone({ freq: 1040, duration: 0.7, type: 'sine', gain: 0.07 });
  playBoom();
  shake(5);
  $('#chromatic').classList.add('flash');
  setTimeout(() => $('#chromatic').classList.remove('flash'), 700);

  spawnRing(new THREE.Vector3(0, 0, 0), 0xff5fa2);
  await wait(200);
  spawnRing(new THREE.Vector3(0, 0, 0), 0xa05fff);
  await wait(200);
  spawnRing(new THREE.Vector3(0, 0, 0), 0x5fd4ff);

  await wait(3400);

  /* ===== ACT 4: TUNNEL ===== */
  gsap.to(actHighlights, {
    opacity: 0, duration: 1.2, ease: 'power2.inOut',
    onComplete: () => actHighlights.classList.add('hidden'),
  });

  await wait(600);

  tunnel.visible = true;
  tunnelActive = true;
  playWhoosh();
  shake(2);
  gsap.to(camera.position, { z: 300, duration: 1.8, ease: 'power2.in' });

  for (let i = 0; i < 3; i++) {
    await wait(1200);
    shake(1.5);
  }
  await wait(1400);

  tunnelActive = false;
  gsap.to(tunnel.material, {
    opacity: 0, duration: 1.5, ease: 'power2.in',
    onComplete: () => { tunnel.visible = false; },
  });
  gsap.to(camera.position, { z: 60, duration: 1.5, ease: 'power2.out' });

  await wait(1500);

  /* ===== FINALE ===== */
  actFinale.classList.remove('hidden');
  actFinale.style.opacity = 1;

  buildSparkles();

  $('#chromatic').classList.add('flash');
  setTimeout(() => $('#chromatic').classList.remove('flash'), 700);
  playBoom();
  shake(6);

  spawnRing(new THREE.Vector3(0, 0, 0), 0xff5fa2);
  setTimeout(() => spawnRing(new THREE.Vector3(0, 0, 0), 0xa05fff), 120);
  setTimeout(() => spawnRing(new THREE.Vector3(0, 0, 0), 0x5fd4ff), 240);
  setTimeout(() => spawnRing(new THREE.Vector3(0, 0, 0), 0xffd27a), 360);
  setTimeout(() => spawnRing(new THREE.Vector3(0, 0, 0), 0xff8fc0), 480);

  const colors = [
    new THREE.Color('#ff5fa2'), new THREE.Color('#a05fff'),
    new THREE.Color('#5fd4ff'), new THREE.Color('#ffd27a'),
    new THREE.Color('#ff8fc0'),
  ];
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      const origin = new THREE.Vector3(
        (Math.random() - 0.5) * 300,
        (Math.random() - 0.5) * 200 + 40,
        -100 - Math.random() * 250
      );
      spawnFirework(origin, colors[i % colors.length]);
      playBoom();
      shake(2);
    }, i * 180);
  }

  await wait(500);
  await typeText($('#finale-text'), 'Happy New Year to my Favourite Human', 45);
  await wait(300);
  await typeText($('#finale-sub'), "— here's to 2027, and to you. ✨", 45);

  spawnFireworksLoop();

  $('#replay').addEventListener('click', () => location.reload());
}

/* ---------- 15. SPARKLES ---------- */
function buildSparkles() {
  const container = $('#sparkles');
  if (!container) {
    console.warn('⚠ #sparkles not found — skipping sparkle build');
    return;
  }
  if (container.dataset.built) return;
  container.dataset.built = '1';
  const count = isMobile ? 40 : 90;
  const colors = ['#fff', '#ffd27a', '#ff5fa2', '#a05fff', '#5fd4ff'];
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDuration = (6 + Math.random() * 8) + 's';
    s.style.animationDelay = (Math.random() * 10) + 's';
    const size = 2 + Math.random() * 3;
    const c = colors[i % colors.length];
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.background = `radial-gradient(circle, ${c}, transparent 70%)`;
    s.style.boxShadow = `0 0 ${6 + size * 3}px ${c}`;
    container.appendChild(s);
  }
}

/* ---------- 16. FIREWORKS LOOP ---------- */
function spawnFireworksLoop() {
  const colors = [
    new THREE.Color('#ff5fa2'), new THREE.Color('#a05fff'),
    new THREE.Color('#5fd4ff'), new THREE.Color('#ffd27a'),
    new THREE.Color('#ff8fc0'),
  ];

  let count = 0;
  const interval = setInterval(() => {
    const origin = new THREE.Vector3(
      (Math.random() - 0.5) * 280,
      (Math.random() - 0.5) * 200 + 50,
      -80 - Math.random() * 240
    );
    spawnFirework(origin, colors[Math.floor(Math.random() * colors.length)]);
    playBoom();
    shake(1.4);
    count++;
    if (count > 20) clearInterval(interval);
  }, 480);

  setTimeout(() => {
    const soft = setInterval(() => {
      const origin = new THREE.Vector3(
        (Math.random() - 0.5) * 400,
        (Math.random() - 0.5) * 260 + 70,
        -120 - Math.random() * 350
      );
      spawnFirework(origin, colors[Math.floor(Math.random() * colors.length)]);
      if (Math.random() > 0.5) playBoom();
      if (Math.random() > 0.7) shake(0.8);
    }, 1100);
    setTimeout(() => clearInterval(soft), 60000);
  }, 10000);
}

/* ---------- 17. POPUP CODE GATE (hard lock) ---------- */
function openPopup() {
  if (!codePopup || started) return;
  codePopup.classList.remove('hidden');
  codeMsg.textContent = '';
  codeMsg.classList.remove('show');
  codeInput.value = '';
  setTimeout(() => codeInput.focus(), 200);
  playTone({ freq: 660, duration: 0.15, type: 'sine', gain: 0.05 });
}

function closePopup() {
  if (!codePopup) return;
  codePopup.classList.add('hidden');
}

function tryUnlock() {
  const value = (codeInput.value || '').trim().toLowerCase();
  if (value === SECRET_CODE) {
    codeMsg.textContent = '✦ unlocked ✦';
    codeMsg.classList.add('show');
    codeMsg.style.color = '#ffd27a';
    playTone({ freq: 880, duration: 0.3, type: 'sine', gain: 0.08 });
    playTone({ freq: 1320, duration: 0.4, type: 'sine', gain: 0.06 });

    // 🔓 Remove the CSS lock guard from the envelope
    if (envelope) envelope.classList.remove('locked');

    setTimeout(() => {
      closePopup();
      startJourney();
    }, 500);
  } else {
    codeMsg.textContent = 'that’s not the secret…';
    codeMsg.classList.add('show');
    codeMsg.style.color = '#ff5fa2';
    if (codePopupCard) {
      codePopupCard.classList.remove('shake');
      void codePopupCard.offsetWidth;
      codePopupCard.classList.add('shake');
    }
    playTone({ freq: 220, duration: 0.15, type: 'square', gain: 0.05 });
  }
}

/* Envelope tap → ONLY open the popup (never the envelope itself) */
if (envelope) {
  envelope.addEventListener('click', () => {
    if (started) return;
    openPopup();
  });
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (started) return;
      openPopup();
    }
  });
}

if (codeForm) {
  codeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    tryUnlock();
  });
}

if (codePopupClose) {
  codePopupClose.addEventListener('click', closePopup);
}

if (codePopup) {
  codePopup.addEventListener('click', (e) => {
    if (e.target === codePopup) closePopup();
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && codePopup && !codePopup.classList.contains('hidden')) {
    closePopup();
  }
});

console.log('%c🔒 ONLY YOU — press the envelope, enter the secret to unlock', 'color:#ff5fa2;font-size:15px;font-weight:bold;');
