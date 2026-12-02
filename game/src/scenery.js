// Golden-hour storybook countryside scenery, timber potting shed, raised cedar soil beds, and atmosphere.

import { GRID, PALETTE, WORLD, bedRect } from './config.js';
import { CROP_BY_ID, STAGE_RIPE } from './crops.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCloud(ctx, x, y, scale, isRain) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = isRain ? 'rgba(195, 206, 214, 0.72)' : 'rgba(255, 245, 222, 0.82)';
  ctx.beginPath();
  ctx.arc(-28, 6, 18, 0, Math.PI * 2);
  ctx.arc(-6, -4, 24, 0, Math.PI * 2);
  ctx.arc(22, 2, 20, 0, Math.PI * 2);
  ctx.arc(42, 8, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPottingShed(ctx) {
  ctx.save();
  // Cozy cottage potting shed tucked on the left edge
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(14, 152, 114, 108);
  // Vertical timber boards
  ctx.strokeStyle = 'rgba(68, 40, 22, 0.35)';
  ctx.lineWidth = 1.5;
  for (let x = 26; x < 126; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 152);
    ctx.lineTo(x, 260);
    ctx.stroke();
  }
  // Pitched warm terracotta-shingle roof
  ctx.fillStyle = '#9e4733';
  ctx.beginPath();
  ctx.moveTo(2, 160);
  ctx.lineTo(72, 114);
  ctx.lineTo(140, 160);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#692a1d';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Warm lantern-lit window
  ctx.fillStyle = '#ffe59c';
  ctx.fillRect(46, 174, 46, 40);
  ctx.strokeStyle = '#5c3921';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(46, 174, 46, 40);
  ctx.beginPath();
  ctx.moveTo(69, 174);
  ctx.lineTo(69, 214);
  ctx.moveTo(46, 194);
  ctx.lineTo(92, 194);
  ctx.stroke();

  // Stacked terracotta flower pots beside shed
  ctx.fillStyle = '#c9653c';
  ctx.beginPath();
  ctx.moveTo(98, 244);
  ctx.lineTo(120, 244);
  ctx.lineTo(116, 262);
  ctx.lineTo(102, 262);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#db794e';
  ctx.fillRect(96, 239, 26, 6);
  ctx.restore();
}

