// Master frame renderer composing scenery, 5x4 garden beds, crops, particles, watering can in hand, and HUD.

import { drawCropInBed, drawWateringCan } from './botanicals.js';
import { WORLD, bedRect } from './config.js';
import { TOOL_WATER } from './garden.js';
import { drawHud } from './hud.js';
import { drawAtmosphere, drawBackdrop, drawBedBase } from './scenery.js';

function drawParticles(ctx, particles) {
  for (const p of particles) {
    const lifeFrac = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, lifeFrac * 1.25));

    if (p.kind === 'droplet') {
      ctx.fillStyle = '#7ad4fb';
      ctx.strokeStyle = '#2b7ea6';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.size * 1.35);
      ctx.quadraticCurveTo(p.x + p.size, p.y, p.x, p.y + p.size);
      ctx.quadraticCurveTo(p.x - p.size, p.y, p.x, p.y - p.size * 1.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(p.x - p.size * 0.25, p.y - p.size * 0.1, p.size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'soil') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * lifeFrac, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.color;
      const r = p.size * lifeFrac;
      ctx.beginPath();
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.3, Math.sin(a + Math.PI / 4) * r * 0.3);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 0.65, p.size * 0.4, p.age * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawFloatingPopups(ctx, popups) {
  for (const pop of popups) {
    const t = pop.age / pop.life;
    const alpha = t < 0.72 ? 1 : Math.max(0, (1 - t) / 0.28);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pop.x, pop.y);
    ctx.scale(pop.scale, pop.scale);

    // Warm pill shadow behind popup for high legibility over lush foliage
    ctx.font = 'bold 21px Georgia, serif';
    const w = ctx.measureText(pop.text).width + 24;
    ctx.fillStyle = 'rgba(54, 30, 12, 0.84)';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -16, w, 32, 16);
    ctx.fill();
    ctx.strokeStyle = '#ffe585';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = pop.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, 0, 1);
    ctx.restore();
  }
}

export function renderGame(ctx, garden, audio) {
  const { state } = garden;
  ctx.clearRect(0, 0, WORLD.width, WORLD.height);

  drawBackdrop(ctx, state);

  // Render raised beds & crops row-by-row (back to front) so tall sunflowers and tomatoes layer naturally!
  for (const bed of state.beds) {
    const rect = bedRect(bed.col, bed.row);
    drawBedBase(
      ctx,
      bed,
      rect,
      bed.index === state.hoveredBed,
      bed.index === state.focusedBed && !state.showLedger,
      state.time,
    );
    drawCropInBed(ctx, bed, rect, state.time);
  }

  drawParticles(ctx, state.particles);

  // Watering can in hand: visible whenever Watering Can tool is equipped, pouring, or staged in hand!
  const showCanInHand =
    !state.showLedger &&
    (state.activeTool === TOOL_WATER || state.can.pourTimer > 0 || state.can.forcedPose);
  if (showCanInHand) {
    const pouring = state.can.pourTimer > 0 || (state.can.forcedPose && state.can.tilt < -0.35);
    drawWateringCan(ctx, state.can.x, state.can.y, state.can.tilt, 1.18, pouring, state.time);
  }

  drawFloatingPopups(ctx, state.popups);
  drawAtmosphere(ctx, state);

  drawHud(
    ctx,
    state,
    audio ? audio.isMuted() : false,
    garden.totalBasketCount(),
    garden.totalSeasonHarvests(),
  );

  // Gentle golden dawn wash when advancing to a new day
  if (state.dayFlash > 0) {
    ctx.save();
    ctx.fillStyle = state.isRainDay
      ? `rgba(170, 212, 236, ${state.dayFlash * 0.34})`
      : `rgba(255, 236, 176, ${state.dayFlash * 0.38})`;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
    ctx.restore();
  }
}
