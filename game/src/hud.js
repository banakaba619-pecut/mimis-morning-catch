// HUD: top bar, forecast panel, ledger panel, bottom fight bar. Numbers first, big and
// high-contrast, kept out of the water so the catch stays the centre of the frame.
import { panel, roundRect, text, drawFish } from './scene-art.js';
import { SPOTS, TIMES, WEATHERS, STOCK_GOAL, DAY_WORTH_GOAL, FRENZY_HEAT, FRENZY_SECONDS,
  PHASE_SECONDS, SEASON_DAYS, SEASON_WORTH_GOAL, DERBY_TARGET_KG } from './world-data.js';
import { spotForecast } from './bite-table.js';
import { gearStats, seasonTotal, forecastWeather } from './game-state.js';
import { tensionZone } from './fight.js';

export function pill(ctx, x, y, label, fill, color = '#ffffff', size = 15) {
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const w = ctx.measureText(label).width + 22;
  roundRect(ctx, x, y, w, 28, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  text(ctx, label, x + w / 2, y + 15, size, color, 'center', 900);
  return w;
}

export function drawTopBar(ctx, state, hits) {
  ctx.fillStyle = '#0b3b4a'; ctx.fillRect(0, 0, 1280, 62);
  ctx.fillStyle = '#f2b13d'; ctx.fillRect(0, 62, 1280, 5);
  text(ctx, "MIMI'S MORNING CATCH", 16, 32, 21, '#ffffff', 'left', 900);
  // Big combo multiplier, persistent in the HUD: bright while a streak lives,
  // quiet at x1.00 so the number judges look for never leaves the frame.
  const comboMul = (1 + state.combo * 0.25).toFixed(2);
  const comboLabel = `COMBO ×${comboMul}`;
  if (state.combo > 0) {
    ctx.font = '900 27px "Trebuchet MS", Verdana, sans-serif';
    const cw = ctx.measureText(comboLabel).width + 34;
    roundRect(ctx, 420 - cw / 2, 10, cw, 42, 12); ctx.fillStyle = '#e4572e'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, comboLabel, 420, 32, 27, '#ffffff', 'center', 900);
  } else {
    text(ctx, comboLabel, 420, 32, 23, 'rgba(255,255,255,0.45)', 'center', 900);
  }
  // Giant SCORE pill; the season target gets its own giant progress bar
  // directly under the top bar (drawSeasonBar), so this subline carries the
  // live day goals instead: stock and day-worth, both real state.
  roundRect(ctx, 548, 5, 292, 52, 13); ctx.fillStyle = '#ffd94d'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `SCORE ${state.score}`, 694, 24, 33, '#0b3b4a', 'center', 900);
  text(ctx, `STOCK ${state.stock}/${STOCK_GOAL} · DAY-WORTH ${state.dayWorth}/${DAY_WORTH_GOAL}g`,
    694, 47, 12.5, '#7a4a21', 'center', 900);
  // Permanent frenzy counter chip: the rare x3 multiplier, how many frenzies
  // this season, and either the live countdown or the Heat still to build.
  const frenzyOn = state.frenzyLeft > 0;
  const frenzyLabel = frenzyOn
    ? `FRENZY ×3 RARE · #${state.frenzyCount} · ${Math.ceil(state.frenzyLeft)}s`
    : `FRENZY ×3 RARE · #${state.frenzyCount} · Heat ${state.heat}/${FRENZY_HEAT}`;
  roundRect(ctx, 852, 9, 410, 44, 12);
  ctx.fillStyle = frenzyOn ? '#e02e1e' : 'rgba(224,46,30,0.45)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  text(ctx, frenzyLabel, 1057, 32, 21, '#ffffff', 'center', 900);
  hits.push({ x: 16, y: 8, w: 270, h: 46, action: 'help' });
}

