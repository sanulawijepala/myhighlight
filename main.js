/* ============================================================
   THE ONLY HIGHLIGHT — main.js
   Three.js + GSAP orchestration
   ============================================================ */
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { EffectComposer } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';
import gsap from 'https://unpkg.com/gsap@3.12.5/index.js';

/* ------------------------------------------------------------
   0. UTILITIES
   ------------------------------------------------------------ */
const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const isMobile = matchMedia('(max-width: 640px)').matches;

/* ------------------------------------------------------------
   1. THREE.JS SCENE
   ------------------------------------------------------------ */
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x05060f, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05060f, 0.0006);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 8000);
camera.position.set(0, 0, 60);

/* Post-processing: bloom is the magic */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight),
  1.4,  // strength
  0.7,  // radius
  0.15  // threshold
);
composer.addPass(bloom);

/* ------------------------------------------------------------
   2. STARFIELD (deep space)
   ------------------------------------------------------------ */
const starCount = isMobile ? 3000 : 7000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
const starCol = new Float32Array(starCount * 3);
const palette = [
  new THREE.Color('#ffffff'),
  new THREE.Color('#a05fff'),
  new THREE.Color('#5fd4ff'),
  new THREE.Color('#ff5fa2'),
  new THREE.Color('#ffd27a'),
];
for (let i = 0; i < starCount; i++) {
  const r = 1200 + Math.random() * 1600;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  starPos[i * 3 + 2] = r * Math.cos(phi);
  const c = palette[Math.floor(Math.random() * palette.length)];
  starCol[i * 3] = c.r; starCol[i * 3 + 1] = c.g; starCol[i * 3 + 2] = c.b;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
  size: 4,
  vertexColors: true,
  transparent: true,
  opacity: 0.9,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true,
}));
scene.add(stars);

/* ------------------------------------------------------------
   3. GALAXY SPIRAL (Act 2 visual anchor)
   ------------------------------------------------------------ */
const galaxyGroup = new THREE.Group();
scene.add(galaxyGroup);

const galCount = isMobile ? 2500 : 6000;
const galGeo = new THREE.BufferGeometry();
const galPos = new Float32Array(galCount * 3);
const galCol = new Float32Array(galCount * 3);
const branches = 4;
for (let i = 0; i < galCount; i++) {
  const radius = Math.pow(Math.random(), 0.7) * 260;
  const branchAngle = (i % branches) * (Math.PI * 2 / branches);
  const spin = radius * 0.012;
  const angle = branchAngle + spin + (Math.random() - 0.5) * 0.55;
  const scatter = (Math.random() - 0.5) * (radius * 0.12);
  galPos[i * 3]     = Math.cos(angle) * radius + scatter;
  galPos[i * 3 + 1] = (Math.random() - 0.5) * 30 * (1 - radius / 300);
  galPos[i * 3 + 2] = Math.sin(angle) * radius + scatter;
  const inner = new THREE.Color('#ffd27a');
  const mid   = new THREE.Color('#ff5fa2');
  const outer = new THREE.Color('#5fd4ff');
  const t = radius / 260;
  const c = t < 0.5
    ? inner.clone().lerp(mid, t * 2)
    : mid.clone().lerp(outer, (t - 0.5) * 2);
  galCol[i * 3] = c.r; galCol[i * 3 + 1] = c.g; galCol[i * 3 + 2] = c.b;
}
galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
galGeo.setAttribute('color', new THREE.BufferAttribute(galCol, 3));
const galaxy = new THREE.Points(galGeo, new THREE.PointsMaterial({
  size: 2.2,
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true,
}));
galaxy.rotation.x = 0.5;
galaxyGroup.add(galaxy);
galaxyGroup.position.set(0, 0, -400);
galaxyGroup.visible = false;

/* ------------------------------------------------------------
   4. PARTICLE TUNNEL (Act 4)
   ------------------------------------------------------------ */
const tunnelCount = isMobile ? 2000 : 5000;
const tunnelGeo = new THREE.BufferGeometry();
const tPos = new Float32Array(tunnelCount * 3);
const tCol = new Float32Array(tunnelCount * 3);
const tunnelPalette = [
  new THREE.Color('#ff5fa2'),
  new THREE.Color('#a05fff'),
  new THREE.Color('#5fd4ff'),
  new THREE.Color('#ffd27a'),
];
for (let i = 0; i < tunnelCount; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 6 + Math.random() * 24;
  const z = -Math.random() * 1200;
  tPos[i * 3]     = Math.cos(angle) * radius;
  tPos[i * 3 + 1] = Math.sin(angle) * radius;
  tPos[i * 3 + 2] = z;
  const c = tunnelPalette[i % tunnelPalette.length];
  tCol[i * 3] = c.r; tCol[i * 3 + 1] = c.g; tCol[i * 3 + 2] = c.b;
}
tunnelGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
tunnelGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));
const tunnel = new THREE.Points(tunnelGeo, new THREE.PointsMaterial({
  size: 1.4,
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true,
}));
tunnel.visible = false;
scene.add(tunnel);

