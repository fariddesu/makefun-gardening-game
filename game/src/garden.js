// Core garden simulation state: 5x4 soil beds, seed/harvest inventories, calendar, rain, particles, and actions.

import { GRID, SEASON, bedRect } from './config.js';
import {
  CROPS,
  CROP_BY_ID,
  STAGE_RIPE,
  STAGE_SEED,
  canFulfillOrder,
  createOrder,
  stageFromGrowth,
} from './crops.js';
import { createRng } from './random.js';

export const TOOL_WATER = 'water';

function emptyCropMap(fill = 0) {
  const map = {};
  for (const crop of CROPS) map[crop.id] = fill;
  return map;
}

export function createGarden(seed = 101, audio = null) {
  const rng = createRng(seed);

  const state = {
    seed,
    time: 0,
    day: 1,
    totalDays: SEASON.totalDays,
    isRainDay: false,
    rainDaysVisited: 0,
    coins: SEASON.startingCoins,
    seasonCoinsEarned: 0,
    orderCoinsEarned: 0,
    ordersCompleted: 0,
    seeds: emptyCropMap(0),
    basket: emptyCropMap(0),
    seasonHarvests: emptyCropMap(0),
    activeTool: 'seed:radish',
    activeOrder: createOrder(0),
    showLedger: false,
    seasonComplete: false,
    hoveredBed: -1,
    focusedBed: 0,
    pointer: { x: 640, y: 400, inside: false, down: false },
    can: {
      x: 560,
      y: 350,
      tilt: 0,
      pourTimer: 0,
      pouringBed: -1,
      forcedPose: false,
    },
    dayFlash: 0,
    toast: { text: '', timer: 0, tone: 'warm' },
    beds: [],
    particles: [],
    popups: [],
    raindrops: [],
    butterflies: [],
    motes: [],
    clouds: [],
  };

  function makeBeds() {
    state.beds = [];
    for (let row = 0; row < GRID.rows; row += 1) {
      for (let col = 0; col < GRID.cols; col += 1) {
        state.beds.push({
          index: row * GRID.cols + col,
          col,
          row,
          cropId: null,
          daysGrown: 0,
          stage: STAGE_SEED,
          watered: false,
          residualDamp: false,
          richness: 0,
          bounce: 0,
          waterRipple: 0,
          harvestGlow: 0,
          swayPhase: rng.range(0, Math.PI * 2),
        });
      }
    }
  }

  function initAmbient() {
    state.clouds = [
      { x: 180, y: 74, scale: 1.05, speed: 6 },
      { x: 540, y: 58, scale: 0.85, speed: 4.5 },
      { x: 960, y: 82, scale: 1.15, speed: 5.2 },
      { x: 1210, y: 62, scale: 0.75, speed: 3.8 },
    ];
    state.butterflies = [
      { x: 340, y: 260, phase: 0.4, color: '#ffe078', accent: '#c97128', speed: 24 },
      { x: 890, y: 430, phase: 2.3, color: '#fff3d6', accent: '#6b95c4', speed: 20 },
      { x: 1120, y: 500, phase: 4.1, color: '#ffbfa0', accent: '#9e4733', speed: 18 },
    ];
    state.motes = [];
    for (let i = 0; i < 24; i += 1) {
      state.motes.push({
        x: rng.range(40, 1240),
        y: rng.range(130, 630),
        r: rng.range(1.4, 3.1),
        phase: rng.range(0, Math.PI * 2),
        speedY: rng.range(-8, -3),
        speedX: rng.range(-4, 6),
      });
    }
    state.raindrops = [];
    for (let i = 0; i < 95; i += 1) {
      state.raindrops.push({
        x: rng.range(0, 1280),
        y: rng.range(0, 800),
        len: rng.range(14, 24),
        speed: rng.range(460, 620),
      });
    }
  }

  function showToast(text, tone = 'warm', duration = 2.6) {
    state.toast.text = text;
    state.toast.tone = tone;
    state.toast.timer = duration;
  }

  function spawnPopup(x, y, text, color = '#ffd95e', scale = 1) {
    state.popups.push({
      x,
      y,
      text,
      color,
      scale,
      age: 0,
      life: 1.45,
      vy: -38,
    });
  }

  function spawnWaterDroplets(bedIndex, count = 14) {
    const bed = state.beds[bedIndex];
    if (!bed) return;
    const rect = bedRect(bed.col, bed.row);
    const spoutX = rect.x + rect.w * 0.63;
    const spoutY = rect.y - 16;
    const targetX = rect.x + rect.w * 0.48;
    const targetY = rect.y + rect.h * 0.56;
    for (let i = 0; i < count; i += 1) {
      const t = i / Math.max(1, count - 1);
      state.particles.push({
        kind: 'droplet',
        x: spoutX + rng.range(-5, 5),
        y: spoutY + rng.range(-4, 4),
        vx: (targetX - spoutX) * rng.range(1.6, 2.5) + rng.range(-24, 24),
        vy: rng.range(45, 110) + t * 25,
        gravity: 340,
        size: rng.range(2.6, 4.6),
        age: rng.range(0, 0.12),
        life: rng.range(0.45, 0.72),
        floorY: targetY + rng.range(-10, 14),
      });
    }
  }

  function spawnSoilPuff(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed) return;
    const rect = bedRect(bed.col, bed.row);
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.54;
    for (let i = 0; i < 10; i += 1) {
      const angle = rng.range(Math.PI * 1.05, Math.PI * 1.95);
      const speed = rng.range(24, 72);
      state.particles.push({
        kind: 'soil',
        x: cx + rng.range(-18, 18),
        y: cy + rng.range(-6, 8),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 190,
        size: rng.range(2.5, 4.8),
        age: 0,
        life: rng.range(0.32, 0.55),
        color: i % 2 === 0 ? '#6b4226' : '#a8784e',
      });
    }
  }

  function spawnHarvestBurst(bedIndex, crop) {
    const bed = state.beds[bedIndex];
    if (!bed) return;
    const rect = bedRect(bed.col, bed.row);
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.35;
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18 + rng.range(-0.15, 0.15);
      const speed = rng.range(38, 118);
      state.particles.push({
        kind: i % 3 === 0 ? 'petal' : 'sparkle',
        x: cx + rng.range(-12, 12),
        y: cy + rng.range(-12, 12),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        gravity: 115,
        size: rng.range(4, 8),
        age: 0,
        life: rng.range(0.55, 0.95),
        color: i % 2 === 0 ? '#ffe066' : crop.accent,
      });
    }
  }

  function reset() {
    state.time = 0;
    state.day = 1;
    state.isRainDay = false;
    state.rainDaysVisited = 0;
    state.coins = SEASON.startingCoins;
    state.seasonCoinsEarned = 0;
    state.orderCoinsEarned = 0;
    state.ordersCompleted = 0;
    state.seeds = emptyCropMap(0);
    for (const crop of CROPS) state.seeds[crop.id] = crop.startingSeeds;
    state.basket = emptyCropMap(0);
    state.seasonHarvests = emptyCropMap(0);
    state.activeTool = 'seed:radish';
    state.activeOrder = createOrder(0);
    state.showLedger = false;
    state.seasonComplete = false;
    state.dayFlash = 0;
    state.particles = [];
    state.popups = [];
    state.can.pourTimer = 0;
    state.can.pouringBed = -1;
    state.can.forcedPose = false;
    makeBeds();
    initAmbient();
    // Starter welcoming beds so Day 1 already feels cozy and inviting.
    setBedCrop(6, 'radish', 1, false, true);
    setBedCrop(7, 'carrot', 1, false, true);
    setBedCrop(11, 'sunflower', 0, false, false);
    showToast('Welcome to Sunloom Garden! Plant seeds, water crops, and grow a bountiful spring.', 'warm', 4.0);
  }

  function setBedCrop(bedIndex, cropId, daysGrown = 0, watered = false, residualDamp = false, richness = 0) {
    const bed = state.beds[bedIndex];
    if (!bed) return;
    const crop = cropId ? CROP_BY_ID[cropId] : null;
    bed.cropId = crop ? crop.id : null;
    bed.daysGrown = crop ? Math.max(0, Math.min(daysGrown, crop.growDays)) : 0;
    bed.stage = crop ? stageFromGrowth(bed.daysGrown, crop.growDays) : STAGE_SEED;
    bed.watered = Boolean(watered);
    bed.residualDamp = Boolean(residualDamp);
    bed.richness = richness;
  }

  function selectTool(toolId) {
    state.activeTool = toolId;
    state.can.forcedPose = false;
    audio?.playSelect();
  }

  function buySeed(cropId) {
    const crop = CROP_BY_ID[cropId];
    if (!crop) return false;
    if (state.coins < crop.seedCost) {
      showToast(`Need ${crop.seedCost} coins for ${crop.name} seeds.`, 'warn', 2.0);
      audio?.playDenied();
      return false;
    }
    state.coins -= crop.seedCost;
    state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
    state.activeTool = `seed:${cropId}`;
    audio?.playBuy();
    showToast(`Bought 1 ${crop.name} seed packet (-${crop.seedCost}c).`, 'warm', 1.8);
    return true;
  }

  function plantSeed(bedIndex, cropId) {
    const bed = state.beds[bedIndex];
    const crop = CROP_BY_ID[cropId];
    if (!bed || !crop || bed.cropId !== null) return false;
    if ((state.seeds[cropId] ?? 0) <= 0) {
      if (state.coins >= crop.seedCost) {
        showToast(`Out of ${crop.name} seeds — click +Buy (${crop.seedCost}c) below!`, 'warn', 2.2);
      } else {
        showToast(`No ${crop.name} seeds left. Harvest crops to earn coins!`, 'warn', 2.2);
      }
      audio?.playDenied();
      return false;
    }
    state.seeds[cropId] -= 1;
    bed.cropId = crop.id;
    bed.daysGrown = 0;
    bed.stage = STAGE_SEED;
    bed.bounce = 1;
    if (state.isRainDay) {
      bed.watered = true;
    }
    spawnSoilPuff(bedIndex);
    audio?.playPlant();
    return true;
  }

  function waterBed(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed) return false;
    const rect = bedRect(bed.col, bed.row);
    state.can.forcedPose = false;
    state.can.pouringBed = bedIndex;
    state.can.pourTimer = 0.65;
    state.can.x = rect.x + rect.w * 0.78;
    state.can.y = rect.y - 22;

    if (!bed.watered) {
      bed.watered = true;
      bed.waterRipple = 1;
      bed.bounce = 0.7;
      spawnWaterDroplets(bedIndex, 16);
      audio?.playWater();
      return true;
    }
    bed.waterRipple = 0.6;
    spawnWaterDroplets(bedIndex, 8);
    audio?.playWater();
    return true;
  }

  function harvestBed(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed || !bed.cropId || bed.stage < STAGE_RIPE) return false;
    const crop = CROP_BY_ID[bed.cropId];
    const fertileBonus = bed.richness >= 2 ? 4 : 0;
    const payout = crop.sellValue + fertileBonus;

    state.coins += payout;
    state.seasonCoinsEarned += payout;
    state.basket[crop.id] = (state.basket[crop.id] ?? 0) + 1;
    state.seasonHarvests[crop.id] = (state.seasonHarvests[crop.id] ?? 0) + 1;

    const rect = bedRect(bed.col, bed.row);
    spawnHarvestBurst(bedIndex, crop);
    spawnPopup(
      rect.x + rect.w * 0.5,
      rect.y + 18,
      `+${payout} coins`,
      fertileBonus > 0 ? '#fff07c' : '#ffd95e',
      crop.id === 'pumpkin' ? 1.24 : 1.04,
    );

    bed.cropId = null;
    bed.daysGrown = 0;
    bed.stage = STAGE_SEED;
    bed.harvestGlow = 1;
    bed.bounce = 0.9;
    bed.richness = Math.max(0, bed.richness - 1);
    audio?.playHarvest();

    if (canFulfillOrder(state.activeOrder, state.basket)) {
      showToast(`Harvested ${crop.name} (+${payout}c)! Village Order ready to deliver!`, 'good', 2.6);
    }
    return true;
  }

  function interactBed(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed || state.showLedger) return false;
    state.focusedBed = bedIndex;

    // Ripe crops always harvest immediately on click so harvesting feels crisp and joyful.
    if (bed.cropId && bed.stage === STAGE_RIPE) {
      return harvestBed(bedIndex);
    }

    if (state.activeTool === TOOL_WATER) {
      return waterBed(bedIndex);
    }

    if (state.activeTool.startsWith('seed:')) {
      const cropId = state.activeTool.slice(5);
      if (bed.cropId === null) {
        return plantSeed(bedIndex, cropId);
      }
      // Clicking an already-planted dry bed gently prompts to water it.
      if (!bed.watered) {
        showToast('Switch to the Watering Can [1] to water this crop.', 'warm', 2.0);
        audio?.playSelect();
      }
      return false;
    }

    return false;
  }

  function fulfillActiveOrder() {
    if (!canFulfillOrder(state.activeOrder, state.basket)) {
      showToast('Harvest the listed crops to fulfill this Village Order.', 'warn', 2.0);
      audio?.playDenied();
      return false;
    }
    const order = state.activeOrder;
    for (const item of order.items) {
      state.basket[item.cropId] -= item.count;
    }
    state.coins += order.bonus;
    state.seasonCoinsEarned += order.bonus;
    state.orderCoinsEarned += order.bonus;
    state.ordersCompleted += 1;
    spawnPopup(1144, 108, `+${order.bonus} coins`, '#8ef59b', 1.18);
    audio?.playOrder();
    showToast(`Delivered "${order.title}" for +${order.bonus} bonus coins!`, 'good', 3.0);
    state.activeOrder = createOrder(state.ordersCompleted);
    return true;
  }

  function advanceDay() {
    if (state.day >= state.totalDays) {
      state.seasonComplete = true;
      state.showLedger = true;
      return;
    }

    let grewCount = 0;
    let newlyRipe = 0;
    for (const bed of state.beds) {
      const hadWater = bed.watered;
      if (bed.cropId) {
        const crop = CROP_BY_ID[bed.cropId];
        if (hadWater && bed.daysGrown < crop.growDays) {
          bed.daysGrown += 1;
          bed.stage = stageFromGrowth(bed.daysGrown, crop.growDays);
          bed.bounce = 0.8;
          grewCount += 1;
          if (bed.stage === STAGE_RIPE) newlyRipe += 1;
        }
      }
      bed.residualDamp = hadWater;
      bed.richness = hadWater ? Math.min(3, bed.richness + 1) : Math.max(0, bed.richness - 1);
      bed.watered = false;
    }

    state.day += 1;
    state.isRainDay = SEASON.rainDays.includes(state.day);
    state.dayFlash = 1;

    if (state.isRainDay) {
      state.rainDaysVisited += 1;
      for (const bed of state.beds) {
        bed.watered = true;
        bed.waterRipple = 0.7;
      }
      showToast(`Day ${state.day}: RAIN — everything watered automatically!`, 'rain', 3.4);
    } else if (state.day >= state.totalDays) {
      state.seasonComplete = true;
      state.showLedger = true;
      showToast('Day 28 of Spring reached! Review your Season Harvest Ledger.', 'good', 4.0);
    } else if (newlyRipe > 0) {
      showToast(`Day ${state.day} dawns — ${newlyRipe} crop${newlyRipe === 1 ? '' : 's'} ripe to harvest!`, 'good', 2.8);
    } else if (grewCount > 0) {
      showToast(`Day ${state.day} — ${grewCount} watered crop${grewCount === 1 ? '' : 's'} grew overnight.`, 'warm', 2.4);
    } else {
      showToast(`Day ${state.day} — dry beds paused; water crops to help them grow.`, 'warm', 2.4);
    }

    audio?.playNewDay(state.isRainDay);
  }

  function toggleLedger(force) {
    state.showLedger = typeof force === 'boolean' ? force : !state.showLedger;
    audio?.playSelect();
  }

  function totalBasketCount() {
    let total = 0;
    for (const crop of CROPS) total += state.basket[crop.id] ?? 0;
    return total;
  }

  function totalSeasonHarvests() {
    let total = 0;
    for (const crop of CROPS) total += state.seasonHarvests[crop.id] ?? 0;
    return total;
  }

  function step(dt) {
    const clamped = Math.min(0.05, Math.max(0, dt));
    state.time += clamped;

    if (state.dayFlash > 0) state.dayFlash = Math.max(0, state.dayFlash - clamped * 1.9);
    if (state.toast.timer > 0) state.toast.timer = Math.max(0, state.toast.timer - clamped);

    for (const cloud of state.clouds) {
      cloud.x += cloud.speed * clamped;
      if (cloud.x > 1380) cloud.x = -120;
    }

    for (const bf of state.butterflies) {
      bf.phase += clamped * 3.1;
      bf.x += Math.cos(bf.phase * 0.45) * bf.speed * clamped;
      bf.y += Math.sin(bf.phase * 0.85) * 14 * clamped;
      if (bf.x < 120) bf.x = 120;
      if (bf.x > 1220) bf.x = 1220;
      if (bf.y < 180) bf.y = 180;
      if (bf.y > 590) bf.y = 590;
    }

    for (const mote of state.motes) {
      mote.phase += clamped * 1.5;
      mote.x += (mote.speedX + Math.sin(mote.phase) * 4) * clamped;
      mote.y += mote.speedY * clamped;
      if (mote.y < 120) {
        mote.y = 635;
        mote.x = rng.range(40, 1240);
      }
    }

    if (state.isRainDay) {
      for (const drop of state.raindrops) {
        drop.x -= drop.speed * 0.16 * clamped;
        drop.y += drop.speed * clamped;
        if (drop.y > 800) {
          drop.y = -20;
          drop.x = rng.range(0, 1340);
        }
      }
    }

    for (const bed of state.beds) {
      if (bed.bounce > 0) bed.bounce = Math.max(0, bed.bounce - clamped * 3.2);
      if (bed.waterRipple > 0) bed.waterRipple = Math.max(0, bed.waterRipple - clamped * 1.5);
      if (bed.harvestGlow > 0) bed.harvestGlow = Math.max(0, bed.harvestGlow - clamped * 1.8);
    }

    // Watering can smooth follow & pouring tilt animation.
    if (!state.can.forcedPose) {
      if (state.can.pourTimer > 0) {
        state.can.pourTimer = Math.max(0, state.can.pourTimer - clamped);
        state.can.tilt += (-0.62 - state.can.tilt) * Math.min(1, clamped * 14);
        if (state.can.pouringBed >= 0 && Math.random() < clamped * 22) {
          spawnWaterDroplets(state.can.pouringBed, 2);
        }
      } else {
        const targetX = state.pointer.inside ? state.pointer.x + 26 : 580;
        const targetY = state.pointer.inside ? state.pointer.y - 18 : 370;
        state.can.x += (targetX - state.can.x) * Math.min(1, clamped * 16);
        state.can.y += (targetY - state.can.y) * Math.min(1, clamped * 16);
        state.can.tilt += (-0.12 - state.can.tilt) * Math.min(1, clamped * 12);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.age += clamped;
      if (p.age >= p.life) {
        state.particles.splice(i, 1);
        continue;
      }
      p.vy += (p.gravity ?? 0) * clamped;
      p.x += p.vx * clamped;
      p.y += p.vy * clamped;
      if (p.kind === 'droplet' && p.floorY && p.y > p.floorY) {
        p.y = p.floorY;
        p.vy = -Math.abs(p.vy) * 0.22;
        p.vx *= 0.5;
      }
    }

    for (let i = state.popups.length - 1; i >= 0; i -= 1) {
      const pop = state.popups[i];
      pop.age += clamped;
      pop.y += pop.vy * clamped;
      pop.vy *= Math.pow(0.35, clamped);
      if (pop.age >= pop.life) {
        state.popups.splice(i, 1);
      }
    }
  }

  reset();

  return {
    state,
    reset,
    step,
    selectTool,
    buySeed,
    plantSeed,
    waterBed,
    harvestBed,
    interactBed,
    fulfillActiveOrder,
    advanceDay,
    toggleLedger,
    setBedCrop,
    spawnPopup,
    spawnWaterDroplets,
    spawnHarvestBurst,
    showToast,
    totalBasketCount,
    totalSeasonHarvests,
  };
}
