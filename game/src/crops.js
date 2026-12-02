// Crop catalog, growth-stage progression rules, and village order definitions.

export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_LEAFY = 2;
export const STAGE_RIPE = 3;

export const STAGE_NAMES = Object.freeze([
  'Seed Mound',
  'Sprout',
  'Leafy & Budding',
  'Ripe to Harvest',
]);

export const CROPS = Object.freeze([
  {
    id: 'radish',
    name: 'Radish',
    shortName: 'Radish',
    growDays: 2,
    seedCost: 4,
    sellValue: 11,
    startingSeeds: 4,
    accent: '#d64558',
    packetTint: '#fce4e7',
    blurb: 'Crisp ruby root. Fast 2-day turnaround.',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    shortName: 'Carrot',
    growDays: 3,
    seedCost: 6,
    sellValue: 18,
    startingSeeds: 3,
    accent: '#e67e22',
    packetTint: '#fdecd8',
    blurb: 'Sweet honey root with feathery plumes.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    shortName: 'Tomato',
    growDays: 4,
    seedCost: 9,
    sellValue: 29,
    startingSeeds: 2,
    accent: '#c9382b',
    packetTint: '#fadfd9',
    blurb: 'Sun-ripened vine fruit on a cedar stake.',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    shortName: 'Pumpkin',
    growDays: 6,
    seedCost: 14,
    sellValue: 54,
    startingSeeds: 1,
    accent: '#d96e1c',
    packetTint: '#fbe4ce',
    blurb: 'Prize heirloom gourd. High season payout.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    shortName: 'Sunflwr',
    growDays: 5,
    seedCost: 11,
    sellValue: 40,
    startingSeeds: 2,
    accent: '#e5a91f',
    packetTint: '#fdf4cf',
    blurb: 'Radiant golden bloom that loves damp loam.',
  },
]);

export const CROP_BY_ID = Object.freeze(
  Object.fromEntries(CROPS.map((crop) => [crop.id, crop])),
);

export const ORDER_TEMPLATES = Object.freeze([
  {
    title: 'Tea House Basket',
    items: [
      { cropId: 'radish', count: 2 },
      { cropId: 'carrot', count: 2 },
    ],
    bonus: 22,
  },
  {
    title: 'Millhouse Stew',
    items: [
      { cropId: 'carrot', count: 2 },
      { cropId: 'tomato', count: 2 },
    ],
    bonus: 34,
  },
  {
    title: 'Sunloom Market Crate',
    items: [
      { cropId: 'tomato', count: 2 },
      { cropId: 'sunflower', count: 2 },
    ],
    bonus: 42,
  },
  {
    title: 'Baker’s Heirloom Pie',
    items: [
      { cropId: 'pumpkin', count: 2 },
      { cropId: 'radish', count: 2 },
    ],
    bonus: 48,
  },
  {
    title: 'Spring Festival Bouquet',
    items: [
      { cropId: 'sunflower', count: 3 },
      { cropId: 'pumpkin', count: 1 },
    ],
    bonus: 56,
  },
]);

export function stageFromGrowth(daysGrown, growDays) {
  if (daysGrown >= growDays) return STAGE_RIPE;
  const ratio = daysGrown / growDays;
  if (ratio >= 0.5) return STAGE_LEAFY;
  if (daysGrown > 0 || ratio >= 0.2) return STAGE_SPROUT;
  return STAGE_SEED;
}

export function createOrder(index) {
  const template = ORDER_TEMPLATES[index % ORDER_TEMPLATES.length];
  const tierScale = Math.floor(index / ORDER_TEMPLATES.length);
  return {
    index,
    title: template.title,
    items: template.items.map((item) => ({
      cropId: item.cropId,
      count: item.count + tierScale,
    })),
    bonus: template.bonus + tierScale * 14,
  };
}

export function canFulfillOrder(order, basket) {
  if (!order) return false;
  return order.items.every((item) => (basket[item.cropId] ?? 0) >= item.count);
}

export function seasonRankTitle(totalCoins, totalHarvests) {
  if (totalCoins >= 650 || totalHarvests >= 34) return 'Sunloom Master Gardener';
  if (totalCoins >= 420 || totalHarvests >= 22) return 'Golden Harvest Steward';
  if (totalCoins >= 220 || totalHarvests >= 12) return 'Cottage Plot Tender';
  return 'Spring Sprout Keeper';
}