function drawRainBarrel(ctx, x, y, isRain) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40, 26, 14, 0.25)';
  ctx.beginPath();
  ctx.ellipse(2, 54, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cedar barrel staves
  const grad = ctx.createLinearGradient(-26, 0, 26, 0);
  grad.addColorStop(0, '#6d4427');
  grad.addColorStop(0.45, '#99643c');
  grad.addColorStop(1, '#59361e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-24, -22);
  ctx.quadraticCurveTo(-30, 16, -22, 50);
  ctx.quadraticCurveTo(0, 58, 22, 50);
  ctx.quadraticCurveTo(30, 16, 24, -22);
  ctx.closePath();
  ctx.fill();

  // Iron hoops
  ctx.strokeStyle = '#3f454d';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-26, -4);
  ctx.quadraticCurveTo(0, 2, 26, -4);
  ctx.moveTo(-25, 32);
  ctx.quadraticCurveTo(0, 38, 25, 32);
  ctx.stroke();

  // Shimmering water surface inside barrel
  ctx.fillStyle = '#4e2e1a';
  ctx.beginPath();
  ctx.ellipse(0, -22, 24, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isRain ? '#78c9eb' : '#57a8d1';
  ctx.beginPath();
  ctx.ellipse(0, -22, 19, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-2, -22, 9, 2.8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPicketFence(ctx) {
  ctx.save();
  // Horizontal rails
  ctx.fillStyle = '#e7d7b9';
  ctx.fillRect(126, 152, 1154, 7);
  ctx.fillRect(126, 174, 1154, 7);
  // Pickets
  for (let x = 136; x < 1272; x += 26) {
    ctx.fillStyle = x % 52 === 0 ? '#f4e8ce' : '#ece0c4';
    ctx.beginPath();
    ctx.moveTo(x, 140);
    ctx.lineTo(x + 7, 130);
    ctx.lineTo(x + 14, 140);
    ctx.lineTo(x + 14, 188);
    ctx.lineTo(x, 188);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 106, 76, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawWildflowers(ctx, time) {
  const spots = [
    [54, 480, '#ffe37a'], [82, 512, '#f7958b'], [46, 560, '#fff4cf'],
    [1068, 422, '#ffe37a'], [1118, 456, '#f4978e'], [1178, 434, '#fff4cf'],
    [1218, 488, '#ffd468'], [1085, 536, '#b8d9f8'], [1155, 566, '#ffe37a'],
    [1224, 582, '#f7958b'], [1048, 594, '#fff4cf'], [72, 608, '#ffd468'],
  ];
  for (let i = 0; i < spots.length; i += 1) {
    const [x, y, color] = spots[i];
    const sway = Math.sin(time * 2 + i) * 2;
    ctx.strokeStyle = '#4f7a38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x + sway, y);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + sway, y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d98a1e';
    ctx.beginPath();
    ctx.arc(x + sway, y, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGardenBench(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);

  // Soft meadow shadow
  ctx.fillStyle = 'rgba(34, 48, 22, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 32, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blooming hedgerow shrub tucked behind bench
  const shrub = [[-44, -18, 22], [-18, -26, 24], [14, -24, 23], [42, -16, 20]];
  for (let i = 0; i < shrub.length; i += 1) {
    const [sx, sy, sr] = shrub[i];
    ctx.fillStyle = i % 2 === 0 ? '#446f35' : '#588c42';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  const blossoms = [[-38, -22, '#f9c2b8'], [-10, -32, '#ffe480'], [20, -28, '#f9c2b8'], [40, -18, '#fff4cf']];
  for (const [bx, by, col] of blossoms) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cedar bench legs
  ctx.fillStyle = '#5c3921';
  ctx.fillRect(-44, 6, 8, 24);
  ctx.fillRect(36, 6, 8, 24);

  // Backrest slats
  ctx.fillStyle = '#99643d';
  roundRectPath(ctx, -50, -14, 100, 9, 3);
  ctx.fill();
  roundRectPath(ctx, -50, -2, 100, 9, 3);
  ctx.fill();
  ctx.strokeStyle = '#53311a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Bench seat plank
  ctx.fillStyle = '#b88052';
  roundRectPath(ctx, -54, 10, 108, 10, 4);
  ctx.fill();
  ctx.strokeStyle = '#53311a';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.restore();
}

export function drawBackdrop(ctx, state) {
  const isRain = state.isRainDay;

  // Golden-hour (or cozy spring rain) sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 210);
  if (isRain) {
    skyGrad.addColorStop(0, PALETTE.skyRainTop);
    skyGrad.addColorStop(0.55, PALETTE.skyRainMid);
    skyGrad.addColorStop(1, PALETTE.skyRainHorizon);
  } else {
    skyGrad.addColorStop(0, PALETTE.skyTop);
    skyGrad.addColorStop(0.55, PALETTE.skyMid);
    skyGrad.addColorStop(1, PALETTE.skyHorizon);
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, WORLD.width, 220);

  // Glowing golden-hour sun & soft rays
  if (!isRain) {
    const sunGrad = ctx.createRadialGradient(204, 128, 12, 204, 128, 130);
    sunGrad.addColorStop(0, 'rgba(255, 246, 206, 0.96)');
    sunGrad.addColorStop(0.32, 'rgba(255, 215, 118, 0.52)');
    sunGrad.addColorStop(1, 'rgba(255, 215, 118, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(204, 128, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.sunGlow;
    ctx.beginPath();
    ctx.arc(204, 128, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const cloud of state.clouds) {
    drawCloud(ctx, cloud.x, cloud.y, cloud.scale, isRain);
  }

  // Rolling storybook hills
  ctx.fillStyle = isRain ? '#657c6a' : PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 178);
  ctx.quadraticCurveTo(280, 116, 590, 162);
  ctx.quadraticCurveTo(920, 108, 1280, 158);
  ctx.lineTo(1280, 220);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isRain ? '#4f6d52' : PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.quadraticCurveTo(360, 146, 740, 180);
  ctx.quadraticCurveTo(1040, 144, 1280, 176);
  ctx.lineTo(1280, 230);
  ctx.lineTo(0, 230);
  ctx.closePath();
  ctx.fill();

  drawPicketFence(ctx);

  // Lush sunlit garden meadow ground
  const meadowGrad = ctx.createLinearGradient(0, 176, 0, WORLD.height);
  if (isRain) {
    meadowGrad.addColorStop(0, '#5a7a48');
    meadowGrad.addColorStop(0.5, '#4b683b');
    meadowGrad.addColorStop(1, '#3b522e');
  } else {
    meadowGrad.addColorStop(0, PALETTE.meadowLight);
    meadowGrad.addColorStop(0.45, PALETTE.meadowMid);
    meadowGrad.addColorStop(1, PALETTE.meadowDark);
  }
  ctx.fillStyle = meadowGrad;
  ctx.fillRect(0, 178, WORLD.width, WORLD.height - 178);

  // Warm sun wash across the center beds
  if (!isRain) {
    const glow = ctx.createRadialGradient(570, 390, 60, 570, 390, 520);
    glow.addColorStop(0, 'rgba(255, 234, 164, 0.22)');
    glow.addColorStop(1, 'rgba(255, 234, 164, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 178, WORLD.width, 520);
  }

  // Flagstone garden courtyard framing the 5x4 raised beds
  const patioX = GRID.x - 24;
  const patioY = GRID.y - 18;
  const patioW = GRID.cols * GRID.bedW + (GRID.cols - 1) * GRID.gapX + 48;
  const patioH = GRID.rows * GRID.bedH + (GRID.rows - 1) * GRID.gapY + 36;

  ctx.save();
  ctx.fillStyle = 'rgba(42, 34, 20, 0.28)';
  roundRectPath(ctx, patioX + 4, patioY + 6, patioW, patioH, 22);
  ctx.fill();

  ctx.fillStyle = isRain ? '#8b8570' : '#b7aa8b';
  roundRectPath(ctx, patioX, patioY, patioW, patioH, 20);
  ctx.fill();
  ctx.strokeStyle = '#7c7054';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Subtle stepping-stone tile texture in the courtyard
  ctx.strokeStyle = 'rgba(92, 82, 60, 0.24)';
  ctx.lineWidth = 1.5;
  for (let x = patioX + 46; x < patioX + patioW - 20; x += 58) {
    ctx.beginPath();
    ctx.moveTo(x, patioY + 4);
    ctx.lineTo(x, patioY + patioH - 4);
    ctx.stroke();
  }
  for (let y = patioY + 46; y < patioY + patioH - 20; y += 54) {
    ctx.beginPath();
    ctx.moveTo(patioX + 4, y);
    ctx.lineTo(patioX + patioW - 4, y);
    ctx.stroke();
  }
  ctx.restore();

  drawPottingShed(ctx);
  drawRainBarrel(ctx, 76, 366, isRain);
  drawGardenBench(ctx, 1146, 514);
  drawWildflowers(ctx, state.time);
}

export function drawBedBase(ctx, bed, rect, isHovered, isFocused, time) {
  ctx.save();

  // Soft drop shadow on the flagstone patio
  ctx.fillStyle = 'rgba(38, 25, 14, 0.34)';
  roundRectPath(ctx, rect.x + 3, rect.y + 6, rect.w, rect.h, 11);
  ctx.fill();

  // Raised cedar timber frame
  const woodGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  woodGrad.addColorStop(0, PALETTE.woodLight);
  woodGrad.addColorStop(0.5, PALETTE.woodMid);
  woodGrad.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = woodGrad;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();

  // Rim highlight & crisp border
  ctx.strokeStyle = isHovered || isFocused ? '#ffe285' : '#4a2e1c';
  ctx.lineWidth = isHovered || isFocused ? 3 : 2;
  ctx.stroke();

  // Corner brass timber pegs
  ctx.fillStyle = '#c89b52';
  const corners = [
    [rect.x + 5, rect.y + 5],
    [rect.x + rect.w - 5, rect.y + 5],
    [rect.x + 5, rect.y + rect.h - 5],
    [rect.x + rect.w - 5, rect.y + rect.h - 5],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner tilled soil loam — unmistakably darker & glossy when watered!
  const pad = 9;
  const sx = rect.x + pad;
  const sy = rect.y + pad;
  const sw = rect.w - pad * 2;
  const sh = rect.h - pad * 2;

  const soilColor = bed.watered
    ? PALETTE.soilWet
    : bed.residualDamp
      ? PALETTE.soilMoist
      : PALETTE.soilDry;
  const furrowColor = bed.watered ? PALETTE.soilWetFurrow : PALETTE.soilDryFurrow;

  ctx.fillStyle = soilColor;
  roundRectPath(ctx, sx, sy, sw, sh, 6);
  ctx.fill();

  // Horizontal tilled soil furrows
  ctx.strokeStyle = furrowColor;
  ctx.lineWidth = 2.4;
  for (let row = 1; row <= 4; row += 1) {
    const fy = sy + (sh * row) / 5;
    ctx.beginPath();
    ctx.moveTo(sx + 8, fy);
    ctx.quadraticCurveTo(sx + sw * 0.5, fy + 2.5, sx + sw - 8, fy);
    ctx.stroke();
  }

  // Subtle wet sheen & glistening moisture droplets when watered
  if (bed.watered) {
    const sheen = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    sheen.addColorStop(0, 'rgba(140, 210, 245, 0.14)');
    sheen.addColorStop(1, 'rgba(40, 20, 10, 0.12)');
    ctx.fillStyle = sheen;
    roundRectPath(ctx, sx, sy, sw, sh, 6);
    ctx.fill();
  }

  // Animated water ripple ring right after watering
  if (bed.waterRipple > 0) {
    const progress = 1 - bed.waterRipple;
    ctx.strokeStyle = `rgba(165, 225, 250, ${bed.waterRipple * 0.8})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(
      rect.x + rect.w * 0.5,
      rect.y + rect.h * 0.55,
      14 + progress * 44,
      8 + progress * 22,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  // Golden harvest halo on ripe beds
  if (bed.cropId && bed.stage === STAGE_RIPE) {
    const pulse = 0.25 + 0.18 * Math.sin(time * 4 + bed.index);
    ctx.strokeStyle = `rgba(255, 224, 102, ${pulse + 0.35})`;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, sx + 1, sy + 1, sw - 2, sh - 2, 6);
    ctx.stroke();
  }

  // Corner status pip: aqua drop if watered, warm dry cue if planted & needs water
  if (bed.watered) {
    ctx.save();
    ctx.translate(rect.x + rect.w - 17, rect.y + 17);
    ctx.fillStyle = 'rgba(77, 169, 212, 0.92)';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(5.5, 1, 0, 5.5);
    ctx.quadraticCurveTo(-5.5, 1, 0, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(-1.4, 0, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (bed.cropId && bed.stage < STAGE_RIPE) {
    // Small amber droplet outline reminding the player this crop needs water
    ctx.save();
    ctx.translate(rect.x + rect.w - 17, rect.y + 17);
    ctx.fillStyle = 'rgba(255, 232, 168, 0.9)';
    ctx.strokeStyle = '#9e5c1f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9e5c1f';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 0.5);
    ctx.restore();
  }

  // Subtle growth progress dots along bottom rim of planted beds
  if (bed.cropId) {
    const crop = CROP_BY_ID[bed.cropId];
    const dots = crop.growDays;
    const totalW = (dots - 1) * 9;
    const startX = rect.x + rect.w * 0.5 - totalW * 0.5;
    const dotY = rect.y + rect.h - 4.5;
    for (let i = 0; i < dots; i += 1) {
      ctx.fillStyle = i < bed.daysGrown ? '#ffe066' : 'rgba(42, 26, 14, 0.65)';
      ctx.beginPath();
      ctx.arc(startX + i * 9, dotY, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawAtmosphere(ctx, state) {
  // Golden sunlight pollen motes on sunny days
  if (!state.isRainDay) {
    for (const m of state.motes) {
      const alpha = 0.25 + 0.3 * Math.sin(m.phase);
      ctx.fillStyle = `rgba(255, 242, 186, ${alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting garden butterflies
    for (const bf of state.butterflies) {
      const flap = Math.abs(Math.sin(bf.phase * 4));
      ctx.save();
      ctx.translate(bf.x, bf.y);
      ctx.fillStyle = bf.color;
      ctx.beginPath();
      ctx.ellipse(-4, -2, 5.5, 2.5 + flap * 3.5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(4, -2, 5.5, 2.5 + flap * 3.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bf.accent;
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.3, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Cozy spring rain streaks
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 224, 245, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const drop of state.raindrops) {
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - drop.len * 0.16, drop.y + drop.len);
    }
    ctx.stroke();
    ctx.restore();
  }
}
