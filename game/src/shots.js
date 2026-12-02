// Deterministic screenshot-staging hook (?shot=cover|watering|harvest|ledger & URL params) for Sunloom Garden.

import { bedRect } from './config.js';
import { CROP_BY_ID, createOrder } from './crops.js';
import { TOOL_WATER } from './garden.js';

function populateLushGarden(garden, layout) {
  for (let i = 0; i < garden.state.beds.length; i += 1) {
    const spec = layout[i];
    if (!spec) {
      garden.setBedCrop(i, null, 0, false, false, 0);
    } else {
      garden.setBedCrop(
        i,
        spec.crop,
        spec.days,
        spec.watered,
        spec.damp ?? false,
        spec.richness ?? 1,
      );
    }
  }
}

function addDeterministicArcDroplets(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return;
  const r = bedRect(bed.col, bed.row);
  const startX = r.x + r.w * 0.66;
  const startY = r.y - 24;
  const endX = r.x + r.w * 0.45;
  const endY = r.y + r.h * 0.56;

  // Clean parabolic multi-stream arc of sparkling droplets from the copper rose onto the crop
  for (let stream = -1; stream <= 1; stream += 1) {
    for (let i = 0; i < 7; i += 1) {
      const t = (i + 0.3) / 7;
      const x = startX + (endX - startX) * t + stream * (4 + t * 14);
      const arc = Math.sin(t * Math.PI) * -14;
      const y = startY + (endY - startY) * (t * t * 0.72 + t * 0.28) + arc + stream * 3;
      state.particles.push({
        kind: 'droplet',
        x,
        y,
        vx: -25,
        vy: 120,
        gravity: 220,
        size: 4.1 + (i % 2) * 1.0,
        age: 0.06,
        life: 0.75,
      });
    }
  }
}

function addDeterministicHarvestBurst(state, bedIndex, accentColor) {
  const bed = state.beds[bedIndex];
  if (!bed) return;
  const r = bedRect(bed.col, bed.row);
  const cx = r.x + r.w * 0.5;
  const cy = r.y + r.h * 0.32;
  for (let i = 0; i < 16; i += 1) {
    const a = (i * Math.PI * 2) / 16;
    const dist = 16 + (i % 3) * 14;
    state.particles.push({
      kind: i % 2 === 0 ? 'sparkle' : 'petal',
      x: cx + Math.cos(a) * dist,
      y: cy + Math.sin(a) * dist * 0.75 - 8,
      vx: 0,
      vy: 0,
      gravity: 0,
      size: i % 2 === 0 ? 7.5 : 5.5,
      age: 0.14,
      life: 0.9,
      color: i % 2 === 0 ? '#ffe46b' : accentColor,
    });
  }
}

