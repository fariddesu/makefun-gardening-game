// Entry point for Sunloom Garden: sets up the 1280x800 canvas, binds controls, and runs the game loop.

import { createAudio } from './audio.js';
import { WORLD } from './config.js';
import { createGarden } from './garden.js';
import { bindInput } from './input.js';
import { renderGame } from './render.js';
import { applyShotFromUrl, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 101;
const audio = createAudio();
const garden = createGarden(seed, audio);

let frozenForShot = false;
let lastStatus = '';

function syncCanvasResolution() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(WORLD.width * dpr);
  const targetH = Math.round(WORLD.height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function updateAccessibleStatus() {
  if (!statusEl) return;
  const s = garden.state;
  const next = `Spring Day ${s.day} of ${s.totalDays}, ${s.coins} coins, harvest basket ${garden.totalBasketCount()} crops${s.isRainDay ? ', rain day' : ''}.`;
  if (next !== lastStatus) {
    lastStatus = next;
    statusEl.textContent = next;
  }
}

function handleStage(shotName, overrides = {}) {
  stageShot(shotName, garden, overrides);
  frozenForShot = true;
  syncCanvasResolution();
  renderGame(ctx, garden, audio);
  updateAccessibleStatus();
}

// Expose deterministic staging hook for screenshot tooling and developer checks.
window.__SUNLOOM_STAGE__ = handleStage;
window.__SUNLOOM_GARDEN__ = garden;

const activeShot = applyShotFromUrl(garden);
if (activeShot) {
  frozenForShot = true;
}

bindInput(
  canvas,
  garden,
  audio,
  () => {
    frozenForShot = false;
  },
  (shotName) => {
    handleStage(shotName);
  },
);

window.addEventListener('resize', () => {
  syncCanvasResolution();
  renderGame(ctx, garden, audio);
});

syncCanvasResolution();
renderGame(ctx, garden, audio);
updateAccessibleStatus();

let lastFrame = performance.now();

function frame(now) {
  const dt = (now - lastFrame) / 1000;
  lastFrame = now;

  if (!frozenForShot) {
    garden.step(dt);
  }
  renderGame(ctx, garden, audio);
  updateAccessibleStatus();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