/* ------------------------------------------------------------
   5. FIREWORKS (Act 4 finale)
   ------------------------------------------------------------ */
class Firework {
  constructor(origin, color) {
    this.particles = [];
    const count = isMobile ? 60 : 120;
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 20 + Math.random() * 40;
      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.sin(phi) * Math.sin(theta) * speed;
      const vz = Math.cos(phi) * speed;
      this.particles.push({
        pos: origin.clone(),
        vel: new THREE.Vector3(vx, vy, vz),
        life: 1,
        decay: 0.008 + Math.random() * 0.012,
        color: color.clone(),
      });
    }
    this.alive = true;
  }
  update() {
    let anyAlive = false;
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.pos.add(p.vel);
      p.vel.multiplyScalar(0.97);
      p.vel.y -= 0.35;
      p.life -= p.decay;
      anyAlive = true;
    }
    this.alive = anyAlive;
  }
}

const fireworks = [];
const fireworkGroup = new THREE.Group();
scene.add(fireworkGroup);

/* Build a single Points object that holds all firework particles */
let fwPositions, fwColors, fwPoints, fwGeo;
const MAX_FW = isMobile ? 1200 : 3000;

function initFireworkSystem() {
  fwGeo = new THREE.BufferGeometry();
  fwPositions = new Float32Array(MAX_FW * 3);
  fwColors = new Float32Array(MAX_FW * 3);
  fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPositions, 3));
  fwGeo.setAttribute('color', new THREE.BufferAttribute(fwColors, 3));
  fwPoints = new THREE.Points(fwGeo, new THREE.PointsMaterial({
    size: 1.6,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  }));
  fwPoints.frustumCulled = false;
  fireworkGroup.add(fwPoints);
}
initFireworkSystem();

function spawnFirework(origin, color) {
  fireworks.push(new Firework(origin, color));
}

function updateFireworks() {
  // flatten active particles
  let idx = 0;
  for (const fw of fireworks) {
    fw.update();
    for (const p of fw.particles) {
      if (p.life <= 0) continue;
      if (idx >= MAX_FW) break;
      fwPositions[idx * 3]     = p.pos.x;
      fwPositions[idx * 3 + 1] = p.pos.y;
      fwPositions[idx * 3 + 2] = p.pos.z;
      const fade = Math.max(p.life, 0);
      fwColors[idx * 3]     = p.color.r * fade;
      fwColors[idx * 3 + 1] = p.color.g * fade;
      fwColors[idx * 3 + 2] = p.color.b * fade;
      idx++;
    }
  }
  // clear remaining
  for (let i = idx; i < MAX_FW; i++) {
    fwPositions[i * 3] = 0; fwPositions[i * 3 + 1] = 0; fwPositions[i * 3 + 2] = -9999;
    fwColors[i * 3] = 0; fwColors[i * 3 + 1] = 0; fwColors[i * 3 + 2] = 0;
  }
  fwGeo.attributes.position.needsUpdate = true;
  fwGeo.attributes.color.needsUpdate = true;
  // remove dead
  for (let i = fireworks.length - 1; i >= 0; i--) {
    if (!fireworks[i].alive) fireworks.splice(i, 1);
  }
}

/* ------------------------------------------------------------
   6. RENDER LOOP
   ------------------------------------------------------------ */
const clock = new THREE.Clock();
let tunnelActive = false;
let tunnelSpeed = 3;

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // gentle starfield rotation
  stars.rotation.y = t * 0.008;
  stars.rotation.x = Math.sin(t * 0.1) * 0.02;

  // galaxy spin
  if (galaxyGroup.visible) {
    galaxy.rotation.z = t * 0.05;
  }

  // tunnel movement
  if (tunnelActive) {
    tunnel.position.z += tunnelSpeed;
    if (tunnel.position.z > 600) tunnel.position.z = 0;
    // subtle camera shake
    camera.position.x = Math.sin(t * 8) * 0.25;
    camera.position.y = Math.cos(t * 7) * 0.25;
  } else {
    camera.position.x = 0;
    camera.position.y = 0;
  }

  updateFireworks();
  composer.render();
  requestAnimationFrame(animate);
}
animate();

/* ------------------------------------------------------------
   7. RESIZE
   ------------------------------------------------------------ */
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