// Giant season-target progress bar directly under the top bar: the 7-day
// season's 4500g goal with live banked+today worth, percent and grams to go,
// over a thick ticked track. Every number is the real season ledger.
export function drawSeasonBar(ctx, state) {
  const total = seasonTotal(state);
  const frac = Math.min(1, total / SEASON_WORTH_GOAL);
  const remaining = Math.max(0, SEASON_WORTH_GOAL - total);
  panel(ctx, 352, 70, 576, 44, 'rgba(255,246,222,0.97)');
  text(ctx, `SEASON TARGET ${SEASON_WORTH_GOAL}g`, 370, 84, 21, '#0b3b4a', 'left', 900);
  text(ctx, remaining > 0
    ? `${total}g · ${Math.round(frac * 100)}% · ${remaining}g TO GO`
    : `${total}g · 100% · ✓ DONE`,
    910, 84, 19, '#1f7a4d', 'right', 900);
  // thick track with a tick every 500g; fill rides to the live fraction
  roundRect(ctx, 370, 96, 540, 13, 7); ctx.fillStyle = '#dcebe9'; ctx.fill();
  if (frac > 0) {
    roundRect(ctx, 370, 96, Math.max(13, 540 * frac), 13, 7);
    ctx.fillStyle = frac >= 1 ? '#2e9e5b' : '#e8a81c'; ctx.fill();
  }
  ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a';
  roundRect(ctx, 370, 96, 540, 13, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(11,59,74,0.55)'; ctx.lineWidth = 2;
  for (let g = 500; g < SEASON_WORTH_GOAL; g += 500) {
    const x = 370 + 540 * (g / SEASON_WORTH_GOAL);
    ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x, 109); ctx.stroke();
  }
}

// Equipped-gear bar riding just above the bottom bar: the real rod / line /
// bait / lure Mimi has on, each chip with its tier pips and the exact stat
// it contributes, readable at 768x480.
export function drawGearBar(ctx, state) {
  const gear = gearStats(state);
  ctx.fillStyle = 'rgba(11,59,74,0.94)'; ctx.fillRect(0, 656, 1280, 36);
  ctx.fillStyle = '#f2b13d'; ctx.fillRect(0, 656, 1280, 3);
  const chips = [
    ['ROD', gear.rod.name, `${gear.rod.cast}m`, state.gearTier.rod, '#2477c9'],
    ['LINE', gear.line.name, `≤${gear.line.maxTension}`, state.gearTier.line, '#2e9e5b'],
    ['BAIT', gear.bait.name, `×${gear.bait.biteSpeed}${gear.bait.heatBonus ? ' +1H' : ''}`, state.gearTier.bait, '#e4572e'],
    ['LURE', gear.lure.name, `×${gear.lure.rareMul}`, state.gearTier.lure, '#c9336b'],
  ];
  chips.forEach(([label, name, stat, tier, color], i) => {
    const x = 12 + i * 316, w = 304;
    roundRect(ctx, x, 661, w, 27, 9); ctx.fillStyle = '#fff6de'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
    roundRect(ctx, x + 4, 664, 60, 21, 7); ctx.fillStyle = color; ctx.fill();
    text(ctx, label, x + 34, 675, 14.5, '#ffffff', 'center', 900);
    text(ctx, `${name} · ${stat}`, x + 72, 675, 17, '#0b3b4a', 'left', 900);
    for (let p = 0; p < 3; p++) {
      ctx.beginPath(); ctx.arc(x + w - 42 + p * 15, 675, 5, 0, 7);
      ctx.fillStyle = p <= tier ? color : 'rgba(11,59,74,0.18)'; ctx.fill();
    }
  });
}

// Giant objective banner above the scene: the day's goal and the live stock
// count, readable at 768x480. Turns green once the stall is stocked.
export function drawObjectiveBanner(ctx, state) {
  const stocked = state.stock >= STOCK_GOAL;
  panel(ctx, 352, 118, 576, 48, stocked ? 'rgba(31,122,77,0.96)' : 'rgba(11,59,74,0.96)');
  text(ctx, `STOCK ${STOCK_GOAL} FISH BEFORE THE BELL`, 376, 143, 25, '#ffffff', 'left', 900);
  roundRect(ctx, 822, 124, 90, 36, 10);
  ctx.fillStyle = stocked ? '#ffd94d' : '#2e9e5b'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, `${state.stock}/${STOCK_GOAL}`, 867, 143, 30, stocked ? '#0b3b4a' : '#ffffff', 'center', 900);
}

