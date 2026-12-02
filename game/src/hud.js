// Storybook parchment-and-oak HUD: Season Calendar with sun-dial & pips, Order Card, Seed/Harvest Dock, and Ledger.

import { drawCropIcon, drawWateringCan } from './botanicals.js';
import { HUD_RECTS, PALETTE, SEASON, WORLD, seedBuyRect, seedSlotRect } from './config.js';
import { CROPS, CROP_BY_ID, STAGE_NAMES, STAGE_RIPE, canFulfillOrder, seasonRankTitle } from './crops.js';
import { TOOL_WATER } from './garden.js';
import { roundRectPath } from './scenery.js';

function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

function drawParchmentPanel(ctx, r, radius = 14, borderColor = PALETTE.woodDark) {
  ctx.save();
  ctx.fillStyle = 'rgba(34, 20, 10, 0.28)';
  roundRectPath(ctx, r.x + 2, r.y + 4, r.w, r.h, radius);
  ctx.fill();

  const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  grad.addColorStop(0, '#fdf6e4');
  grad.addColorStop(1, '#efe0be');
  ctx.fillStyle = grad;
  roundRectPath(ctx, r.x, r.y, r.w, r.h, radius);
  ctx.fill();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Inner parchment hairline
  ctx.strokeStyle = 'rgba(138, 98, 56, 0.35)';
  ctx.lineWidth = 1;
  roundRectPath(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, Math.max(4, radius - 3));
  ctx.stroke();
  ctx.restore();
}

function drawCoinBadge(ctx, x, y, r = 9) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createRadialGradient(-2, -3, 1, 0, 0, r);
  grad.addColorStop(0, '#fff3a1');
  grad.addColorStop(0.55, '#f2b82e');
  grad.addColorStop(1, '#b57310');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7c4c09';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#7c4c09';
  ctx.font = `bold ${Math.round(r * 1.15)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', 0, 0.5);
  ctx.restore();
}

function drawWickerBasket(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Arched wicker handle
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, -4, 18, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  // Basket body
  const grad = ctx.createLinearGradient(-22, -4, 22, 22);
  grad.addColorStop(0, '#dfb06b');
  grad.addColorStop(0.5, '#be8442');
  grad.addColorStop(1, '#8c5a27');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#5c3818';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(22, -4);
  ctx.lineTo(17, 20);
  ctx.quadraticCurveTo(0, 25, -17, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Woven cross-hatch lines
  ctx.strokeStyle = 'rgba(92, 56, 24, 0.45)';
  ctx.lineWidth = 1.4;
  for (let row = 3; row <= 15; row += 6) {
    ctx.beginPath();
    ctx.moveTo(-19, row);
    ctx.lineTo(19, row);
    ctx.stroke();
  }
  for (let col = -12; col <= 12; col += 8) {
    ctx.beginPath();
    ctx.moveTo(col, -4);
    ctx.lineTo(col * 0.85, 21);
    ctx.stroke();
  }

  // Rim
  ctx.fillStyle = '#cf9752';
  roundRectPath(ctx, -24, -8, 48, 7, 3.5);
  ctx.fill();
  ctx.strokeStyle = '#5c3818';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Peeking colorful produce tips inside the basket
  ctx.fillStyle = '#e8761c';
  ctx.beginPath();
  ctx.arc(-8, -10, 6.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#d63751';
  ctx.beginPath();
  ctx.arc(4, -10, 6, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#5da844';
  ctx.beginPath();
  ctx.arc(12, -9, 5, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawTitlePlaque(ctx, state, isMuted) {
  const r = HUD_RECTS.titlePlaque;
  drawParchmentPanel(ctx, r, 14, PALETTE.woodDark);

  ctx.fillStyle = PALETTE.woodDark;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('SUNLOOM', r.x + 14, r.y + 11);

  ctx.fillStyle = '#9c5a28';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('GARDEN', r.x + 14, r.y + 31);

  // Coin pouch pill
  const pill = { x: r.x + 12, y: r.y + 50, w: r.w - 24, h: 28 };
  ctx.fillStyle = '#4a2e1b';
  roundRectPath(ctx, pill.x, pill.y, pill.w, pill.h, 14);
  ctx.fill();

  drawCoinBadge(ctx, pill.x + 17, pill.y + 14, 9.5);
  ctx.fillStyle = '#ffe994';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${state.coins} coins`, pill.x + 33, pill.y + 14.5);

  // Compact sound toggle button
  const m = HUD_RECTS.muteBtn;
  ctx.fillStyle = isMuted ? '#d9c6a3' : '#f2deb1';
  roundRectPath(ctx, m.x, m.y, m.w, m.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#8b633c';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isMuted ? 'x' : '♪', m.x + m.w / 2, m.y + m.h / 2 + 0.5);
}