/* ------------------------------------------------------------
   8. AUDIO (procedural — no files needed)
   ------------------------------------------------------------ */
let audioCtx = null;
let muted = false;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone({ freq = 440, duration = 0.15, type = 'sine', gain = 0.06 }) {
  if (muted) return;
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
}

function playWhoosh() {
  if (muted) return;
  ensureAudio();
  const bufferSize = audioCtx.sampleRate * 0.8;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const g = audioCtx.createGain();
  g.gain.value = 0.15;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(200, audioCtx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(3000, audioCtx.currentTime + 0.6);
  src.connect(filter).connect(g).connect(audioCtx.destination);
  src.start();
}

function playBoom() {
  if (muted) return;
  ensureAudio();
  const bufferSize = audioCtx.sampleRate * 0.6;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 3);
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const g = audioCtx.createGain();
  g.gain.value = 0.25;
  src.connect(g).connect(audioCtx.destination);
  src.start();
}

$('#mute').addEventListener('click', () => {
  muted = !muted;
  $('#mute').textContent = muted ? '🔇' : '🔊';
});

/* ------------------------------------------------------------
   9. TYPEWRITER
   ------------------------------------------------------------ */
async function typeText(el, text, speed = 24) {
  for (let i = 0; i < text.length; i++) {
    el.textContent += text[i];
    if (text[i] !== ' ' && text[i] !== '\n') {
      playTone({ freq: 660 + Math.random() * 200, duration: 0.04, type: 'square', gain: 0.015 });
    }
    await wait(speed);
  }
}

/* ------------------------------------------------------------
   10. ACT ORCHESTRATION
   ------------------------------------------------------------ */
const actEnvelope = $('#act-envelope');
const actHighlights = $('#act-highlights');
const actFinale = $('#act-finale');
const envelope = $('#envelope');
const terminal = $('#terminal');
const terminalText = $('#terminal-text');

/* Build highlight cards (no photos — pure concept cards) */
const highlights = [
  { icon: '✨', title: 'The Spark', sub: 'when the year began and you were already the plot twist' },
  { icon: '🌌', title: 'The Nights', sub: 'conversations that stretched past midnight and into memory' },
  { icon: '🔥', title: 'The Chaos', sub: 'the days that refused to go quietly — and we loved them' },
  { icon: '💫', title: 'The Quiet', sub: 'moments that didn\'t need words to be unforgettable' },
  { icon: '🎆', title: 'The Last Chapter', sub: 'and then the year tried to end without saying goodbye' },
];

const cardsContainer = $('#cards');
highlights.forEach((h, i) => {
  const card = document.createElement('div');
  card.className = 'card';
  card.style.transitionDelay = `${i * 120}ms`;
  card.innerHTML = `
    <div class="card-icon">${h.icon}</div>
    <div class="card-title">${h.title}</div>
    <div class="card-sub">${h.sub}</div>
  `;
  cardsContainer.appendChild(card);
});

/* ------------------------------------------------------------
   MAIN FLOW
   ------------------------------------------------------------ */
async function runExperience() {
  // ===== ACT 1: OPEN ENVELOPE =====
  envelope.addEventListener('click', startJourney, { once: true });
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') startJourney();
  }, { once: true });
}