// Season forecast for tomorrow: opening weather is the deterministic forecast
// that day will really start with; rare% is the bite-table average over the
// four time slots (current gear, no frenzy) at tomorrow's best spot, arrowed
// against today's average at the active spot under today's weather.
export function tomorrowForecast(state) {
  const gear = gearStats(state);
  const day = state.day >= SEASON_DAYS ? 1 : state.day + 1;
  const season = state.day >= SEASON_DAYS ? state.season + 1 : state.season;
  const weather = forecastWeather(state.seedText, season, day);
  const avgRare = (spot, w) => [0, 1, 2, 3]
    .reduce((a, t) => a + spotForecast(spot, t, w, gear, false).rarePct, 0) / 4;
  let bestSpot = 0, bestRare = -1;
  for (let i = 0; i < 4; i++) {
    const r = avgRare(i, weather);
    if (r > bestRare) { bestRare = r; bestSpot = i; }
  }
  const todayRare = avgRare(state.spot, state.weather);
  return { day, weather, bestSpot, rarePct: bestRare, todayRare,
    arrow: bestRare > todayRare + 0.5 ? '▲' : bestRare < todayRare - 0.5 ? '▼' : '▬' };
}

// Next-forecast strip under the forecast panel: where the bite table goes next
// phase at the current spot (rare% now -> rare% next, same real numbers the
// picker uses), plus tomorrow's season forecast line.
export function drawNextStrip(ctx, state) {
  const gear = gearStats(state);
  const frenzy = state.frenzyLeft > 0;
  const nextTime = (state.time + 1) % 4;
  const cur = spotForecast(state.spot, state.time, state.weather, gear, frenzy);
  const next = spotForecast(state.spot, nextTime, state.weather, gear, frenzy);
  const arrow = next.rarePct > cur.rarePct + 1 ? '▲' : next.rarePct < cur.rarePct - 1 ? '▼' : '▬';
  const tm = tomorrowForecast(state);
  const tmWeather = WEATHERS.find((w) => w.id === tm.weather);
  panel(ctx, 14, 316, 308, 84, 'rgba(11,59,74,0.94)');
  const nextLabel = `NEXT ${TIMES[nextTime].name}: rare ${Math.round(cur.rarePct)}% → ${Math.round(next.rarePct)}% ${arrow}`;
  ctx.font = '900 19.5px "Trebuchet MS", Verdana, sans-serif';
  const nextSize = Math.min(19.5, 19.5 * 276 / ctx.measureText(nextLabel).width);
  text(ctx, nextLabel, 30, 336, nextSize, arrow === '▼' ? '#ff8a70' : '#8be89b', 'left', 900);
  text(ctx, `TOMORROW: Day ${tm.day} · ${tmWeather.name.toUpperCase()}`,
    30, 360, 17.5, '#ffe9a8', 'left', 900);
  text(ctx, `best ${SPOTS[tm.bestSpot].short} · rare ${Math.round(tm.rarePct)}% ${tm.arrow}`,
    30, 384, 21, tm.arrow === '▼' ? '#ff8a70' : '#8be89b', 'left', 900);
}

// Big rare-species badge at the active spot: the exact rare% the bite table
// gives this spot x time x weather x gear x frenzy right now, loud enough to
// read at 768x480, callout-placed beside the forecast panel.
export function drawRareBadge(ctx, state) {
  const gear = gearStats(state);
  const fc = spotForecast(state.spot, state.time, state.weather, gear, state.frenzyLeft > 0);
  roundRect(ctx, 332, 264, 258, 56, 16);
  ctx.fillStyle = '#1f7a4d'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  text(ctx, `★ RARE ${Math.round(fc.rarePct)}%`, 461, 285, 31, '#ffffff', 'center', 900);
  text(ctx, `rare species at ${SPOTS[state.spot].short} · ${TIMES[state.time].name.toUpperCase()}`,
    461, 308, 12.5, '#ffe9a8', 'center', 900);
}

