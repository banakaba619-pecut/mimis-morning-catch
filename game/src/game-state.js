// One market morning inside a 7-day season: clock, weather, quest board, ledger,
// log book, sambal heat, frenzy counter and the heaviest-fish derby.
import { makeRng } from './rng.js';
import { GEAR, VENDORS, STOCK_GOAL, PHASE_SECONDS, FRENZY_HEAT, FRENZY_SECONDS,
  SEASON_DAYS, DERBY_TARGET_KG } from './world-data.js';
import { SPECIES } from './species-data.js';

export function gearStats(state) {
  const g = {};
  for (const cat of GEAR) g[cat.id] = cat.tiers[state.gearTier[cat.id]];
  return g;
}

export function makeOrders(rng) {
  const pool = SPECIES.filter((s) => s.rarity <= 2 && s.kg[1] >= 0.8);
  const orders = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    let sp = rng.pick(pool);
    while (used.has(sp.id)) sp = rng.pick(pool);
    used.add(sp.id);
    const need = rng.int(2, 3);
    orders.push({ vendor: VENDORS[(rng.int(0, VENDORS.length - 1) + i) % VENDORS.length], speciesId: sp.id,
      name: sp.name, need, have: 0, bonus: need * rng.int(35, 60), done: false, deadline: rng.int(1, 3) });
  }
  return orders;
}

export function createGame(seedText, difficultyIndex) {
  const rng = makeRng(seedText);
  const state = {
    seedText, rng, difficultyIndex, day: 1, season: 1,
    // season ledger: banked = finished days only; today's dayWorth rides on top live
    seasonBanked: 0, seasonOrdersDone: 0, seasonStars: 0, seasonCatches: 0,
    frenzyCount: 0, dayFrenzyCount: 0,
    heaviest: null, derbyWon: false, // derby: heaviest landed fish this season vs 7.80kg
    spot: 1, time: 1, weather: 'sunny', phaseLeft: PHASE_SECONDS,
    phase: 'title', panel: null, paused: false, muted: false,
    gold: 60, score: 0, catches: 0, dayCatches: 0, dayWorth: 0, stock: 0,
    combo: 0, bestCombo: 0, heat: 0, frenzyLeft: 0,
    gearTier: { rod: 0, line: 0, bait: 0, lure: 0 },
    log: {}, orders: makeOrders(rng), message: '', messageUntil: 0,
    cast: null, fight: null, landed: null, daySummary: null, t: 0,
  };
  return state;
}

// Tomorrow's opening weather is a deterministic forecast: hashed from seed +
// season + day, shown on the TOMORROW strip today, and actually used as that
// day's opening weather when it starts (mid-day changes still roll on the rng).
export function forecastWeather(seedText, season, day) {
  const s = `${seedText}:${season}:${day}`;
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return ['sunny', 'sunny', 'drizzle', 'windy'][h % 4];
}

export function startDay(state) {
  state.time = 0;
  state.weather = forecastWeather(state.seedText, state.season, state.day);
  state.phaseLeft = PHASE_SECONDS;
  state.dayCatches = 0; state.dayWorth = 0; state.stock = 0;
  state.heat = 0; state.frenzyLeft = 0; state.combo = 0; state.dayFrenzyCount = 0;
  state.orders = makeOrders(state.rng);
  state.cast = null; state.fight = null; state.landed = null;
}

export function advanceClock(state, dt) {
  if (state.phase === 'title' || state.panel || state.paused) return 'same';
  state.phaseLeft -= dt;
  if (state.frenzyLeft > 0) state.frenzyLeft = Math.max(0, state.frenzyLeft - dt);
  if (state.phaseLeft > 0) return 'same';
  if (state.time >= 3) return 'day-end';
  state.time += 1;
  state.phaseLeft = PHASE_SECONDS;
  if (state.rng.chance(0.45)) state.weather = state.rng.pick(['sunny', 'drizzle', 'windy']);
  return 'phase';
}

export function addHeat(state, amount) {
  if (state.frenzyLeft > 0) return false;
  state.heat = Math.min(FRENZY_HEAT, state.heat + amount);
  if (state.heat >= FRENZY_HEAT) {
    state.frenzyLeft = FRENZY_SECONDS;
    state.heat = 0;
    state.frenzyCount += 1;    // permanent season counter behind the FRENZY chip
    state.dayFrenzyCount += 1;
    return true;
  }
  return false;
}

// Live season worth: finished days banked + today's day-worth so far.
export function seasonTotal(state) {
  return state.seasonBanked + state.dayWorth;
}

// Bank today into the season and move on. After day 7 the season rolls over:
// season number up, day back to 1, season ledger + derby + frenzy counter reset.
// Returns 'day' or 'season' so the caller can announce it. Call before startDay().
export function advanceDay(state) {
  const verdict = dayVerdict(state);
  state.seasonBanked += state.dayWorth;
  state.seasonOrdersDone += verdict.ordersDone;
  state.seasonStars += verdict.stars;
  state.seasonCatches += state.dayCatches;
  if (state.day >= SEASON_DAYS) {
    state.season += 1;
    state.day = 1;
    state.seasonBanked = 0; state.seasonOrdersDone = 0;
    state.seasonStars = 0; state.seasonCatches = 0;
    state.frenzyCount = 0; state.heaviest = null; state.derbyWon = false;
    return 'season';
  }
  state.day += 1;
  return 'day';
}

// Records a landed fish everywhere it counts: log, ledger, stock, orders, score, heat.
export function recordCatch(state, sp, kg, value, perfect) {
  state.catches += 1; state.dayCatches += 1; state.stock += 1;
  state.gold += value; state.dayWorth += value;
  const comboMul = 1 + state.combo * 0.25;
  const gained = Math.round(value * comboMul * (perfect ? 1.5 : 1));
  state.score += gained;
  const entry = state.log[sp.id] || { count: 0, bestKg: 0 };
  const isRecord = kg > entry.bestKg;
  entry.count += 1; entry.bestKg = Math.max(entry.bestKg, kg);
  state.log[sp.id] = entry;
  const finished = [];
  for (const order of state.orders) {
    if (!order.done && order.speciesId === sp.id) {
      order.have += 1;
      if (order.have >= order.need) {
        order.done = true;
        state.gold += order.bonus; state.dayWorth += order.bonus; state.score += order.bonus * 2;
        finished.push(order);
      }
    }
  }
  // derby: track the heaviest fish actually landed this season
  const isHeaviest = !state.heaviest || kg > state.heaviest.kg;
  if (isHeaviest) state.heaviest = { kg, name: sp.name };
  const derbyJustWon = !state.derbyWon && kg > DERBY_TARGET_KG;
  if (derbyJustWon) state.derbyWon = true;
  const frenzyStarted = addHeat(state, 1 + (gearStats(state).bait.heatBonus || 0));
  return { gained, isRecord, finished, frenzyStarted, isHeaviest, derbyJustWon,
    stockGoalHit: state.stock === STOCK_GOAL };
}

export function dayVerdict(state) {
  const ordersDone = state.orders.filter((o) => o.done).length;
  const stars = (state.stock >= STOCK_GOAL ? 1 : 0) + (state.dayWorth >= 900 ? 1 : 0) + (ordersDone >= 2 ? 1 : 0);
  return { stars, ordersDone };
}
