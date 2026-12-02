// Core layout constants, season tuning, soil rules, and warm storybook color palette for Sunloom Garden.

export const WORLD = Object.freeze({
  width: 1280,
  height: 800,
});

export const SEASON = Object.freeze({
  name: 'SPRING',
  totalDays: 28,
  startingCoins: 36,
  rainDays: [4, 10, 17, 23],
  moistureCarryBonus: 1,
});

export const GRID = Object.freeze({
  cols: 5,
  rows: 4,
  x: 164,
  y: 204,
  bedW: 148,
  bedH: 92,
  gapX: 18,
  gapY: 16,
});

export const HUD_RECTS = Object.freeze({
  titlePlaque: { x: 18, y: 14, w: 214, h: 88 },
  muteBtn: { x: 192, y: 24, w: 28, h: 28 },
  calendar: { x: 244, y: 12, w: 638, h: 96 },
  nextDayBtn: { x: 894, y: 16, w: 124, h: 48 },
  ledgerBtn: { x: 894, y: 70, w: 124, h: 36 },
  orderCard: { x: 1030, y: 12, w: 232, h: 150 },
  orderDeliverBtn: { x: 1046, y: 122, w: 200, h: 30 },
  almanacCard: { x: 1030, y: 176, w: 232, h: 196 },
  dock: { x: 16, y: 646, w: 1248, h: 140 },
  waterSlot: { x: 30, y: 658, w: 128, h: 116 },
  seedStartX: 170,
  seedY: 658,
  seedW: 142,
  seedH: 116,
  seedGap: 10,
  basketPanel: { x: 934, y: 658, w: 316, h: 116 },
  ledgerModal: { x: 244, y: 112, w: 780, h: 528 },
  ledgerCloseBtn: { x: 902, y: 128, w: 104, h: 34 },
  ledgerRestartBtn: { x: 514, y: 586, w: 240, h: 40 },
});

export const PALETTE = Object.freeze({
  skyTop: '#7ca7bd',
  skyMid: '#e8b97c',
  skyHorizon: '#fbdca2',
  skyRainTop: '#5e7386',
  skyRainMid: '#8a9eab',
  skyRainHorizon: '#b9c6cc',
  sunGlow: '#fff4c8',
  sunCore: '#ffd468',
  hillFar: '#7d9b76',
  hillNear: '#5e8258',
  meadowLight: '#89a85d',
  meadowMid: '#6f914b',
  meadowDark: '#55733a',
  patioStone: '#cfc2a7',
  patioGrouting: '#91876b',
  woodDark: '#5a3924',
  woodMid: '#7d5235',
  woodLight: '#a6744c',
  woodHighlight: '#c9996b',
  soilDry: '#9a6a42',
  soilDryFurrow: '#805432',
  soilMoist: '#734a2d',
  soilWet: '#4c2e1c',
  soilWetFurrow: '#382012',
  parchment: '#fbf2dc',
  parchmentEdge: '#dfd0ad',
  parchmentDark: '#eadbb7',
  ink: '#3a2618',
  inkMuted: '#6f5540',
  gold: '#e8a829',
  goldBright: '#ffd75e',
  goldDeep: '#a66b12',
  aqua: '#4da9d4',
  aquaLight: '#a5e1fa',
  aquaDeep: '#287296',
  leafGood: '#4b8f44',
  leafBright: '#78be56',
  coral: '#d65a44',
  copperLight: '#efb078',
  copperMid: '#c8733c',
  copperDark: '#874520',
});

export function bedRect(col, row) {
  return {
    x: GRID.x + col * (GRID.bedW + GRID.gapX),
    y: GRID.y + row * (GRID.bedH + GRID.gapY),
    w: GRID.bedW,
    h: GRID.bedH,
  };
}

export function seedSlotRect(index) {
  return {
    x: HUD_RECTS.seedStartX + index * (HUD_RECTS.seedW + HUD_RECTS.seedGap),
    y: HUD_RECTS.seedY,
    w: HUD_RECTS.seedW,
    h: HUD_RECTS.seedH,
  };
}

export function seedBuyRect(index) {
  const slot = seedSlotRect(index);
  return {
    x: slot.x + 10,
    y: slot.y + slot.h - 28,
    w: slot.w - 20,
    h: 22,
  };
}