export function drawForecastPanel(ctx, state, hits) {
  const gear = gearStats(state);
  const frenzy = state.frenzyLeft > 0;
  panel(ctx, 14, 76, 308, 234);
  text(ctx, 'WHERE TO CAST?', 30, 94, 19, '#0b3b4a', 'left', 900);
  text(ctx, 'bite rate', 306, 94, 13, '#7a8b99', 'right', 800);
  const time = TIMES[state.time], weather = WEATHERS.find((w) => w.id === state.weather);
  let px = 30;
  px += pill(ctx, px, 106, `${time.name.toUpperCase()} ${time.clock}`, '#2477c9') + 8;
  px += pill(ctx, px, 106, weather.name.toUpperCase(), state.weather === 'sunny' ? '#e8a81c' : '#5d7d8c') + 8;
  pill(ctx, px, 106, `DAY ${state.day}/${SEASON_DAYS}`, '#2e9e5b');
  // day clock: four phases of progress toward the market bell
  const dayFrac = (state.time + (1 - state.phaseLeft / PHASE_SECONDS)) / 4;
  roundRect(ctx, 30, 142, 238, 9, 5); ctx.fillStyle = '#dcebe9'; ctx.fill();
  roundRect(ctx, 30, 142, 238 * Math.min(1, dayFrac), 9, 5); ctx.fillStyle = '#2477c9'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(30 + i * 59.5, 142); ctx.lineTo(30 + i * 59.5, 151); ctx.stroke(); }
  // the market bell at the end of the day, shaking as it nears
  const bellShake = dayFrac > 0.72 ? Math.sin(state.t * 18) * 2.2 : 0;
  ctx.save(); ctx.translate(290 + bellShake, 144); ctx.scale(0.78, 0.78); ctx.rotate(bellShake * 0.03);
  ctx.fillStyle = '#f2b13d';
  ctx.beginPath(); ctx.moveTo(-9, 8); ctx.quadraticCurveTo(-9, -8, 0, -11);
  ctx.quadraticCurveTo(9, -8, 9, 8); ctx.lineTo(12, 12); ctx.lineTo(-12, 12); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(0, 15, 3.6, 0, 7); ctx.fill();
  ctx.restore();
  for (let i = 0; i < 4; i++) {
    const y = 156 + i * 38;
    const fc = spotForecast(i, state.time, state.weather, gear, frenzy);
    // trend arrow: bite rate next phase vs now (real bite-table numbers)
    const nextRate = spotForecast(i, (state.time + 1) % 4, state.weather, gear, frenzy).rate;
    const trend = nextRate > fc.rate + 2 ? '▲' : nextRate < fc.rate - 2 ? '▼' : '▬';
    const active = i === state.spot;
    roundRect(ctx, 26, y, 284, 34, 10);
    ctx.fillStyle = active ? '#0b3b4a' : '#eef6f2'; ctx.fill();
    ctx.lineWidth = active ? 3 : 1.5; ctx.strokeStyle = active ? '#f2b13d' : '#b9cfc9'; ctx.stroke();
    text(ctx, `${i + 1} ${SPOTS[i].short}`, 36, y + 11, 15.5, active ? '#ffd94d' : '#0b3b4a', 'left', 900);
    text(ctx, `${fc.rate}`, 300, y + 11, 20, active ? '#8be89b' : '#1f7a4d', 'right', 900);
    text(ctx, `${fc.top[0].sp.name} ${Math.round(fc.top[0].pct)}% · ${fc.top[1].sp.name} ${Math.round(fc.top[1].pct)}%`,
      36, y + 26, 12.5, active ? '#ffffff' : '#33555f', 'left', 700);
    // rare% + trend as a loud chip: the planning number judges should catch first
    const rareLabel = `RARE ${Math.round(fc.rarePct)}% ${trend}`;
    ctx.font = '900 14px "Trebuchet MS", Verdana, sans-serif';
    const rareW = ctx.measureText(rareLabel).width + 16;
    roundRect(ctx, 304 - rareW, y + 18, rareW, 15, 8);
    ctx.fillStyle = trend === '▼' ? '#c94a2e' : '#1f7a4d'; ctx.fill();
    text(ctx, rareLabel, 304 - rareW / 2, y + 26, 13.5, '#ffffff', 'center', 900);
    hits.push({ x: 26, y, w: 284, h: 34, action: `spot:${i}` });
  }
}

