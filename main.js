/* ============================================================
   THE ONLY HIGHLIGHT — main.js
   Uses import map for "three" and "three/addons/"
   ============================================================ */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm';

/* ------------------------------------------------------------
   0. UTILITIES + ON-SCREEN ERROR REPORTER
   ------------------------------------------------------------ */
const $ = (s) => document.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const isMobile = matchMedia('(max-width: 640px)').matches;

function showError(msg) {
  const el = document.createElement('div');
  el.style.cssText = `
    position:fixed;bottom:10px;left:10px;z-index:99999;
    background:rgba(60,0,0,0.9);color:#ffb3b3;padding:10px 14px;
    font:12px/1.4 monospace;border-radius:8px;max-width:90vw;
    border:1px solid #a33;`;
  el.textContent = '⚠ ' + msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 8000);
}
window.addEventListener('error', (e) => showError(e.message || 'Unknown error'));
window.addEventListener('unhandledrejection', (e) => showError(String(e.reason)));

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

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight),
  1.4,
  0.7,
  0.15
);
composer.addPass(bloom);

/* ------------------------------------------------------------
   2. STARFIELD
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
   3. GALAXY SPIRAL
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
   4. PARTICLE TUNNEL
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
   5. FIREWORKS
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

const MAX_FW = isMobile ? 1200 : 3000;
const fwGeo = new THREE.BufferGeometry();
const fwPositions = new Float32Array(MAX_FW * 3);
const fwColors = new Float32Array(MAX_FW * 3);
fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPositions, 3));
fwGeo.setAttribute('color', new THREE.BufferAttribute(fwColors, 3));
const fwPoints = new THREE.Points(fwGeo, new THREE.PointsMaterial({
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