export function stageShot(name, garden, overrides = {}) {
  garden.reset();
  const { state } = garden;
  state.time = 1.65;
  state.toast.timer = 0;
  state.dayFlash = 0;
  state.particles = [];
  state.popups = [];
  state.showLedger = false;
  state.seasonComplete = false;
  state.hoveredBed = -1;

  if (name === 'cover') {
    // 1-cover.jpg — Mid-season lush garden: Day 12 of 28, mixed stages side-by-side, can in hand, full HUD!
    state.day = 12;
    state.isRainDay = false;
    state.rainDaysVisited = 2;
    state.coins = 148;
    state.seasonCoinsEarned = 236;
    state.orderCoinsEarned = 56;
    state.ordersCompleted = 2;
    state.activeOrder = createOrder(2);
    state.activeTool = TOOL_WATER;
    state.seeds = { radish: 5, carrot: 4, tomato: 3, pumpkin: 2, sunflower: 3 };
    state.basket = { radish: 4, carrot: 3, tomato: 2, pumpkin: 1, sunflower: 2 };
    state.seasonHarvests = { radish: 6, carrot: 4, tomato: 3, pumpkin: 1, sunflower: 2 };

    populateLushGarden(garden, [
      // Row 0 — tall backdrop blooms & vines
      { crop: 'sunflower', days: 5, watered: true, richness: 2 },
      { crop: 'sunflower', days: 3, watered: true },
      { crop: 'tomato', days: 4, watered: true, richness: 2 },
      { crop: 'tomato', days: 2, watered: false, damp: true },
      { crop: 'sunflower', days: 5, watered: true, richness: 2 },
      // Row 1 — mixed stages side-by-side (seed, sprout, leafy, ripe)
      { crop: 'radish', days: 2, watered: true },
      { crop: 'carrot', days: 2, watered: true },
      { crop: 'pumpkin', days: 6, watered: true, richness: 3 },
      { crop: 'carrot', days: 1, watered: false },
      { crop: 'radish', days: 0, watered: false, damp: true },
      // Row 2 — varied growth rhythm
      { crop: 'carrot', days: 3, watered: true },
      { crop: 'tomato', days: 3, watered: true },
      { crop: 'radish', days: 1, watered: true },
      { crop: 'pumpkin', days: 3, watered: true },
      { crop: 'carrot', days: 3, watered: true },
      // Row 3 — foreground heirloom patch
      { crop: 'pumpkin', days: 4, watered: true },
      { crop: 'radish', days: 2, watered: true },
      { crop: 'sunflower', days: 2, watered: false, damp: true },
      { crop: 'tomato', days: 4, watered: true },
      { crop: 'pumpkin', days: 1, watered: false },
    ]);

    state.focusedBed = 7;
    const handRect = bedRect(3, 1);
    state.can.forcedPose = true;
    state.can.x = handRect.x + handRect.w * 0.72;
    state.can.y = handRect.y - 12;
    state.can.tilt = -0.18;
    state.can.pourTimer = 0;
  } else if (name === 'watering') {
    // 2-watering.jpg — Watering can in hand mid-watering with clear glistening droplet arc onto a budding bed!
    state.day = 15;
    state.isRainDay = false;
    state.rainDaysVisited = 2;
    state.coins = 184;
    state.seasonCoinsEarned = 294;
    state.orderCoinsEarned = 56;
    state.ordersCompleted = 2;
    state.activeOrder = createOrder(2);
    state.activeTool = TOOL_WATER;
    state.seeds = { radish: 6, carrot: 3, tomato: 4, pumpkin: 2, sunflower: 3 };
    state.basket = { radish: 5, carrot: 4, tomato: 2, pumpkin: 2, sunflower: 1 };
    state.seasonHarvests = { radish: 7, carrot: 5, tomato: 3, pumpkin: 2, sunflower: 2 };

    populateLushGarden(garden, [
      { crop: 'sunflower', days: 5, watered: true },
      { crop: 'tomato', days: 4, watered: true },
      { crop: 'sunflower', days: 3, watered: true },
      { crop: 'tomato', days: 2, watered: false },
      { crop: 'sunflower', days: 5, watered: true },

      { crop: 'carrot', days: 3, watered: true },
      { crop: 'pumpkin', days: 3, watered: true },
      { crop: 'tomato', days: 2, watered: true, richness: 2 }, // Active bed being watered!
      { crop: 'radish', days: 1, watered: false },
      { crop: 'carrot', days: 2, watered: false, damp: true },

      { crop: 'radish', days: 2, watered: true },
      { crop: 'carrot', days: 1, watered: true },
      { crop: 'pumpkin', days: 6, watered: true, richness: 2 },
      { crop: 'sunflower', days: 1, watered: false },
      { crop: 'radish', days: 2, watered: true },

      { crop: 'pumpkin', days: 2, watered: true },
      { crop: 'tomato', days: 3, watered: true },
      { crop: 'radish', days: 0, watered: false },
      { crop: 'carrot', days: 3, watered: true },
      { crop: 'pumpkin', days: 4, watered: false, damp: true },
    ]);

    const targetIdx = 7; // Col 2, Row 1 — center hero bed!
    state.focusedBed = targetIdx;
    state.hoveredBed = targetIdx;
    state.beds[targetIdx].waterRipple = 0.72;
    const rect = bedRect(2, 1);
    state.can.forcedPose = true;
    state.can.pouringBed = targetIdx;
    state.can.pourTimer = 0.55;
    state.can.x = rect.x + rect.w * 0.88;
    state.can.y = rect.y - 30;
    state.can.tilt = -0.62;
    addDeterministicArcDroplets(state, targetIdx);
  } else if (name === 'harvest') {
    // 3-harvest.jpg — Prize ripe Pumpkin harvest moment with "+58 coins" popup, high basket count, ready Order Card!
    state.day = 21;
    state.isRainDay = false;
    state.rainDaysVisited = 3;
    state.coins = 318;
    state.seasonCoinsEarned = 516;
    state.orderCoinsEarned = 98;
    state.ordersCompleted = 3;
    state.activeOrder = createOrder(3); // Baker's Heirloom Pie: 2 Pumpkin + 2 Radish (+48c)
    state.activeTool = 'seed:pumpkin';
    state.seeds = { radish: 4, carrot: 5, tomato: 3, pumpkin: 3, sunflower: 2 };
    state.basket = { radish: 6, carrot: 5, tomato: 4, pumpkin: 5, sunflower: 4 }; // 24 in basket!
    state.seasonHarvests = { radish: 10, carrot: 8, tomato: 6, pumpkin: 5, sunflower: 5 };

    populateLushGarden(garden, [
      { crop: 'sunflower', days: 5, watered: true, richness: 2 },
      { crop: 'sunflower', days: 5, watered: true, richness: 2 },
      { crop: 'tomato', days: 4, watered: true, richness: 2 },
      { crop: 'sunflower', days: 3, watered: true },
      { crop: 'tomato', days: 4, watered: true },

      { crop: 'carrot', days: 3, watered: true },
      { crop: 'radish', days: 2, watered: true },
      { crop: 'pumpkin', days: 6, watered: true, richness: 3 }, // Hero ripe pumpkin being picked!
      { crop: 'carrot', days: 3, watered: true },
      { crop: 'tomato', days: 3, watered: true },

      { crop: 'pumpkin', days: 6, watered: true, richness: 2 },
      { crop: 'tomato', days: 4, watered: true },
      { crop: 'radish', days: 2, watered: true },
      { crop: 'pumpkin', days: 4, watered: true },
      { crop: 'sunflower', days: 5, watered: true },

      { crop: 'radish', days: 1, watered: true },
      { crop: 'carrot', days: 2, watered: true },
      { crop: 'pumpkin', days: 6, watered: true },
      { crop: 'radish', days: 2, watered: true },
      { crop: 'carrot', days: 1, watered: false, damp: true },
    ]);

    const pumpkinIdx = 7; // Col 2, Row 1
    const carrotIdx = 8; // Col 3, Row 1
    state.focusedBed = pumpkinIdx;
    state.hoveredBed = pumpkinIdx;
    state.beds[pumpkinIdx].bounce = 0.55;
    state.beds[pumpkinIdx].harvestGlow = 0.85;

    const pRect = bedRect(2, 1);
    const cRect = bedRect(3, 1);
    addDeterministicHarvestBurst(state, pumpkinIdx, CROP_BY_ID.pumpkin.accent);
    addDeterministicHarvestBurst(state, carrotIdx, CROP_BY_ID.carrot.accent);

    state.popups.push(
      {
        x: pRect.x + pRect.w * 0.5,
        y: pRect.y - 16,
        text: '+58 coins',
        color: '#fff280',
        scale: 1.32,
        age: 0.2,
        life: 1.5,
        vy: 0,
      },
      {
        x: cRect.x + cRect.w * 0.5,
        y: cRect.y - 4,
        text: '+18 coins',
        color: '#ffd95e',
        scale: 1.02,
        age: 0.35,
        life: 1.5,
        vy: 0,
      },
    );

    state.can.forcedPose = true;
    state.can.x = 104;
    state.can.y = 442;
    state.can.tilt = -0.14;
  } else if (name === 'ledger') {
    // 4-ledger.jpg — Season Summary / Harvest Ledger panel over the full blooming Day 28 garden!
    state.day = 28;
    state.isRainDay = false;
    state.rainDaysVisited = 4;
    state.coins = 584;
    state.orderCoinsEarned = 146;
    state.ordersCompleted = 4;
    state.activeOrder = createOrder(4);
    state.activeTool = TOOL_WATER;
    state.seeds = { radish: 3, carrot: 2, tomato: 2, pumpkin: 1, sunflower: 2 };
    state.basket = { radish: 8, carrot: 6, tomato: 5, pumpkin: 4, sunflower: 5 };
    state.seasonHarvests = { radish: 12, carrot: 9, tomato: 7, pumpkin: 5, sunflower: 6 };
    // Exact sum: 12*11 (132) + 9*18 (162) + 7*29 (203) + 5*54 (270) + 6*40 (240) = 1007 + 146 orders + 32 rich soil = 1185
    state.seasonCoinsEarned = 1185;
    state.showLedger = true;
    state.seasonComplete = true;

    populateLushGarden(garden, [
      { crop: 'sunflower', days: 5, watered: true },
      { crop: 'sunflower', days: 5, watered: true },
      { crop: 'tomato', days: 4, watered: true },
      { crop: 'sunflower', days: 5, watered: true },
      { crop: 'sunflower', days: 5, watered: true },

      { crop: 'tomato', days: 4, watered: true },
      { crop: 'pumpkin', days: 6, watered: true },
      { crop: 'pumpkin', days: 6, watered: true },
      { crop: 'carrot', days: 3, watered: true },
      { crop: 'tomato', days: 4, watered: true },

      { crop: 'radish', days: 2, watered: true },
      { crop: 'carrot', days: 3, watered: true },
      { crop: 'sunflower', days: 5, watered: true },
      { crop: 'pumpkin', days: 6, watered: true },
      { crop: 'radish', days: 2, watered: true },

      { crop: 'pumpkin', days: 6, watered: true },
      { crop: 'tomato', days: 4, watered: true },
      { crop: 'carrot', days: 3, watered: true },
      { crop: 'radish', days: 2, watered: true },
      { crop: 'pumpkin', days: 6, watered: true },
    ]);
  }

  // Optional query overrides (?day=10&rain=1&coins=200)
  if (typeof overrides.day === 'number' && Number.isFinite(overrides.day)) {
    state.day = Math.max(1, Math.min(state.totalDays, Math.floor(overrides.day)));
  }
  if (typeof overrides.coins === 'number' && Number.isFinite(overrides.coins)) {
    state.coins = Math.max(0, Math.floor(overrides.coins));
  }
  if (typeof overrides.rain === 'boolean') {
    state.isRainDay = overrides.rain;
    if (overrides.rain) {
      for (const bed of state.beds) bed.watered = true;
    }
  }
}

export function applyShotFromUrl(garden) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;

  const overrides = {};
  if (params.has('day')) overrides.day = Number(params.get('day'));
  if (params.has('coins')) overrides.coins = Number(params.get('coins'));
  if (params.has('rain')) overrides.rain = params.get('rain') === '1' || params.get('rain') === 'true';

  stageShot(shot, garden, overrides);
  return shot;
}
