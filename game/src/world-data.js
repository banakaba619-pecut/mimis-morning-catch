// Spots, times, weather, gear and difficulties: the planning layer of the morning.
export const SPOTS = [
  { id: 'pond', name: 'Market Pond', short: 'POND', water: ['#37c8c3', '#0f7d8c'], note: 'koi & cupang hide here' },
  { id: 'dock', name: 'Old Dock', short: 'DOCK', water: ['#2fb3d8', '#0d6e96'], note: 'bandeng run with the wind' },
  { id: 'river', name: 'River Bend', short: 'RIVER', water: ['#35c49a', '#0e7d6b'], note: 'toman & arwana water' },
  { id: 'mangrove', name: 'Mangrove Edge', short: 'MANGROVE', water: ['#2aa79b', '#0a5f63'], note: 'the Raja sleeps here' },
];
export const TIMES = [
  { id: 'dawn', name: 'Dawn', clock: '05:30', sky: ['#ffd9a0', '#fff3d6'], sun: [1080, 150] },
  { id: 'morning', name: 'Morning', clock: '07:30', sky: ['#7fd4f2', '#e8fbff'], sun: [1120, 96] },
  { id: 'noon', name: 'Noon', clock: '11:30', sky: ['#4fc3f7', '#dff7ff'], sun: [640, 66] },
  { id: 'afternoon', name: 'Afternoon', clock: '15:30', sky: ['#ffc98a', '#fff0d0'], sun: [170, 130] },
];
export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: 'SUN', note: 'bright-water fish rise' },
  { id: 'drizzle', name: 'Drizzle', icon: 'RAIN', note: 'lele & belut stir' },
  { id: 'windy', name: 'Windy', icon: 'WIND', note: 'bandeng chase the chop' },
];
export const DIFFICULTIES = [
  { id: 'santai', name: 'SANTAI', biteWindow: 0.85, tensionRate: 0.78, priceMul: 0.9, note: 'wide bite window, gentle line' },
  { id: 'normal', name: 'NORMAL', biteWindow: 0.6, tensionRate: 1.0, priceMul: 1.0, note: 'the market morning as it is' },
  { id: 'pro', name: 'PASAR PRO', biteWindow: 0.42, tensionRate: 1.22, priceMul: 1.25, note: 'tight window, +25% prices' },
];
// Gear: each category has 3 tiers; buying tier n+1 replaces tier n. Effects are real numbers.
export const GEAR = [
  { id: 'rod', name: 'Rod', tiers: [
    { name: 'Bamboo Rod', cost: 0, cast: 14, sweet: 16, note: 'cast 14m, sweet zone 16' },
    { name: 'Teak Rod', cost: 180, cast: 19, sweet: 22, note: 'cast 19m, sweet zone 22' },
    { name: 'Carbon Rod', cost: 450, cast: 25, sweet: 30, note: 'cast 25m, sweet zone 30' } ] },
  { id: 'line', name: 'Line', tiers: [
    { name: 'Cotton Line', cost: 0, maxTension: 92, note: 'snaps past 92 tension' },
    { name: 'Nylon Line', cost: 140, maxTension: 97, note: 'snaps past 97 tension' },
    { name: 'Braided Line', cost: 380, maxTension: 100, note: 'holds to 100 tension' } ] },
  { id: 'bait', name: 'Bait', tiers: [
    { name: 'Rice Bait', cost: 0, biteSpeed: 1.0, note: 'bites at normal speed' },
    { name: 'Worm Bait', cost: 120, biteSpeed: 1.45, note: 'bites 45% faster' },
    { name: 'Sambal Bait', cost: 340, biteSpeed: 2.0, heatBonus: 1, note: 'bites 2x, +1 Heat per catch' } ] },
  { id: 'lure', name: 'Lure', tiers: [
    { name: 'Plain Hook', cost: 0, rareMul: 1.0, note: 'rare chance x1' },
    { name: 'Brass Spoon', cost: 160, rareMul: 1.8, note: 'rare chance x1.8' },
    { name: 'Chili Lure', cost: 420, rareMul: 3.0, note: 'rare chance x3' } ] },
];
export const VENDORS = ['Bu Sari', 'Pak Haji', 'Mbak Rina', 'Om Dedi', 'Bu Tini', 'Pak Bambang'];
export const STOCK_GOAL = 12;      // fish on the stall before the market bell
export const DAY_WORTH_GOAL = 900; // gold of day-worth for a perfect morning
export const PHASE_SECONDS = 80;   // real seconds per time of day
export const FRENZY_HEAT = 10;
export const FRENZY_SECONDS = 20;
export const SEASON_DAYS = 7;        // a season is seven market mornings, then it rolls over
export const SEASON_WORTH_GOAL = 4500; // banked day-worth across the 7-day season
export const DERBY_TARGET_KG = 7.8;  // derby: land a fish heavier than 7.80kg this season