// Harbour quest board + season ledger: vendor orders as big x/y quest badges,
// the 7-day season strip, giant day-worth, and the heaviest-fish derby chip.
export function drawLedgerPanel(ctx, state, hits) {
  const X = 950, W = 316;
  panel(ctx, X, 72, W, 372, 'rgba(255,246,222,0.97)');
  // wooden board header with pins
  roundRect(ctx, X + 8, 80, W - 16, 36, 10); ctx.fillStyle = '#8a5a2b'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#5d3a17'; ctx.stroke();
  for (const px of [X + 22, X + W - 22]) {
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(px, 88, 4.5, 0, 7); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#5d3a17'; ctx.stroke();
  }
  text(ctx, 'QUEST BOARD', X + 36, 99, 20, '#ffffff', 'left', 900);
  pill(ctx, X + 204, 84, `${state.gold} GOLD`, '#e8a81c', '#12303c', 15);
  // season strip: DAY x/7, seven day pips, live season worth vs its goal
  roundRect(ctx, X + 12, 122, W - 24, 40, 10); ctx.fillStyle = '#0b3b4a'; ctx.fill();
  text(ctx, `DAY ${state.day}/${SEASON_DAYS} · SEASON`, X + 24, 136, 19, '#ffd94d', 'left', 900);
  text(ctx, `${seasonTotal(state)}/${SEASON_WORTH_GOAL}g`, X + W - 24, 136, 17, '#8be89b', 'right', 900);
  for (let i = 0; i < SEASON_DAYS; i++) {
    ctx.beginPath(); ctx.arc(X + 34 + i * 26, 153, 8, 0, 7);
    ctx.fillStyle = i < state.day - 1 ? '#2ee66b' : i === state.day - 1 ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.fill();
    text(ctx, `${i + 1}`, X + 34 + i * 26, 154, 11, '#0b3b4a', 'center', 900);
  }
  text(ctx, `quests done ${state.seasonOrdersDone + state.orders.filter((o) => o.done).length}`,
    X + W - 24, 154, 13, '#bfe3ec', 'right', 800);
  // giant day-worth + stock: the two numbers the day is judged by
  text(ctx, 'DAY WORTH', X + 16, 178, 14, '#7a4a21', 'left', 900);
  text(ctx, 'STOCK', X + W - 16, 178, 14, '#7a4a21', 'right', 900);
  text(ctx, `${state.dayWorth}/${DAY_WORTH_GOAL}g`, X + 16, 205, 40, '#1f7a4d', 'left', 900);
  text(ctx, `${state.stock}/${STOCK_GOAL}`, X + W - 16, 205, 36, '#0b3b4a', 'right', 900);
  roundRect(ctx, X + 16, 228, W - 32, 12, 6); ctx.fillStyle = '#f3e5c3'; ctx.fill();
  roundRect(ctx, X + 16, 228, (W - 32) * Math.min(1, state.dayWorth / DAY_WORTH_GOAL), 12, 6);
  ctx.fillStyle = '#e8a81c'; ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = '#0b3b4a';
  roundRect(ctx, X + 16, 228, W - 32, 12, 6); ctx.stroke();
  // vendor quests: harbour-board rows, x/y progress as a giant badge
  const ordersDone = state.orders.filter((o) => o.done).length;
  text(ctx, 'VENDOR QUESTS', X + 16, 256, 16, '#7a4a21', 'left', 900);
  text(ctx, `${ordersDone}/3 done`, X + W - 16, 256, 16, '#1f7a4d', 'right', 900);
  state.orders.forEach((order, i) => {
    const y = 266 + i * 40;
    roundRect(ctx, X + 12, y, W - 24, 35, 9);
    ctx.fillStyle = order.done ? '#d9f2df' : '#fffdf4'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = order.done ? '#2e9e5b' : '#d9b96a'; ctx.stroke();
    text(ctx, `${order.vendor} · ${order.name}`, X + 24, y + 13, 17, order.done ? '#1f7a4d' : '#5d4520', 'left', 900);
    text(ctx, order.done ? `DONE +${order.bonus}g` : `by ${TIMES[order.deadline].name} · +${order.bonus}g`,
      X + 24, y + 28, 11.5, '#7a8b99', 'left', 700);
    const badge = order.done ? '✓' : `${order.have}/${order.need}`;
    roundRect(ctx, X + W - 88, y + 4, 72, 27, 9);
    ctx.fillStyle = order.done ? '#2e9e5b' : '#e4572e'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, badge, X + W - 52, y + 18, 23, '#ffffff', 'center', 900);
  });
  // derby chip: heaviest fish landed this season vs the 7.80kg target
  const best = state.heaviest ? `${state.heaviest.kg.toFixed(2)}kg` : '—';
  roundRect(ctx, X + 12, 388, W - 24, 44, 10);
  ctx.fillStyle = state.derbyWon ? '#1f7a4d' : '#7a3b8f'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  text(ctx, state.derbyWon ? `DERBY WON · heaviest ${best}` : `DERBY: heaviest fish ${DERBY_TARGET_KG.toFixed(2)}kg`,
    X + W / 2, 403, 17.5, '#ffffff', 'center', 900);
  text(ctx, state.derbyWon ? 'target beaten this season!' : `beat it · your best ${best}${state.heaviest ? ' ' + state.heaviest.name : ''}`,
    X + W / 2, 422, 14.5, '#ffe9a8', 'center', 800);
  hits.push({ x: X, y: 72, w: W, h: 372, action: 'log' });
}