async function startJourney() {
  playTone({ freq: 880, duration: 0.3, type: 'sine', gain: 0.08 });
  playTone({ freq: 1320, duration: 0.4, type: 'sine', gain: 0.06 });

  envelope.classList.add('open');

  await wait(900);

  // ===== ACT 2: COSMIC PULLBACK =====
  // Hide envelope overlay, reveal galaxy
  gsap.to(actEnvelope, {
    opacity: 0,
    duration: 1.2,
    ease: 'power2.inOut',
    onComplete: () => actEnvelope.classList.add('hidden'),
  });

  // Reveal galaxy in the distance
  galaxyGroup.visible = true;
  galaxyGroup.position.set(0, 0, -1200);
  galaxyGroup.scale.setScalar(0.01);

  // Camera pullback through space
  gsap.to(camera.position, {
    z: 1400,
    duration: 6,
    ease: 'power3.inOut',
  });
  gsap.to(galaxyGroup.position, {
    z: -300,
    duration: 6,
    ease: 'power2.inOut',
  });
  gsap.to(galaxyGroup.scale, {
    x: 1, y: 1, z: 1,
    duration: 6,
    ease: 'power2.inOut',
  });
  gsap.to(galaxyGroup.rotation, {
    x: 0.2, z: Math.PI * 0.6,
    duration: 6,
    ease: 'power2.inOut',
  });

  playWhoosh();
  await wait(2400);

  // ===== ACT 3: HIGHLIGHTS =====
  // Fade galaxy out, bring camera back
  gsap.to(galaxyGroup.scale, {
    x: 0.001, y: 0.001, z: 0.001,
    duration: 2.5,
    ease: 'power2.in',
  });
  gsap.to(camera.position, {
    z: 60,
    duration: 3,
    ease: 'power2.inOut',
    onComplete: () => { galaxyGroup.visible = false; },
  });

  await wait(1200);

  actHighlights.classList.remove('hidden');
  actHighlights.style.opacity = 1;

  // Stagger cards in
  const cards = document.querySelectorAll('.card');
  cards.forEach((c, i) => {
    setTimeout(() => c.classList.add('show'), i * 180);
  });

  await wait(1800);

  // ===== ERROR SEQUENCE =====
  await wait(600);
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
  await wait(900);

  await typeText(terminalText, '> retrying...\n', 40);
  await wait(500);
  await typeText(terminalText, '> ...\n', 100);
  await wait(900);
  await typeText(terminalText, '> 1 result found\n', 55);
  await wait(1100);

  // The reveal
  terminal.classList.remove('error');
  playTone({ freq: 880, duration: 0.6, type: 'sine', gain: 0.08 });
  await wait(300);
  const heartEl = document.createElement('span');
  heartEl.style.color = '#ff5fa2';
  heartEl.style.textShadow = '0 0 20px #ff5fa2, 0 0 40px #ff5fa2';
  heartEl.style.fontWeight = '700';
  heartEl.textContent = '\n> ❤  YOU ARE THE ONLY HIGHLIGHT  ❤\n';
  terminalText.appendChild(heartEl);
  playTone({ freq: 1320, duration: 0.8, type: 'sine', gain: 0.08 });

  await wait(2200);

  // ===== ACT 4: TUNNEL TO 2027 =====
  gsap.to(actHighlights, {
    opacity: 0,
    duration: 1.2,
    ease: 'power2.inOut',
    onComplete: () => actHighlights.classList.add('hidden'),
  });

  await wait(600);

  // Activate tunnel
  tunnel.visible = true;
  tunnelActive = true;
  playWhoosh();

  // zoom camera forward
  gsap.to(camera.position, {
    z: 300,
    duration: 1.5,
    ease: 'power2.in',
  });

  await wait(5000);

  // arrive at 2027
  tunnelActive = false;
  gsap.to(tunnel.material, {
    opacity: 0,
    duration: 1.5,
    ease: 'power2.in',
    onComplete: () => { tunnel.visible = false; },
  });
  gsap.to(camera.position, {
    z: 60,
    duration: 1.5,
    ease: 'power2.out',
  });

  await wait(1500);

  // ===== FINALE =====
  actFinale.classList.remove('hidden');
  actFinale.style.opacity = 1;

  // Type finale text
  const finaleText = $('#finale-text');
  const finaleSub = $('#finale-sub');
  await typeText(finaleText, 'Happy New Year to my Favourite Human', 40);
  await wait(400);
  await typeText(finaleSub, '— here\'s to 2027, and to you. ✨', 40);

  // Launch fireworks
  spawnFireworks();
  playBoom();

  // replay button
  $('#replay').addEventListener('click', () => location.reload());
}

function spawnFireworks() {
  const colors = [
    new THREE.Color('#ff5fa2'),
    new THREE.Color('#a05fff'),
    new THREE.Color('#5fd4ff'),
    new THREE.Color('#ffd27a'),
    new THREE.Color('#ff8fc0'),
  ];
  let count = 0;
  const interval = setInterval(() => {
    const origin = new THREE.Vector3(
      (Math.random() - 0.5) * 200,
      (Math.random() - 0.5) * 150 + 40,
      -80 - Math.random() * 200
    );
    spawnFirework(origin, colors[Math.floor(Math.random() * colors.length)]);
    playBoom();
    count++;
    if (count > 16) clearInterval(interval);
  }, 550);

  // keep launching softly
  setTimeout(() => {
    const soft = setInterval(() => {
      const origin = new THREE.Vector3(
        (Math.random() - 0.5) * 300,
        (Math.random() - 0.5) * 200 + 60,
        -120 - Math.random() * 300
      );
      spawnFirework(origin, colors[Math.floor(Math.random() * colors.length)]);
      if (Math.random() > 0.6) playBoom();
    }, 1600);
    // stop after 30s
    setTimeout(() => clearInterval(soft), 30000);
  }, 6000);
}

/* ------------------------------------------------------------
   11. KICK OFF
   ------------------------------------------------------------ */
runExperience();