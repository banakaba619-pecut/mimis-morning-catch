// The bite table: spot x time x weather x gear x frenzy decides what is biting, and the
// forecast chips show the same numbers the picker uses, so planning is honest.
import { SPECIES, BOSS_ID } from './species-data.js';
import { WEATHERS } from './world-data.js';

const RARITY_BASE = [100, 46, 18, 6, 1.6];

export function biteWeight(sp, spot, time, weatherId, gear, frenzy) {
  let w = RARITY_BASE[sp.rarity];
  if (sp.spots.includes(spot)) w *= 2.6; else w *= 0.2;
  if (sp.times.includes(time)) w *= 2.0; else w *= 0.45;
  if (sp.weather === weatherId) w *= 1.9;
  if (sp.rarity >= 2) w *= gear.lure.rareMul;
  if (frenzy && sp.rarity >= 2) w *= 3;
  if (sp.id === BOSS_ID) w = frenzy && sp.spots.includes(spot) ? 2.6 : (sp.spots.includes(spot) && sp.times.includes(time) ? 0.5 : 0.01);
  return w;
}

export function biteTable(spot, time, weatherId, gear, frenzy) {
  const rows = SPECIES.map((sp) => ({ sp, w: biteWeight(sp, spot, time, weatherId, gear, frenzy) }));
  const total = rows.reduce((a, r) => a + r.w, 0);
  for (const r of rows) r.pct = (r.w / total) * 100;
  return rows.sort((a, b) => b.w - a.w);
}

// Forecast for one spot: bite rate (fish per minute feel) + the top 2 species with %.
export function spotForecast(spot, time, weatherId, gear, frenzy) {
  const rows = biteTable(spot, time, weatherId, gear, frenzy);
  const total = rows.reduce((a, r) => a + r.w, 0);
  const rate = Math.round(Math.min(96, 24 + 30 * Math.log10(Math.max(1, total / 900)) + (frenzy ? 18 : 0)));
  return { rate, top: rows.slice(0, 2), rarePct: rows.filter((r) => r.sp.rarity >= 2).reduce((a, r) => a + r.pct, 0) };
}

export function pickSpecies(rng, spot, time, weatherId, gear, frenzy) {
  const rows = biteTable(spot, time, weatherId, gear, frenzy);
  const total = rows.reduce((a, r) => a + r.w, 0);
  let roll = rng.next() * total;
  for (const r of rows) { roll -= r.w; if (roll <= 0) return r.sp; }
  return rows[0].sp;
}

export function rollWeight(rng, sp, castQuality) {
  const t = Math.pow(rng.next(), 1.6 - castQuality * 0.5); // perfect casts skew heavier
  return Math.round((sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t) * 100) / 100;
}

export function fishValue(sp, kg, difficulty) {
  // Ornamental fish sell per fish, not per kilo: a cupang is worth more than its weight.
  const effectiveKg = sp.kg[1] < 0.2 ? Math.max(kg, 0.35) : kg;
  return Math.max(3, Math.round(effectiveKg * sp.goldPerKg * 1.5 * difficulty.priceMul));
}

export const weatherName = (id) => WEATHERS.find((w) => w.id === id).name;