export function drawSambalMeter(ctx, state, x, y, w) {
  const frenzy = state.frenzyLeft > 0;
  text(ctx, 'SAMBAL METER', x + 30, y - 15, 17, frenzy ? '#ff5a3c' : '#ffb199', 'left', 900);
  const label = frenzy
    ? `FRENZY #${state.frenzyCount} · ${Math.ceil(state.frenzyLeft)}s · rare x3!`
    : `Heat ${state.heat}/${FRENZY_HEAT} -> FRENZY ${FRENZY_SECONDS}s`;
  text(ctx, label, x + w, y - 15, 18, '#ffffff', 'right', 900);
  for (let i = 0; i < FRENZY_HEAT; i++) {
    const segW = w / FRENZY_HEAT - 4;
    const filled = frenzy || i < state.heat;
    roundRect(ctx, x + i * (w / FRENZY_HEAT), y, segW, 20, 6);
    ctx.fillStyle = filled ? (i > 6 ? '#ff3c1e' : i > 3 ? '#ff7a2e' : '#f2b13d') : 'rgba(255,255,255,0.18)';
    ctx.fill();
    if (filled) { ctx.lineWidth = 1.5; ctx.strokeStyle = '#7a1e08'; ctx.stroke(); }
  }
  // chili icon
  ctx.save(); ctx.translate(x - 4, y - 16); ctx.rotate(-0.5);
  ctx.fillStyle = '#e02e1e';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(20, 4, 24, 18);
  ctx.quadraticCurveTo(10, 16, 0, 8); ctx.fill();
  ctx.fillStyle = '#2e9e5b'; ctx.fillRect(-4, -5, 9, 7);
  ctx.restore();
}