function drawCalendarBar(ctx, state) {
  const r = HUD_RECTS.calendar;
  drawParchmentPanel(ctx, r, 16, PALETTE.woodDark);

  // Sun-dial progress arc on the left side of the calendar banner
  const dialX = r.x + 62;
  const dialY = r.y + 62;
  const dialR = 38;
  const progress = Math.max(0, Math.min(1, (state.day - 1) / (state.totalDays - 1)));

  // Sky dome inside sun-dial
  ctx.save();
  ctx.beginPath();
  ctx.arc(dialX, dialY, dialR, Math.PI, 0);
  ctx.closePath();
  const domeGrad = ctx.createLinearGradient(dialX, dialY - dialR, dialX, dialY);
  if (state.isRainDay) {
    domeGrad.addColorStop(0, '#6a879e');
    domeGrad.addColorStop(1, '#b6cad6');
  } else {
    domeGrad.addColorStop(0, '#78abc2');
    domeGrad.addColorStop(1, '#fde3a8');
  }
  ctx.fillStyle = domeGrad;
  ctx.fill();

  // Brass track & golden elapsed progress arc
  ctx.strokeStyle = '#b99d6e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(dialX, dialY, dialR, Math.PI, 0);
  ctx.stroke();

  const sunAngle = Math.PI + progress * Math.PI;
  ctx.strokeStyle = state.isRainDay ? '#4ca5d1' : '#e59c24';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(dialX, dialY, dialR, Math.PI, sunAngle);
  ctx.stroke();

  // Dial baseline & radiating brass ticks
  ctx.strokeStyle = '#6d4928';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dialX - dialR - 4, dialY);
  ctx.lineTo(dialX + dialR + 4, dialY);
  ctx.stroke();

  for (let t = 0; t <= 4; t += 1) {
    const a = Math.PI + (t / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(dialX + Math.cos(a) * (dialR - 7), dialY + Math.sin(a) * (dialR - 7));
    ctx.lineTo(dialX + Math.cos(a) * (dialR - 2), dialY + Math.sin(a) * (dialR - 2));
    ctx.stroke();
  }

  // Sun medallion riding along the progress arc
  const sx = dialX + Math.cos(sunAngle) * dialR;
  const sy = dialY + Math.sin(sunAngle) * dialR;
  ctx.fillStyle = state.isRainDay ? '#8ed4f5' : '#ffda5c';
  ctx.beginPath();
  ctx.arc(sx, sy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.isRainDay ? '#2d6c8f' : '#a8650f';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = 'bold 9.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('SUNDIAL', dialX, dialY + 5);
  ctx.restore();

  // Main Season Calendar headline: "SPRING — DAY n of 28"
  const textX = r.x + 118;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`${SEASON.name} — DAY ${state.day} of ${state.totalDays}`, textX, r.y + 14);

  // Weather badge pill on right of header
  const badgeW = state.isRainDay ? 196 : 126;
  const badgeX = r.x + r.w - badgeW - 14;
  const badgeY = r.y + 14;
  ctx.fillStyle = state.isRainDay ? '#2e759c' : '#e89d2c';
  roundRectPath(ctx, badgeX, badgeY, badgeW, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.isRainDay ? 'RAIN — everything watered' : 'GOLDEN SUN',
    badgeX + badgeW / 2,
    badgeY + 13.5,
  );

  // 28 small day pips across the calendar bar
  const pipStartX = textX + 4;
  const pipY = r.y + 62;
  const pipStep = 18.2;
  for (let d = 1; d <= state.totalDays; d += 1) {
    const px = pipStartX + (d - 1) * pipStep;
    const isRain = SEASON.rainDays.includes(d);
    const isPast = d < state.day;
    const isCurrent = d === state.day;

    if (isCurrent) {
      ctx.fillStyle = 'rgba(232, 148, 32, 0.28)';
      ctx.beginPath();
      ctx.arc(px, pipY, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isCurrent
      ? '#d65638'
      : isPast
        ? isRain
          ? '#4da9d4'
          : '#dca130'
        : isRain
          ? '#b8ddf0'
          : '#dfd1b2';
    ctx.beginPath();
    ctx.arc(px, pipY, isCurrent ? 5.6 : 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isCurrent ? '#6e2313' : 'rgba(90, 57, 36, 0.45)';
    ctx.lineWidth = isCurrent ? 1.8 : 1;
    ctx.stroke();

    // Label week markers (1, 7, 14, 21, 28)
    if (d === 1 || d % 7 === 0) {
      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = 'bold 9.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(d), px, pipY + 9);
    }
  }
}

function drawCalendarActions(ctx, state) {
  // Next Day button
  const next = HUD_RECTS.nextDayBtn;
  const isLast = state.day >= state.totalDays;
  const grad = ctx.createLinearGradient(next.x, next.y, next.x, next.y + next.h);
  grad.addColorStop(0, isLast ? '#78b85a' : '#f2b144');
  grad.addColorStop(1, isLast ? '#4a8535' : '#c97420');
  ctx.save();
  ctx.fillStyle = 'rgba(34, 20, 10, 0.28)';
  roundRectPath(ctx, next.x + 2, next.y + 4, next.w, next.h, 12);
  ctx.fill();
  ctx.fillStyle = grad;
  roundRectPath(ctx, next.x, next.y, next.w, next.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#5e3210';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isLast ? 'Finish Spring' : 'Next Day ☀', next.x + next.w / 2, next.y + 18);
  ctx.fillStyle = 'rgba(255, 245, 224, 0.86)';
  ctx.font = '10.5px Georgia, serif';
  ctx.fillText('[Space / E]', next.x + next.w / 2, next.y + 35);
  ctx.restore();

  // Ledger button
  const led = HUD_RECTS.ledgerBtn;
  drawParchmentPanel(ctx, led, 10, PALETTE.woodDark);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Ledger [L]', led.x + led.w / 2, led.y + led.h / 2 + 0.5);
}

function drawOrderCard(ctx, state) {
  const r = HUD_RECTS.orderCard;
  const order = state.activeOrder;
  const ready = canFulfillOrder(order, state.basket);

  drawParchmentPanel(ctx, r, 14, ready ? '#3d7d36' : PALETTE.woodDark);

  // Small terracotta header ribbon
  ctx.fillStyle = ready ? '#4b8f44' : '#9c4c2f';
  roundRectPath(ctx, r.x + 10, r.y + 9, r.w - 20, 24, 7);
  ctx.fill();
  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('VILLAGE ORDER', r.x + 19, r.y + 21.5);

  ctx.fillStyle = '#ffe585';
  ctx.textAlign = 'right';
  ctx.fillText(`+${order.bonus}c`, r.x + r.w - 18, r.y + 21.5);

  // Order title
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(order.title, r.x + 16, r.y + 39);

  // Requested crops with crisp icons and basket progress
  order.items.forEach((item, idx) => {
    const crop = CROP_BY_ID[item.cropId];
    const have = state.basket[item.cropId] ?? 0;
    const done = have >= item.count;
    const rowY = r.y + 62 + idx * 28;

    drawCropIcon(ctx, item.cropId, r.x + 28, rowY + 11, 0.38);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 12.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(crop.name, r.x + 48, rowY + 11);

    ctx.fillStyle = done ? '#2f7a2d' : '#8c4c28';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.min(have, item.count)}/${item.count}${done ? ' ✓' : ''}`, r.x + r.w - 18, rowY + 11);
  });

  // Deliver button
  const btn = HUD_RECTS.orderDeliverBtn;
  ctx.fillStyle = ready ? '#4b9441' : '#d6c5a3';
  roundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  ctx.strokeStyle = ready ? '#2a5c24' : '#9c8662';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = ready ? '#fffef5' : '#6e5b44';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    ready ? `Deliver Order (+${order.bonus}c) [O]` : 'Harvest Crops to Deliver',
    btn.x + btn.w / 2,
    btn.y + btn.h / 2 + 0.5,
  );
}

function drawAlmanacCard(ctx, state) {
  const r = HUD_RECTS.almanacCard;
  drawParchmentPanel(ctx, r, 14, PALETTE.woodDark);

  const bedIdx = state.hoveredBed >= 0 ? state.hoveredBed : state.focusedBed;
  const bed = state.beds[bedIdx];

  ctx.fillStyle = '#7b4d2b';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`BED ALMANAC • PLOT #${bed ? bed.index + 1 : 1}`, r.x + 14, r.y + 12);

  ctx.strokeStyle = 'rgba(138, 98, 56, 0.3)';
  ctx.beginPath();
  ctx.moveTo(r.x + 14, r.y + 30);
  ctx.lineTo(r.x + r.w - 14, r.y + 30);
  ctx.stroke();

  if (bed && bed.cropId) {
    const crop = CROP_BY_ID[bed.cropId];
    drawCropIcon(ctx, crop.id, r.x + 40, r.y + 68, 0.56);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(crop.name, r.x + 70, r.y + 42);

    ctx.fillStyle = bed.stage === STAGE_RIPE ? '#3a8232' : PALETTE.inkMuted;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText(STAGE_NAMES[bed.stage], r.x + 70, r.y + 63);

    // Growth bar
    const barX = r.x + 16;
    const barY = r.y + 102;
    const barW = r.w - 32;
    ctx.fillStyle = '#decda9';
    roundRectPath(ctx, barX, barY, barW, 12, 6);
    ctx.fill();
    const frac = Math.min(1, bed.daysGrown / crop.growDays);
    ctx.fillStyle = bed.stage === STAGE_RIPE ? '#58a845' : '#e09d2c';
    if (frac > 0) {
      roundRectPath(ctx, barX, barY, Math.max(12, barW * frac), 12, 6);
      ctx.fill();
    }

    ctx.fillStyle = PALETTE.ink;
    ctx.font = '11.5px Georgia, serif';
    ctx.fillText(`Growth: ${bed.daysGrown}/${crop.growDays} days`, r.x + 16, r.y + 122);
    ctx.fillText(`Harvest Value: ${crop.sellValue}c${bed.richness >= 2 ? ' (+4c rich soil)' : ''}`, r.x + 16, r.y + 141);

    const soilStatus =
      bed.stage === STAGE_RIPE
        ? 'Ready! Click bed to harvest'
        : bed.watered
          ? 'Soil: Watered ✓ (grows overnight)'
          : 'Soil: Dry (water to grow)';
    ctx.fillStyle =
      bed.stage === STAGE_RIPE ? '#2f7a2d' : bed.watered ? '#246d91' : '#9c4c24';
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.fillText(soilStatus, r.x + 16, r.y + 163);
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Empty Tilled Bed', r.x + 16, r.y + 44);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Pick a seed packet below,', r.x + 16, r.y + 70);
    ctx.fillText('then click this bed to plant.', r.x + 16, r.y + 88);

    ctx.fillStyle = '#3b6f8a';
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.fillText(
      bed && bed.watered ? 'Soil: Damp & ready for seeds' : 'Tip: Water crops daily to grow!',
      r.x + 16,
      r.y + 122,
    );
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '11px Georgia, serif';
    ctx.fillText('Rain days auto-water all beds.', r.x + 16, r.y + 146);
    ctx.fillText('Consecutive watering enriches soil.', r.x + 16, r.y + 164);
  }
}

function drawBottomDock(ctx, state, totalBasket) {
  const dock = HUD_RECTS.dock;
  ctx.save();

  // Warm oiled-oak workbench shelf
  ctx.fillStyle = 'rgba(26, 15, 7, 0.42)';
  roundRectPath(ctx, dock.x + 2, dock.y + 5, dock.w, dock.h, 18);
  ctx.fill();

  const oakGrad = ctx.createLinearGradient(dock.x, dock.y, dock.x, dock.y + dock.h);
  oakGrad.addColorStop(0, '#8f5d38');
  oakGrad.addColorStop(0.5, '#6e4527');
  oakGrad.addColorStop(1, '#52321b');
  ctx.fillStyle = oakGrad;
  roundRectPath(ctx, dock.x, dock.y, dock.w, dock.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#3a2110';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Subtle top bevel gleam
  ctx.strokeStyle = 'rgba(235, 188, 128, 0.32)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(dock.x + 16, dock.y + 3);
  ctx.lineTo(dock.x + dock.w - 16, dock.y + 3);
  ctx.stroke();

  // 1) WATERING CAN TOOL SLOT
  const ws = HUD_RECTS.waterSlot;
  const waterActive = state.activeTool === TOOL_WATER;
  ctx.fillStyle = waterActive ? '#e3f5fd' : '#f7ecd3';
  roundRectPath(ctx, ws.x, ws.y, ws.w, ws.h, 12);
  ctx.fill();
  ctx.strokeStyle = waterActive ? '#3da7db' : '#4a2e1a';
  ctx.lineWidth = waterActive ? 3.5 : 2;
  ctx.stroke();

  // Key pip [1]
  ctx.fillStyle = waterActive ? '#287296' : '#6f4c30';
  roundRectPath(ctx, ws.x + 7, ws.y + 7, 20, 18, 5);
  ctx.fill();
  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('1', ws.x + 17, ws.y + 16.5);

  drawWateringCan(ctx, ws.x + ws.w * 0.56, ws.y + 54, waterActive ? -0.28 : -0.1, 0.85, false, state.time);

  ctx.fillStyle = waterActive ? '#1c5c7d' : PALETTE.ink;
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('WATER CAN', ws.x + ws.w / 2, ws.y + ws.h - 9);

  // 2) FIVE SEED PACKET SLOTS (SEED INVENTORY)
  CROPS.forEach((crop, idx) => {
    const slot = seedSlotRect(idx);
    const buy = seedBuyRect(idx);
    const selected = state.activeTool === `seed:${crop.id}`;
    const count = state.seeds[crop.id] ?? 0;
    const canAfford = state.coins >= crop.seedCost;

    ctx.fillStyle = selected ? '#fffaf0' : crop.packetTint;
    roundRectPath(ctx, slot.x, slot.y, slot.w, slot.h, 12);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f0a726' : '#4a2e1a';
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.stroke();

    // Colored seed packet top header stripe
    ctx.fillStyle = crop.accent;
    roundRectPath(ctx, slot.x + 3, slot.y + 3, slot.w - 6, 24, 9);
    ctx.fill();

    // Key badge [2]-[6]
    ctx.fillStyle = 'rgba(42, 22, 10, 0.38)';
    roundRectPath(ctx, slot.x + 7, slot.y + 6, 17, 17, 4);
    ctx.fill();
    ctx.fillStyle = '#fff9ec';
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 2), slot.x + 15.5, slot.y + 15);

    // Crop name + grow days
    ctx.fillStyle = '#fffaf0';
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, slot.x + 28, slot.y + 15);
    ctx.textAlign = 'right';
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.fillText(`${crop.growDays}d`, slot.x + slot.w - 9, slot.y + 15);

    // Crop illustration
    drawCropIcon(ctx, crop.id, slot.x + 38, slot.y + 58, 0.56);

    // Seed count pill ("×6")
    ctx.fillStyle = count > 0 ? '#462a16' : '#9c4c3a';
    roundRectPath(ctx, slot.x + 72, slot.y + 37, 58, 24, 10);
    ctx.fill();
    ctx.fillStyle = count > 0 ? '#ffe585' : '#ffd8cf';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`×${count}`, slot.x + 101, slot.y + 49.5);

    // Sell payout tag
    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Sells ${crop.sellValue}c`, slot.x + 101, slot.y + 73);

    // Clickable "+Buy Xc" sub-button
    ctx.fillStyle = canAfford ? '#e5a42e' : '#cbbca0';
    roundRectPath(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    ctx.strokeStyle = canAfford ? '#8c530d' : '#8f8068';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = canAfford ? '#3a1f0a' : '#6e604d';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`+Buy Seed (${crop.seedCost}c)`, buy.x + buy.w / 2, buy.y + buy.h / 2 + 0.5);
  });

  // 3) HARVEST BASKET INVENTORY PANEL
  const bp = HUD_RECTS.basketPanel;
  drawParchmentPanel(ctx, bp, 12, PALETTE.woodDark);

  ctx.fillStyle = '#7d4d2a';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('HARVEST BASKET', bp.x + 14, bp.y + 9);

  // Wicker basket + bold total count
  drawWickerBasket(ctx, bp.x + 42, bp.y + 62, 0.96);
  ctx.fillStyle = '#4a2e1a';
  roundRectPath(ctx, bp.x + 14, bp.y + 84, 58, 22, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe585';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${totalBasket}`, bp.x + 43, bp.y + 95.5);

  // Five compact crop inventory chips inside the harvest basket panel
  const chipStartX = bp.x + 86;
  const chipCols = 3;
  CROPS.forEach((crop, idx) => {
    const col = idx % chipCols;
    const row = Math.floor(idx / chipCols);
    const cx = chipStartX + col * 73;
    const cy = bp.y + 28 + row * 41;
    const qty = state.basket[crop.id] ?? 0;

    ctx.fillStyle = qty > 0 ? '#f6e7c4' : '#ede2ca';
    roundRectPath(ctx, cx, cy, 68, 34, 8);
    ctx.fill();
    ctx.strokeStyle = qty > 0 ? '#b68e52' : '#d2c3a4';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawCropIcon(ctx, crop.id, cx + 17, cy + 19, 0.34);

    ctx.fillStyle = qty > 0 ? PALETTE.ink : PALETTE.inkMuted;
    ctx.font = 'bold 13.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`×${qty}`, cx + 61, cy + 17.5);
  });

  // Mini season earned tally in the empty 6th chip slot
  const ex = chipStartX + 2 * 73;
  const ey = bp.y + 28 + 41;
  ctx.fillStyle = '#4a2e1a';
  roundRectPath(ctx, ex, ey, 68, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd966';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('SEASON', ex + 34, ey + 5);
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`${state.seasonCoinsEarned}c`, ex + 34, ey + 17);

  ctx.restore();
}

export function drawToast(ctx, state) {
  if (state.toast.timer <= 0 || !state.toast.text || state.showLedger) return;
  const alpha = Math.min(1, state.toast.timer * 2.2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'bold 13.5px Georgia, serif';
  const textW = ctx.measureText(state.toast.text).width;
  const w = Math.min(680, textW + 38);
  const h = 32;
  const x = (WORLD.width - w) * 0.5 - 60;
  const y = 116;

  const bg =
    state.toast.tone === 'rain'
      ? '#2a6d91'
      : state.toast.tone === 'good'
        ? '#3f7d38'
        : state.toast.tone === 'warn'
          ? '#9e472b'
          : '#4e311d';
  ctx.fillStyle = bg;
  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#f6dfab';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#fffaf0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

export function drawLedgerModal(ctx, state, totalHarvests) {
  if (!state.showLedger) return;

  ctx.save();
  // Soft golden-dusk backdrop keeping the lush garden visibly framed around the ledger
  ctx.fillStyle = 'rgba(34, 21, 11, 0.52)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  const m = HUD_RECTS.ledgerModal;
  drawParchmentPanel(ctx, m, 20, PALETTE.woodDark);

  // Decorative ledger header ribbon
  ctx.fillStyle = '#6c3f21';
  roundRectPath(ctx, m.x + 18, m.y + 16, m.w - 36, 56, 12);
  ctx.fill();

  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SPRING HARVEST LEDGER', m.x + 36, m.y + 38);

  ctx.fillStyle = '#f5e1b8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(
    `DAY ${state.day} of ${state.totalDays}  •  ${seasonRankTitle(state.seasonCoinsEarned, totalHarvests)}`,
    m.x + 36,
    m.y + 59,
  );

  // Close button
  const close = HUD_RECTS.ledgerCloseBtn;
  ctx.fillStyle = '#f5e5c0';
  roundRectPath(ctx, close.x, close.y, close.w, close.h, 9);
  ctx.fill();
  ctx.strokeStyle = '#5a361d';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Close [L]', close.x + close.w / 2, close.y + close.h / 2 + 0.5);

  // Table header
  const tableX = m.x + 28;
  const tableW = m.w - 56;
  let y = m.y + 84;
  ctx.fillStyle = '#e8d7b2';
  roundRectPath(ctx, tableX, y, tableW, 28, 8);
  ctx.fill();

  ctx.fillStyle = '#5a3922';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CROP', tableX + 54, y + 14);
  ctx.textAlign = 'center';
  ctx.fillText('GROW TIME', tableX + 258, y + 14);
  ctx.fillText('HARVESTED', tableX + 388, y + 14);
  ctx.fillText('UNIT PRICE', tableX + 516, y + 14);
  ctx.textAlign = 'right';
  ctx.fillText('COINS EARNED', tableX + tableW - 18, y + 14);

  y += 36;
  let cropCoinSum = 0;

  CROPS.forEach((crop, idx) => {
    const qty = state.seasonHarvests[crop.id] ?? 0;
    const subtotal = qty * crop.sellValue;
    cropCoinSum += subtotal;

    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 252, 242, 0.72)' : 'rgba(235, 220, 188, 0.45)';
    roundRectPath(ctx, tableX, y, tableW, 46, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(138, 98, 56, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    drawCropIcon(ctx, crop.id, tableX + 26, y + 27, 0.44);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(crop.name, tableX + 54, y + 23);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '13.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${crop.growDays} days`, tableX + 258, y + 23);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText(`${qty}`, tableX + 388, y + 23);

    ctx.fillStyle = PALETTE.inkMuted;
    ctx.font = '13.5px Georgia, serif';
    ctx.fillText(`${crop.sellValue}c`, tableX + 516, y + 23);

    ctx.fillStyle = '#9c5b10';
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${subtotal.toLocaleString('en-US')} coins`, tableX + tableW - 18, y + 23);

    y += 51;
  });

  // Season summary footer cards
  const sumY = y + 8;
  const fertileExtra = Math.max(0, state.seasonCoinsEarned - cropCoinSum - state.orderCoinsEarned);
  const cards = [
    { label: 'TOTAL HARVESTS', value: `${totalHarvests} crops`, accent: '#3d7d36' },
    { label: 'VILLAGE ORDERS', value: `${state.ordersCompleted} (+${state.orderCoinsEarned}c)`, accent: '#b8681c' },
    { label: 'RAIN DAYS / RICH SOIL', value: `${state.rainDaysVisited} rain • +${fertileExtra}c`, accent: '#2e759c' },
    { label: 'TOTAL COINS EARNED', value: `${state.seasonCoinsEarned.toLocaleString('en-US')} coins`, accent: '#7c4512' },
  ];
  const cardW = (tableW - 36) / 4;
  cards.forEach((card, i) => {
    const cx = tableX + i * (cardW + 12);
    ctx.fillStyle = '#f5e8ca';
    roundRectPath(ctx, cx, sumY, cardW, 66, 12);
    ctx.fill();
    ctx.strokeStyle = card.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = card.accent;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(card.label, cx + cardW / 2, sumY + 11);

    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(card.value, cx + cardW / 2, sumY + 43);
  });

  // Bottom action button ("Play New Spring" or "Return to Garden")
  const restart = HUD_RECTS.ledgerRestartBtn;
  const btnGrad = ctx.createLinearGradient(restart.x, restart.y, restart.x, restart.y + restart.h);
  btnGrad.addColorStop(0, '#6bb34d');
  btnGrad.addColorStop(1, '#3e7a2b');
  ctx.fillStyle = btnGrad;
  roundRectPath(ctx, restart.x, restart.y, restart.w, restart.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#254d19';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fffef4';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.seasonComplete ? 'Start New Spring [R]' : 'Start New Spring [R]',
    restart.x + restart.w / 2,
    restart.y + restart.h / 2 + 0.5,
  );

  ctx.restore();
}

export function drawHud(ctx, state, isMuted, totalBasket, totalHarvests) {
  drawTitlePlaque(ctx, state, isMuted);
  drawCalendarBar(ctx, state);
  drawCalendarActions(ctx, state);
  drawOrderCard(ctx, state);
  drawAlmanacCard(ctx, state);
  drawBottomDock(ctx, state, totalBasket);
  drawToast(ctx, state);
  drawLedgerModal(ctx, state, totalHarvests);
}

export function hitTestHud(px, py, state) {
  if (state.showLedger) {
    if (inRect(px, py, HUD_RECTS.ledgerCloseBtn)) return { kind: 'ledger_close' };
    if (inRect(px, py, HUD_RECTS.ledgerRestartBtn)) return { kind: 'restart' };
    if (!inRect(px, py, HUD_RECTS.ledgerModal)) return { kind: 'ledger_close' };
    return { kind: 'ledger_body' };
  }

  if (inRect(px, py, HUD_RECTS.muteBtn)) return { kind: 'mute' };
  if (inRect(px, py, HUD_RECTS.nextDayBtn)) return { kind: 'next_day' };
  if (inRect(px, py, HUD_RECTS.ledgerBtn)) return { kind: 'ledger_open' };
  if (inRect(px, py, HUD_RECTS.orderDeliverBtn)) return { kind: 'deliver_order' };
  if (inRect(px, py, HUD_RECTS.waterSlot)) return { kind: 'tool', tool: TOOL_WATER };
  if (inRect(px, py, HUD_RECTS.basketPanel)) return { kind: 'ledger_open' };

  for (let i = 0; i < CROPS.length; i += 1) {
    if (inRect(px, py, seedBuyRect(i))) {
      return { kind: 'buy_seed', cropId: CROPS[i].id };
    }
    if (inRect(px, py, seedSlotRect(i))) {
      return { kind: 'tool', tool: `seed:${CROPS[i].id}` };
    }
  }

  return null;
}
