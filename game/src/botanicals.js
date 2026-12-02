// Storybook botanical illustrations: 5 crops across all 4 growth stages, harvest icons, and copper watering can.

import { PALETTE } from './config.js';
import { STAGE_LEAFY, STAGE_RIPE, STAGE_SEED, STAGE_SPROUT } from './crops.js';

function drawSparkle(ctx, x, y, radius, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.lineTo(Math.cos(a + Math.PI / 4) * radius * 0.28, Math.sin(a + Math.PI / 4) * radius * 0.28);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSeedMound(ctx, x, y, accent) {
  // Soft freshly-patted soil mound with tucked seeds peeking out.
  ctx.save();
  ctx.translate(x, y + 6);
  ctx.fillStyle = '#5c3820';
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 11, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#73482b';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 18, 7.5, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Three little golden-cream seeds resting in the furrow.
  const pts = [[-8, 0], [0, -3], [8, 1]];
  for (const [sx, sy] of pts) {
    ctx.fillStyle = '#f2deb0';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 3.6, 2.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(sx + 1, sy, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSprout(ctx, x, y, sway, tint = '#74bd4f') {
  ctx.save();
  ctx.translate(x, y + 8);
  // Small soil collar
  ctx.fillStyle = '#53321c';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(sway * 0.14);
  // Tender arched stem
  ctx.strokeStyle = '#56993b';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.quadraticCurveTo(2, -11, 0, -21);
  ctx.stroke();

  // Twin cotyledon leaves
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.ellipse(-9, -20, 9.5, 5.2, -0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#97db6a';
  ctx.beginPath();
  ctx.ellipse(9, -21, 9.5, 5.2, 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Leaf midribs
  ctx.strokeStyle = '#477e31';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-12, -23);
  ctx.moveTo(0, -18);
  ctx.lineTo(12, -24);
  ctx.stroke();
  ctx.restore();
}

function drawRadish(ctx, x, y, stage, sway) {
  ctx.save();
  ctx.translate(x, y + 6);
  ctx.rotate(sway * 0.08);
  const ripe = stage === STAGE_RIPE;

  // Fan of scalloped radish greens
  const leaves = ripe
    ? [[-17, -26, -0.58, 16, 8], [17, -26, 0.58, 16, 8], [-8, -34, -0.22, 14, 7.5], [8, -34, 0.22, 14, 7.5], [0, -37, 0, 12, 8]]
    : [[-12, -20, -0.5, 13, 6.5], [12, -20, 0.5, 13, 6.5], [0, -26, 0, 11, 6.5]];

  for (let i = 0; i < leaves.length; i += 1) {
    const [lx, ly, rot, rx, ry] = leaves[i];
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = i % 2 === 0 ? '#4d963f' : '#6cb852';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38702d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.55, 0);
    ctx.lineTo(rx * 0.55, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Plump crimson-and-white bulb peeking from the soil
  const bulbR = ripe ? 16 : 9;
  const bulbY = ripe ? -7 : -3;
  const grad = ctx.createRadialGradient(-4, bulbY - 5, 2, 0, bulbY, bulbR + 3);
  grad.addColorStop(0, '#ff7d8d');
  grad.addColorStop(0.55, '#d63751');
  grad.addColorStop(1, '#9c1f35');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, bulbY, bulbR, bulbR * 0.88, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp ivory bottom tip peeking above the soil line
  if (ripe) {
    ctx.fillStyle = '#fff5ea';
    ctx.beginPath();
    ctx.ellipse(0, bulbY + 10, 9, 4.5, 0, 0, Math.PI);
    ctx.fill();
    // Glossy specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-6, bulbY - 5, 4.5, 2.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny soil rim hugging bulb
  ctx.fillStyle = '#4e2e1b';
  ctx.beginPath();
  ctx.ellipse(0, 5, 19, 4.5, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();
}

function drawCarrot(ctx, x, y, stage, sway) {
  ctx.save();
  ctx.translate(x, y + 6);
  ctx.rotate(sway * 0.09);
  const ripe = stage === STAGE_RIPE;

  // Feathery emerald carrot fronds
  const fronds = ripe ? [-0.65, -0.32, 0, 0.32, 0.65] : [-0.45, 0, 0.45];
  const len = ripe ? 38 : 26;
  for (let i = 0; i < fronds.length; i += 1) {
    const angle = fronds[i];
    ctx.save();
    ctx.translate(0, -10);
    ctx.rotate(angle);
    ctx.strokeStyle = i % 2 === 0 ? '#3f8a3c' : '#5db04e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -len);
    ctx.stroke();

    ctx.fillStyle = i % 2 === 0 ? '#57a849' : '#79c960';
    for (let s = 10; s <= len; s += 8) {
      ctx.beginPath();
      ctx.ellipse(-5, -s, 5.2, 2.4, -0.45, 0, Math.PI * 2);
      ctx.ellipse(5, -s, 5.2, 2.4, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Bright orange carrot shoulder rising out of the loam
  const w = ripe ? 15 : 8;
  const h = ripe ? 22 : 11;
  const grad = ctx.createLinearGradient(-w, -14, w, 6);
  grad.addColorStop(0, '#ffa53b');
  grad.addColorStop(0.55, '#eb6f1a');
  grad.addColorStop(1, '#bd4c0c');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-w, -11);
  ctx.quadraticCurveTo(0, -18, w, -11);
  ctx.lineTo(w * 0.48, h - 13);
  ctx.quadraticCurveTo(0, h - 9, -w * 0.48, h - 13);
  ctx.closePath();
  ctx.fill();

  if (ripe) {
    ctx.strokeStyle = 'rgba(130, 48, 8, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, -7);
    ctx.lineTo(4, -7);
    ctx.moveTo(-5, -1);
    ctx.lineTo(7, -1);
    ctx.stroke();
  }

  ctx.fillStyle = '#4e2e1b';
  ctx.beginPath();
  ctx.ellipse(0, 5, 19, 4.5, 0, 0, Math.PI);
  ctx.fill();
  ctx.restore();
}

function drawTomato(ctx, x, y, stage, sway) {
  ctx.save();
  ctx.translate(x, y + 6);
  const ripe = stage === STAGE_RIPE;

  // Wooden cedar trellis stake behind the vine
  ctx.fillStyle = '#8b5c37';
  ctx.fillRect(-3.5, -56, 7, 60);
  ctx.fillStyle = '#b17f52';
  ctx.fillRect(-2, -55, 2.5, 58);

  ctx.save();
  ctx.rotate(sway * 0.06);

  // Bushy layered tomato foliage
  const clusters = ripe
    ? [[-18, -22, 16], [18, -24, 16], [-13, -39, 15], [14, -38, 15], [0, -47, 15], [0, -28, 17]]
    : [[-13, -18, 13], [13, -20, 13], [0, -31, 14], [0, -18, 13]];

  for (let i = 0; i < clusters.length; i += 1) {
    const [cx, cy, r] = clusters[i];
    ctx.fillStyle = i % 2 === 0 ? '#3d7f36' : '#58a347';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!ripe) {
    // Sunny yellow star blossoms on budding tomato vine
    const blossoms = [[-10, -28], [11, -24], [2, -37]];
    for (const [bx, by] of blossoms) {
      ctx.fillStyle = '#ffe156';
      ctx.beginPath();
      ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d98f12';
      ctx.beginPath();
      ctx.arc(bx, by, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Plump ruby-red tomatoes hanging from the vine
    const fruits = [[-15, -18, 9.2], [14, -22, 9.5], [1, -34, 8.8], [-11, -38, 7.6]];
    for (const [fx, fy, fr] of fruits) {
      const grad = ctx.createRadialGradient(fx - 3, fy - 3, 1.5, fx, fy, fr);
      grad.addColorStop(0, '#ff6d59');
      grad.addColorStop(0.55, '#d62f24');
      grad.addColorStop(1, '#8f1a13');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath();
      ctx.ellipse(fx - 3, fy - 3, 2.8, 1.7, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Little green calyx star
      ctx.fillStyle = '#3b7d31';
      ctx.beginPath();
      ctx.arc(fx, fy - fr + 1.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();
}

function drawPumpkin(ctx, x, y, stage, sway) {
  ctx.save();
  ctx.translate(x, y + 6);
  const ripe = stage === STAGE_RIPE;

  // Spreading curling emerald vine leaves
  ctx.strokeStyle = '#3c7a33';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(-18, -10, 0, -4);
  ctx.quadraticCurveTo(20, -10, 35, 1);
  ctx.stroke();

  const leafPos = ripe
    ? [[-31, -8, -0.3], [31, -7, 0.3], [-19, -22, -0.2], [20, -21, 0.2]]
    : [[-20, -10, -0.35], [20, -10, 0.35], [0, -18, 0]];
  for (let i = 0; i < leafPos.length; i += 1) {
    const [lx, ly, rot] = leafPos[i];
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot + sway * 0.05);
    ctx.fillStyle = i % 2 === 0 ? '#458a3c' : '#63ad4f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (!ripe) {
    // Golden trumpet squash blossoms on the vine
    const flowers = [[-8, -14], [11, -12]];
    for (const [fx, fy] of flowers) {
      ctx.fillStyle = '#f7be31';
      ctx.beginPath();
      ctx.arc(fx, fy, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff099';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Big heirloom ribbed amber-orange pumpkin hero!
    ctx.save();
    ctx.translate(0, -11);

    // Shadow on soil
    ctx.fillStyle = 'rgba(42, 22, 10, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 27, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer lobes
    ctx.fillStyle = '#c85814';
    ctx.beginPath();
    ctx.ellipse(-15, 0, 13, 18, -0.1, 0, Math.PI * 2);
    ctx.ellipse(15, 0, 13, 18, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Inner warm lobes
    ctx.fillStyle = '#e8761c';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 12, 19.5, -0.05, 0, Math.PI * 2);
    ctx.ellipse(8, 0, 12, 19.5, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Center glowing rib
    const grad = ctx.createRadialGradient(-3, -6, 2, 0, 0, 19);
    grad.addColorStop(0, '#ffb547');
    grad.addColorStop(0.65, '#f2871f');
    grad.addColorStop(1, '#c95c14');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10.5, 20.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Twisted woody stem + curling tendril
    ctx.strokeStyle = '#576e2c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.quadraticCurveTo(3, -29, 10, -28);
    ctx.stroke();

    ctx.strokeStyle = '#6ba342';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-9, -22, 4.5, 0, Math.PI * 1.6);
    ctx.stroke();

    // Specular sheen
    ctx.fillStyle = 'rgba(255, 245, 210, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-4, -8, 3.6, 6.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawSunflower(ctx, x, y, stage, sway) {
  ctx.save();
  ctx.translate(x, y + 6);
  const ripe = stage === STAGE_RIPE;
  const stalkH = ripe ? 54 : 36;

  ctx.save();
  ctx.rotate(sway * 0.08);

  // Sturdy sunlit stalk
  ctx.strokeStyle = '#4e8f3b';
  ctx.lineWidth = ripe ? 5.2 : 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(3, -stalkH * 0.5, 0, -stalkH);
  ctx.stroke();

  // Broad heart-shaped leaves
  const leaves = ripe
    ? [[-14, -18, -0.5, 13, 8], [15, -26, 0.5, 13, 8], [-12, -36, -0.4, 11, 6.5]]
    : [[-12, -16, -0.5, 11, 6.5], [12, -22, 0.5, 11, 6.5]];
  for (let i = 0; i < leaves.length; i += 1) {
    const [lx, ly, rot, rx, ry] = leaves[i];
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = i % 2 === 0 ? '#4e963d' : '#6ab850';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (!ripe) {
    // Swelling green calyx bud peeking golden tips
    ctx.fillStyle = '#488737';
    ctx.beginPath();
    ctx.arc(0, -stalkH, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6c831';
    ctx.beginPath();
    ctx.arc(0, -stalkH - 3, 6.5, Math.PI, 0);
    ctx.fill();
  } else {
    // Radiant golden sunflower crown!
    ctx.save();
    ctx.translate(0, -stalkH);
    const petalCount = 14;
    for (let i = 0; i < petalCount; i += 1) {
      const a = (i * Math.PI * 2) / petalCount;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#ffca2c' : '#f2a91a';
      ctx.beginPath();
      ctx.ellipse(0, -17, 5.2, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Rich chocolate-amber seed disk
    const diskGrad = ctx.createRadialGradient(-2, -2, 2, 0, 0, 12);
    diskGrad.addColorStop(0, '#784824');
    diskGrad.addColorStop(0.7, '#4d2b14');
    diskGrad.addColorStop(1, '#361d0d');
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
    ctx.fill();
    // Seed spiral speckles
    ctx.fillStyle = '#c48f47';
    for (let i = 0; i < 8; i += 1) {
      const a = i * 2.399;
      const r = 3.2 + i * 0.85;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

export function drawCropInBed(ctx, bed, rect, time) {
  if (!bed.cropId) return;
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.56;
  const sway = Math.sin(time * 2.1 + bed.swayPhase);
  const bounceScale = 1 + Math.sin(bed.bounce * Math.PI) * 0.14;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(bounceScale, 2 - bounceScale);
  ctx.translate(-cx, -cy);

  if (bed.stage === STAGE_SEED) {
    drawSeedMound(ctx, cx, cy, '#e6b85c');
  } else if (bed.stage === STAGE_SPROUT) {
    drawSprout(ctx, cx, cy, sway);
  } else {
    switch (bed.cropId) {
      case 'radish':
        drawRadish(ctx, cx, cy, bed.stage, sway);
        break;
      case 'carrot':
        drawCarrot(ctx, cx, cy, bed.stage, sway);
        break;
      case 'tomato':
        drawTomato(ctx, cx, cy, bed.stage, sway);
        break;
      case 'pumpkin':
        drawPumpkin(ctx, cx, cy, bed.stage, sway);
        break;
      case 'sunflower':
        drawSunflower(ctx, cx, cy, bed.stage, sway);
        break;
      default:
        break;
    }
  }

  // Gentle golden sparkles on ripe crops so harvestable beds shine immediately!
  if (bed.stage === STAGE_RIPE) {
    const pulseA = 0.55 + 0.45 * Math.sin(time * 4.2 + bed.swayPhase);
    const pulseB = 0.45 + 0.55 * Math.cos(time * 3.7 + bed.swayPhase + 1.4);
    drawSparkle(ctx, cx - 26, cy - 32 - Math.sin(time * 2.5 + bed.index) * 3, 7.5, pulseA);
    drawSparkle(ctx, cx + 25, cy - 22 + Math.cos(time * 2.8 + bed.index) * 3, 6.2, pulseB);
    drawSparkle(ctx, cx + 4, cy - 48, 5.2, 0.4 + 0.5 * pulseA);
  }

  ctx.restore();
}

export function drawCropIcon(ctx, cropId, x, y, scale = 0.65) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  switch (cropId) {
    case 'radish':
      drawRadish(ctx, 0, 14, STAGE_RIPE, 0);
      break;
    case 'carrot':
      drawCarrot(ctx, 0, 15, STAGE_RIPE, 0);
      break;
    case 'tomato':
      drawTomato(ctx, 0, 26, STAGE_RIPE, 0);
      break;
    case 'pumpkin':
      drawPumpkin(ctx, 0, 14, STAGE_RIPE, 0);
      break;
    case 'sunflower':
      drawSunflower(ctx, 0, 32, STAGE_RIPE, 0);
      break;
    default:
      break;
  }
  ctx.restore();
}

export function drawWateringCan(ctx, x, y, tilt = -0.15, scale = 1, pouring = false, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Subtle shadow beneath the can
  ctx.fillStyle = 'rgba(40, 24, 12, 0.22)';
  ctx.beginPath();
  ctx.ellipse(2, 26, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back arched carrying handle (burnished brass)
  ctx.strokeStyle = PALETTE.copperDark;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(14, -2, 22, -Math.PI * 0.72, Math.PI * 0.42);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.copperLight;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(14, -2, 22, -Math.PI * 0.68, Math.PI * 0.32);
  ctx.stroke();

  // Long tapered spout pointing left-downward
  ctx.fillStyle = PALETTE.copperMid;
  ctx.strokeStyle = PALETTE.copperDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, 12);
  ctx.lineTo(-46, -12);
  ctx.lineTo(-42, -19);
  ctx.lineTo(-14, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Perforated brass rose sprinkler head
  ctx.save();
  ctx.translate(-47, -16);
  ctx.rotate(-0.62);
  ctx.fillStyle = '#e5a94b';
  ctx.strokeStyle = PALETTE.copperDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 7.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6b3e19';
  for (let r = -5; r <= 5; r += 5) {
    ctx.beginPath();
    ctx.arc(-2, r, 1.2, 0, Math.PI * 2);
    ctx.arc(2, r, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Main hammered copper can body
  const bodyGrad = ctx.createLinearGradient(-22, -16, 24, 18);
  bodyGrad.addColorStop(0, '#f4bc86');
  bodyGrad.addColorStop(0.42, '#d47c42');
  bodyGrad.addColorStop(1, '#8c441e');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#632e13';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(18, -14);
  ctx.lineTo(22, 18);
  ctx.quadraticCurveTo(0, 24, -22, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Decorative verdigris & brass belly band
  ctx.fillStyle = '#5f9ea0';
  ctx.fillRect(-19, 0, 38, 6);
  ctx.fillStyle = '#f7d58b';
  ctx.fillRect(-19, -1, 38, 1.8);
  ctx.fillRect(-19, 6, 38, 1.8);

  // Top rim & water aperture
  ctx.fillStyle = '#703517';
  ctx.beginPath();
  ctx.ellipse(0, -14, 18, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#64bfe3';
  ctx.beginPath();
  ctx.ellipse(-3, -14, 10, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Specular gleam down the copper side
  ctx.fillStyle = 'rgba(255, 246, 224, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-9, 2, 4, 13, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Streaming shimmer filaments right at the rose head while pouring
  if (pouring) {
    ctx.strokeStyle = 'rgba(175, 232, 255, 0.88)';
    ctx.lineWidth = 2.2;
    for (let i = -1; i <= 1; i += 1) {
      const wobble = Math.sin(time * 18 + i * 2) * 2.5;
      ctx.beginPath();
      ctx.moveTo(-52 + i * 2, -14 + i * 3);
      ctx.quadraticCurveTo(-70 + wobble, 2 + i * 4, -84 + i * 5, 28 + i * 4);
      ctx.stroke();
    }
  }

  ctx.restore();
}