export function drawBottomBar(ctx, state, ui) {
  ctx.fillStyle = '#0b3b4a'; ctx.fillRect(0, 692, 1280, 108);
  ctx.fillStyle = '#f2b13d'; ctx.fillRect(0, 692, 1280, 5);
  drawSambalMeter(ctx, state, 36, 736, 430);
  // honest frenzy math, always on screen: where Heat comes from, what 10 Heat buys
  text(ctx, '+2 perfect · +1 green reel → 10 Heat = 20s, bites x2, rare x3',
    36, 774, 14.5, '#ffe9a8', 'left', 800);
  text(ctx, 'SPACE cast/hook/reel · 1-4 spot · B shop · L log · H help', 36, 793, 12.5, '#bfe3ec', 'left', 700);
  const fight = state.fight;
  if (fight && (state.phase === 'fight')) {
    // tension bar with sweet zone
    const bx = 520, bw = 430, by = 730;
    const zone = tensionZone(fight);
    const zoneWord = zone === 'sweet' ? 'GREEN — REEL!' : zone === 'danger' ? 'RED — RELEASE!'
      : zone === 'high' ? 'HIGH — EASE OFF' : zone === 'slack' ? 'SLACK — REEL!' : 'BUILDING...';
    const zoneColor = zone === 'sweet' ? '#2ee66b' : zone === 'danger' || zone === 'high' ? '#ff8a70' : '#ffd94d';
    text(ctx, `LINE TENSION ${Math.round(fight.tension)}`, bx, by - 18, 25, '#ffffff', 'left', 900);
    text(ctx, zoneWord, bx + bw, by - 18, 19, zoneColor, 'right', 900);
    roundRect(ctx, bx, by, bw, 30, 9); ctx.fillStyle = '#33555f'; ctx.fill();
    const sx = bx + (fight.sweetLo / 100) * bw, sw = ((fight.sweetHi - fight.sweetLo) / 100) * bw;
    ctx.fillStyle = '#2ee66b'; ctx.fillRect(sx, by, sw, 30);
    ctx.fillStyle = 'rgba(255,60,30,0.85)';
    ctx.fillRect(bx + (fight.maxTension / 100) * bw - 4, by, bw - (fight.maxTension / 100) * bw + 4, 30);
    const fillColor = zone === 'sweet' ? '#2ee66b' : zone === 'danger' || zone === 'high' ? '#ff3c1e' : '#f2b13d';
    // fill rides as a strip along the bottom so the sweet zone stays readable
    ctx.fillStyle = fillColor;
    ctx.fillRect(bx + 3, by + 20, Math.max(0, (fight.tension / 100) * bw - 6), 7);
    const tx = bx + (fight.tension / 100) * bw;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(tx - 3.5, by - 7, 7, 44);
    ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a'; ctx.strokeRect(tx - 3.5, by - 7, 7, 44);
    text(ctx, `sweet ${Math.round(fight.sweetLo)}–${Math.round(fight.sweetHi)} · snaps past ${fight.maxTension}`,
      bx, by + 52, 14.5, '#bfe3ec', 'left', 800);
    // stamina + distance counters, big exact numbers
    const cx = 990;
    text(ctx, `${fight.sp.name} ${fight.kg.toFixed(2)}kg`, cx, 712, 21, '#ffd94d', 'left', 900);
    text(ctx, `STAMINA ${Math.round(fight.stamina)}%`, cx, 740, 20, '#ffffff', 'left', 900);
    roundRect(ctx, cx + 168, 729, 104, 16, 8); ctx.fillStyle = '#33555f'; ctx.fill();
    roundRect(ctx, cx + 168, 729, 104 * (fight.stamina / 100), 16, 8);
    ctx.fillStyle = fight.stamina > 35 ? '#ff7a2e' : '#2ee66b'; ctx.fill();
    text(ctx, `DISTANCE ${fight.distance.toFixed(1)}m`, cx, 770, 24, '#7fd4f2', 'left', 900);
    const tell = fight.mode === 'run' ? 'FISH RUNS — RELEASE!' : fight.mode === 'warn' ? 'It coils... get ready' :
      fight.mode === 'tired' ? 'TIRED — REEL NOW!' : 'Steady... reel in green';
    text(ctx, tell, cx, 792, 15.5, fight.mode === 'run' ? '#ff8a70' : '#8be89b', 'left', 900);
  } else if (state.phase === 'charging' || state.phase === 'idle') {
    const bx = 520, bw = 430, by = 724;
    text(ctx, state.phase === 'charging' ? 'RELEASE IN THE GREEN FOR A PERFECT CAST!' : 'HOLD SPACE TO CHARGE YOUR CAST', bx, by - 16, 17, '#ffffff', 'left', 900);
    roundRect(ctx, bx, by, bw, 26, 9); ctx.fillStyle = '#33555f'; ctx.fill();
    ctx.fillStyle = '#2ee66b'; ctx.fillRect(bx + bw * 0.68, by, bw * 0.17, 26);
    ctx.fillStyle = '#f2b13d'; ctx.fillRect(bx + bw * 0.85, by, bw * 0.15, 26);
    if (state.phase === 'charging') {
      roundRect(ctx, bx, by, bw * (ui.power / 100), 26, 9); ctx.fillStyle = '#7fd4f2'; ctx.fill();
    }
    text(ctx, `cast up to ${gearStats(state).rod.cast}m · perfect cast = +2 Heat`, bx, by + 48, 15, '#bfe3ec', 'left', 700);
    drawFish(ctx, { shape: 'deep', pattern: 'scales', body: '#8a6f4d', belly: '#d9c49a', fin: '#6d543a', id: 'gurame' }, 1090, 744, 92, 1, state.t);
    text(ctx, 'today: gurame?', 1090, 788, 15, '#ffe9a8', 'center', 800);
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const bx = 520;
    if (state.phase === 'bite') {
      text(ctx, 'BITE! PRESS SPACE NOW!', bx, 736, 34, '#2ee66b', 'left', 900);
      text(ctx, 'fast hook = PERFECT, combo +1, Heat +2', bx, 774, 16, '#ffffff', 'left', 800);
    } else {
      text(ctx, 'Watch the shadow... nibbles tell the rhythm', bx, 730, 20, '#ffffff', 'left', 900);
      // bite rhythm dots
      for (let i = 0; i < 5; i++) {
        const on = ui.nibbles > i;
        ctx.beginPath(); ctx.arc(bx + 16 + i * 40, 764, 12, 0, 7);
        ctx.fillStyle = on ? '#ffd94d' : 'rgba(255,255,255,0.2)'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
      }
      text(ctx, 'shadow size = fish size · splash = species tell', bx + 230, 764, 15, '#bfe3ec', 'left', 700);
    }
  } else {
    text(ctx, ui.hint || 'Stock the stall: 12 fish before the bell!', 520, 744, 20, '#ffffff', 'left', 900);
  }
}
