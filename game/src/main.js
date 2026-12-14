// Mimi's Morning Catch — main loop, input and phase flow.
// Cast, read the shadow, hook on the bite, fight in the green, stock the stall.
import { createGame, startDay, advanceClock, addHeat, recordCatch, gearStats, advanceDay, seasonTotal } from './game-state.js';
import { DIFFICULTIES, SPOTS, TIMES, FRENZY_SECONDS, GEAR, SEASON_DAYS, DERBY_TARGET_KG } from './world-data.js';
import { pickSpecies, rollWeight, fishValue, spotForecast } from './bite-table.js';
import { speciesById } from './species-data.js';
import { startFight, updateFight, tensionZone } from './fight.js';
import { drawSkyAndMarket, drawWater, drawWeatherFx, drawDock, drawMimi, drawFish, drawShadow, drawSplash, drawBigSplash, drawSpeechBubble, panel, text } from './scene-art.js';
import { drawTopBar, drawSeasonBar, drawGearBar, drawForecastPanel, drawLedgerPanel, drawBottomBar, drawObjectiveBanner, drawNextStrip, drawRareBadge, tomorrowForecast, pill } from './hud.js';
import { roundRect } from './scene-art.js';
import { drawTitle, drawLogBook, drawShop, drawHelp, drawLandedCard, drawDayEnd, drawPaused } from './panels.js';
import { sfx, unlockAudio, setMuted } from './audio.js';
import { clamp, lerp } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = params.get('seed') || 'pasar-pagi';
const shot = params.get('shot');

const state = createGame(seed, 1);
const ui = { power: 0, powerDir: 1, reeling: false, nibbles: 0, hint: '', shake: 0, reelClick: 0 };
let particles = [];
let floaters = [];
let hits = [];
let frozen = false;

function say(message, seconds = 2.6) {
  state.message = message;
  state.messageUntil = state.t + seconds;
  statusEl.textContent = message;
}
function burst(x, y, color, n = 18, speed = 190) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.85);
    particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, life: 0.85, max: 0.85, color, r: 2.5 + Math.random() * 3.5 });
  }
}
function floater(x, y, str, color = '#ffd94d', size = 26) {
  floaters.push({ x, y, str, color, size, life: 1.5, max: 1.5 });
}
// Splash droplets arcing off the hooked fish while it thrashes.
function splashJuice(x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 90, y,
      vx: (Math.random() - 0.5) * 260, vy: -180 - Math.random() * 220,
      life: 0.7, max: 0.7, color: Math.random() < 0.3 ? '#bfeaff' : '#ffffff', r: 2.5 + Math.random() * 3.5,
    });
  }
}
function frenzyCheck(started) {
  if (started) { say(`SAMBAL FRENZY #${state.frenzyCount}! ${FRENZY_SECONDS}s — double bites, rare x3!`, 3.2); sfx.frenzy(); burst(760, 470, '#ff7a2e', 42, 300); }
}

function beginDay() {
  startDay(state);
  state.phase = 'idle';
  say(`Season ${state.season} · Day ${state.day}/${SEASON_DAYS}: stock the stall — 12 fish before the bell!`, 3.4);
}
// Bank the finished day into the season (rolling over after day 7), then start.
function nextDay() {
  const rolled = advanceDay(state) === 'season';
  beginDay();
  if (rolled) say(`New season ${state.season}! Day 1/${SEASON_DAYS} — derby resets, beat ${DERBY_TARGET_KG.toFixed(2)}kg!`, 3.6);
}

function releaseCast() {
  const gear = gearStats(state);
  const perfect = ui.power >= 68 && ui.power <= 85;
  const quality = perfect ? 1 : ui.power / 100;
  const dist = Math.round((5 + (gear.rod.cast - 5) * (ui.power / 100)) * 10) / 10;
  const frenzy = state.frenzyLeft > 0;
  const sp = pickSpecies(state.rng, state.spot, state.time, state.weather, gear, frenzy);
  const kg = rollWeight(state.rng, sp, quality);
  const rate = spotForecast(state.spot, state.time, state.weather, gear, frenzy).rate;
  const biteIn = state.rng.range(1.6, 4.2) / gear.bait.biteSpeed / (frenzy ? 2 : 1) * (40 / rate);
  state.cast = {
    power: ui.power, perfect, dist, sp, kg, t: 0, biteIn,
    bobX: 520 + (dist / 26) * 520, bobY: 486 + state.rng.range(-36, 66),
    nibbleTimes: [biteIn * 0.45, biteIn * 0.68, biteIn * 0.86], biteAge: 0,
  };
  state.phase = 'casting';
  sfx.cast();
  if (perfect) { floater(430, 300, 'PERFECT CAST +2 Heat', '#2ee66b', 25); frenzyCheck(addHeat(state, 2)); }
}

function hookFish() {
  const cast = state.cast;
  const window = DIFFICULTIES[state.difficultyIndex].biteWindow;
  const perfect = cast.biteAge < window * 0.45;
  if (perfect) {
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    floater(cast.bobX, cast.bobY - 86, `PERFECT HOOK! combo ×${(1 + state.combo * 0.25).toFixed(2)}`, '#2ee66b', 25);
    frenzyCheck(addHeat(state, 2));
  } else {
    floater(cast.bobX, cast.bobY - 86, 'HOOKED!', '#ffd94d', 27);
  }
  state.fight = startFight(cast.sp, cast.kg, cast.dist, gearStats(state),
    DIFFICULTIES[state.difficultyIndex], state.rng);
  state.fight.fishX = cast.bobX; state.fight.fishY = cast.bobY + 26;
  state.phase = 'fight';
  ui.reeling = false; ui.sweetMark = 0;
  sfx.hook(); sfx.splash();
  burst(cast.bobX, cast.bobY, '#ffffff', 24, 240);
  if (cast.sp.id === 'raja') { say('RAJA GURAME! The boss of the mangrove!', 3.4); ui.shake = 9; }
}

function endFight(result) {
  const fight = state.fight;
  if (result === 'landed') {
    const value = fishValue(fight.sp, fight.kg, DIFFICULTIES[state.difficultyIndex]);
    const perfect = fight.sweetTime > 2.2;
    const outcome = recordCatch(state, fight.sp, fight.kg, value, perfect);
    state.landed = { sp: fight.sp, kg: fight.kg, value, ...outcome };
    state.phase = 'landed';
    sfx.splash(); sfx.coin();
    burst(560, 470, '#ffd94d', 36, 280);
    if (outcome.derbyJustWon) say(`DERBY WON! ${fight.sp.name} ${fight.kg.toFixed(2)}kg beats ${DERBY_TARGET_KG.toFixed(2)}kg!`, 3.6);
    else if (outcome.isHeaviest) say(`Heaviest this season: ${fight.sp.name} ${fight.kg.toFixed(2)}kg — derby target ${DERBY_TARGET_KG.toFixed(2)}kg!`, 3.2);
    else if (outcome.stockGoalHit) say('Stall stocked! 12 fish — keep chasing day-worth!', 3.4);
    frenzyCheck(outcome.frenzyStarted);
  } else {
    state.combo = 0;
    state.phase = 'idle';
    ui.shake = result === 'snapped' ? 8 : 4;
    say(result === 'snapped'
      ? `SNAP! The ${fight.sp.name} broke the line — release in the red!`
      : `The ${fight.sp.name} shook free — keep some tension on!`, 3);
    if (result === 'snapped') sfx.snap(); else sfx.splash();
  }
  state.fight = null; state.cast = null; ui.reeling = false;
}

function pressAction() {
  unlockAudio();
  if (state.panel) { state.panel = null; return; }
  if (state.paused) { state.paused = false; return; }
  switch (state.phase) {
    case 'title': beginDay(); break;
    case 'idle': state.phase = 'charging'; ui.power = 0; ui.powerDir = 1; break;
    case 'waiting':
      state.combo = 0; state.cast = null; state.phase = 'idle';
      say('Too soon — you scared it off. Wait for the BITE!', 2.4); sfx.plip();
      break;
    case 'bite': hookFish(); break;
    case 'fight': ui.reeling = true; break;
    case 'landed': state.landed = null; state.phase = 'idle'; break;
    case 'dayend': nextDay(); break;
    default: break;
  }
}
function releaseAction() {
  if (state.phase === 'charging') releaseCast();
  if (state.phase === 'fight') ui.reeling = false;
}

function buyGear(catId) {
  const cat = GEAR.find((g) => g.id === catId);
  const nextTier = state.gearTier[catId] + 1;
  if (!cat || nextTier > 2) return;
  const tier = cat.tiers[nextTier];
  if (state.gold < tier.cost) { sfx.deny(); say(`Need ${tier.cost}g for ${tier.name} — catch more fish first!`, 2.2); return; }
  state.gold -= tier.cost;
  state.gearTier[catId] = nextTier;
  sfx.buy();
  say(`${tier.name} equipped — ${tier.note}!`, 2.4);
}

function handleHit(action) {
  unlockAudio();
  if (action.startsWith('spot:')) {
    if (state.phase === 'idle' || state.phase === 'title') {
      state.spot = Number(action.slice(5));
      say(`${SPOTS[state.spot].name} — ${SPOTS[state.spot].note}`, 2.2);
    } else say('Finish this cast before moving spots.', 1.8);
  } else if (action.startsWith('difficulty:')) {
    state.difficultyIndex = Number(action.slice(11));
  } else if (action.startsWith('buy:')) buyGear(action.slice(4));
  else if (action === 'log') state.panel = state.panel === 'log' ? null : 'log';
  else if (action === 'help') state.panel = state.panel === 'help' ? null : 'help';
  else if (action === 'close-panel') state.panel = null;
  else if (action === 'next-day') nextDay();
}

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); pressAction(); }
  else if (key === 'enter') { unlockAudio(); if (state.phase === 'title' || state.phase === 'dayend') pressAction(); }
  else if (['1', '2', '3', '4'].includes(key)) handleHit(`spot:${Number(key) - 1}`);
  else if (key === 'b') state.panel = state.panel === 'shop' ? null : 'shop';
  else if (key === 'l') state.panel = state.panel === 'log' ? null : 'log';
  else if (key === 'h') state.panel = state.panel === 'help' ? null : 'help';
  else if (key === 'p') state.paused = !state.paused;
  else if (key === 'm') { state.muted = !state.muted; setMuted(state.muted); say(state.muted ? 'Sound off' : 'Sound on', 1.2); }
  else if (key === 'escape') { state.panel = null; state.paused = false; }
  else if (state.phase === 'title' && (key === 'arrowleft' || key === 'arrowright')) {
    state.difficultyIndex = clamp(state.difficultyIndex + (key === 'arrowright' ? 1 : -1), 0, 2);
  }
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') releaseAction(); });

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / 1280, rect.height / 800);
  const ox = (rect.width - 1280 * scale) / 2, oy = (rect.height - 800 * scale) / 2;
  return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
}
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPoint(e);
  const hit = [...hits].reverse().find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  if (hit && !(state.phase === 'title' && hit.action === 'help')) { handleHit(hit.action); return; }
  if (state.phase === 'title') {
    const diff = hits.find((h) => h.action.startsWith('difficulty:') && p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
    if (diff) { handleHit(diff.action); return; }
  }
  pressAction();
});
canvas.addEventListener('pointerup', () => releaseAction());

function update(dt) {
  state.t += dt;
  const clockEvent = advanceClock(state, dt);
  if (clockEvent === 'phase') say(`${TIMES[state.time].name} ${TIMES[state.time].clock} — the bite table changes!`, 2.8);
  if (clockEvent === 'day-end' && state.phase !== 'dayend') {
    state.phase = 'dayend'; state.cast = null; state.fight = null; state.panel = null;
    sfx.dayEnd();
  }
  if (state.panel || state.paused) return;
  if (state.phase === 'charging') {
    ui.power += ui.powerDir * dt * 95;
    if (ui.power >= 100) { ui.power = 100; ui.powerDir = -1; }
    if (ui.power <= 0) { ui.power = 0; ui.powerDir = 1; }
  } else if (state.phase === 'casting' && state.cast) {
    state.cast.t += dt;
    if (state.cast.t > 0.65) { state.phase = 'waiting'; state.cast.t = 0; sfx.plip(); burst(state.cast.bobX, state.cast.bobY, '#ffffff', 10, 130); }
  } else if (state.phase === 'waiting' && state.cast) {
    const cast = state.cast;
    cast.t += dt;
    ui.nibbles = cast.nibbleTimes.filter((n) => cast.t >= n).length;
    if (cast.nibbleTimes.some((n) => Math.abs(cast.t - n) < dt)) sfx.plip();
    if (cast.t >= cast.biteIn) {
      state.phase = 'bite'; cast.biteAge = 0;
      sfx.bite(); burst(cast.bobX, cast.bobY, '#ffffff', 16, 200);
    }
  } else if (state.phase === 'bite' && state.cast) {
    state.cast.biteAge += dt;
    if (state.cast.biteAge > DIFFICULTIES[state.difficultyIndex].biteWindow) {
      state.combo = 0; state.cast = null; state.phase = 'idle';
      say('It spat the hook! Press SPACE the instant it bites.', 2.6);
    }
  } else if (state.phase === 'fight' && state.fight) {
    const events = [];
    const result = updateFight(state.fight, dt, ui.reeling, events);
    if (ui.reeling) { ui.reelClick += dt; if (ui.reelClick > 0.09) { ui.reelClick = 0; sfx.reel(); } }
    for (const ev of events) {
      if (ev === 'heat') { floater(state.fight.fishX, state.fight.fishY - 90, '+1 Heat', '#ff7a2e', 22); frenzyCheck(addHeat(state, 1)); }
      if (ev === 'splash' || ev === 'jump') { sfx.splash(); burst(state.fight.fishX, 520, '#ffffff', 14, 210); splashJuice(state.fight.fishX, 528, 10); }
      if (ev === 'warn') floater(state.fight.fishX, state.fight.fishY - 90, 'it coils...', '#ffd94d', 21);
    }
    // continuous thrash spray + sweet-zone combo pops
    ui.spray = (ui.spray || 0) + dt;
    if (ui.spray > 0.14) { ui.spray = 0; splashJuice(state.fight.fishX, 532, state.fight.mode === 'run' ? 6 : 3); }
    const sweetMark = Math.floor(state.fight.sweetTime / 1.1);
    if (sweetMark > (ui.sweetMark || 0)) {
      ui.sweetMark = sweetMark;
      if (sweetMark >= 1) floater(state.fight.fishX - 40, state.fight.fishY - 128,
        `+PERFECT combo ×${(1 + state.combo * 0.25).toFixed(2)}`, '#2ee66b', 25);
    }
    if (result !== 'fighting') endFight(result);
  }
  particles = particles.filter((p) => (p.life -= dt) > 0);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }
  floaters = floaters.filter((f) => (f.life -= dt) > 0);
  for (const f of floaters) f.y -= dt * 44;
  ui.shake = Math.max(0, ui.shake - dt * 26);
}

function lineColor(tension) {
  if (tension >= 86) return '#ff3c1e';
  if (tension >= 66) return '#ff7a2e';
  if (tension >= 34) return '#2ee66b';
  return '#ffe9a8';
}
function drawLine(tip, x, y, tension) {
  const sag = lerp(120, 8, clamp(tension / 100, 0, 1));
  ctx.strokeStyle = lineColor(tension);
  ctx.lineWidth = tension > 66 ? 4.5 : 3.2;
  ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + x) / 2, Math.max(tip.tipY, y) + sag * 0.35, x, y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY - 1.5);
  ctx.quadraticCurveTo((tip.tipX + x) / 2, Math.max(tip.tipY, y) + sag * 0.35 - 1.5, x, y - 1.5);
  ctx.stroke();
}

function render() {
  const t = state.t;
  hits = [];
  ctx.save();
  // letterbox-fit 1280x800 into the window
  const scale = Math.min(canvas.width / 1280, canvas.height / 800);
  ctx.fillStyle = '#0b3b4a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate((canvas.width - 1280 * scale) / 2, (canvas.height - 800 * scale) / 2);
  ctx.scale(scale, scale);
  if (ui.shake > 0) ctx.translate((Math.random() - 0.5) * ui.shake, (Math.random() - 0.5) * ui.shake);
  drawSkyAndMarket(ctx, state, t);
  drawWater(ctx, state, t);
  drawWeatherFx(ctx, state, t);
  const fight = state.fight;
  const cast = state.cast;
  // underwater tells
  if ((state.phase === 'waiting' || state.phase === 'bite') && cast) {
    const approach = clamp(cast.t / cast.biteIn, 0, 1);
    const shadowX = lerp(cast.bobX + 240, cast.bobX + 26, approach);
    drawShadow(ctx, shadowX, cast.bobY + 44, 34 + cast.kg * 26, 0.42);
    if (state.frenzyLeft > 0) drawShadow(ctx, cast.bobX - 190, cast.bobY + 90, 52, 0.34);
  }
  if (fight && state.phase === 'fight') {
    drawShadow(ctx, fight.fishX, fight.fishY + 72, 34 + fight.kg * 18, 0.3);
    if (state.frenzyLeft > 0) {
      drawShadow(ctx, fight.fishX - 260, 600, 58, 0.32);
      drawFish(ctx, speciesById('bandeng'), fight.fishX - 260, 512 + Math.sin(t * 7) * 16, 86, 1, t, { tilt: -0.35 });
      pill(ctx, fight.fishX - 330, 438, 'DOUBLE BITE x2', '#ff3c1e', '#ffffff', 15);
    }
  }
  drawDock(ctx, t, state);
  const bend = state.phase === 'fight' && fight ? clamp(fight.tension / 100, 0.15, 1)
    : state.phase === 'charging' ? ui.power / 160 : 0.18;
  const strain = state.phase === 'fight' && fight
    ? clamp(0.3 + fight.tension / 125 + (ui.reeling ? 0.18 : 0), 0, 1) : 0;
  const tip = drawMimi(ctx, 248, 518, t, bend, ui.reeling, strain);
  // Mimi calls the frenzy herself: during FEEDING FRENZY her bubble names the
  // boss surfacing, big enough to read at 768x480; otherwise fight tells.
  if (state.frenzyLeft > 0 && ['idle', 'charging', 'waiting', 'bite', 'fight'].includes(state.phase)) {
    drawSpeechBubble(ctx, 'Raja surfaces!', 132, 429, 242, 452, 22);
  } else if (state.phase === 'fight' && fight) {
    const line = fight.mode === 'run' ? 'Hang on...!' : fight.mode === 'warn' ? 'Easy... easy...'
      : fight.mode === 'tired' ? 'Got you now!' : 'Reel in the green!';
    drawSpeechBubble(ctx, line, 140, 424, 242, 452);
  } else if (state.phase === 'bite') {
    drawSpeechBubble(ctx, 'BITE!', 140, 424, 242, 452);
  }
  // line + bobber / fish
  if (state.phase === 'casting' && cast) {
    const u = clamp(cast.t / 0.65, 0, 1);
    const bx = lerp(tip.tipX, cast.bobX, u), by = lerp(tip.tipY, cast.bobY, u) - Math.sin(u * Math.PI) * 130;
    drawLine(tip, bx, by, 30);
    drawBobber(bx, by, t);
  } else if ((state.phase === 'waiting' || state.phase === 'bite') && cast) {
    const dip = state.phase === 'bite' ? 12 : ui.nibbles && Math.sin(t * 9) > 0.55 ? 6 : Math.sin(t * 3) * 3;
    drawLine(tip, cast.bobX, cast.bobY + dip, state.phase === 'bite' ? 72 : 24);
    drawSplash(ctx, cast.bobX, cast.bobY + 8, t, state.phase === 'bite');
    drawBobber(cast.bobX, cast.bobY + dip, t);
    if (state.phase === 'bite') {
      ctx.fillStyle = '#ff3c1e'; ctx.beginPath(); ctx.arc(cast.bobX + 44, cast.bobY - 62, 27, 0, 7); ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      text(ctx, '!', cast.bobX + 44, cast.bobY - 60, 38, '#ffffff', 'center', 900);
    }
  } else if (state.phase === 'fight' && fight) {
    const size = clamp(88 + fight.kg * 26, 92, 250);
    const jumping = fight.jump < -14;
    if (jumping) drawBigSplash(ctx, fight.fishX, 534, t);
    else drawSplash(ctx, fight.fishX, 530, t, fight.mode === 'run');
    drawLine(tip, fight.fishX + size * 0.42, fight.fishY - (jumping ? 34 : 4), fight.tension);
    drawFish(ctx, fight.sp, fight.fishX, fight.fishY, size, -1, t, { tilt: jumping ? -0.48 : 0.05 });
    if (fight.mode === 'run') pill(ctx, fight.fishX - 92, fight.fishY - 118, 'FISH RUNS — RELEASE!', '#ff3c1e', '#ffffff', 16);
    else if (fight.mode === 'tired') pill(ctx, fight.fishX - 74, fight.fishY - 118, 'TIRED — REEL!', '#1f7a4d', '#ffffff', 16);
  } else if (state.phase === 'idle' || state.phase === 'charging') {
    drawLine(tip, tip.tipX + 26, tip.tipY + 92 + Math.sin(t * 2.6) * 6, 16);
    drawBobber(tip.tipX + 26, tip.tipY + 96 + Math.sin(t * 2.6) * 6, t);
  }
  // particles + floaters
  for (const p of particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    // combo pop: scale overshoots in the first moments, then settles
    const age = 1 - f.life / (f.max || 1.5);
    const pop = 1 + Math.max(0, 0.45 - age * 1.6) * Math.sin(Math.min(1, age * 3) * Math.PI * 0.5);
    ctx.save();
    ctx.shadowColor = 'rgba(6,50,66,0.8)'; ctx.shadowBlur = 6;
    text(ctx, f.str, f.x, f.y, f.size * pop, f.color, 'center', 900);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  drawTopBar(ctx, state, hits);
  if (state.phase !== 'title') {
    drawForecastPanel(ctx, state, hits);
    drawNextStrip(ctx, state);
    drawRareBadge(ctx, state);
    drawLedgerPanel(ctx, state, hits);
    drawBottomBar(ctx, state, ui);
    drawGearBar(ctx, state);
    drawSeasonBar(ctx, state);
    drawObjectiveBanner(ctx, state);
  }
  if (state.frenzyLeft > 0 && state.phase !== 'title') {
    // peak-moment banner: the signature event, huge, with its counter and math
    panel(ctx, 352, 170, 576, 60, 'rgba(224,46,30,0.96)');
    text(ctx, `FEEDING FRENZY #${state.frenzyCount}`, 604, 194, 33, '#ffffff', 'center', 900);
    text(ctx, 'bites x2 · rare species x3 · RAJA GURAME surfaces!', 604, 219, 16.5, '#ffe9a8', 'center', 900);
    roundRect(ctx, 826, 176, 88, 48, 12); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    text(ctx, `${Math.ceil(state.frenzyLeft)}s`, 870, 201, 38, '#e02e1e', 'center', 900);
  } else if (fight && state.phase === 'fight' && fight.sp.id === 'raja') {
    panel(ctx, 392, 170, 496, 58, 'rgba(146,96,10,0.96)');
    text(ctx, `RAJA GURAME ${fight.kg.toFixed(2)}kg — BOSS!`, 640, 200, 28, '#ffffff', 'center', 900);
  } else if (state.message && t < state.messageUntil && state.phase !== 'title' && !state.panel) {
    panel(ctx, 340, 172, 600, 48, 'rgba(11,59,74,0.92)');
    text(ctx, state.message, 640, 197, 18.5, '#ffe9a8', 'center', 800);
  }
  if (state.phase === 'landed') drawLandedCard(ctx, state, t);
  if (state.phase === 'dayend') drawDayEnd(ctx, state, hits);
  if (state.phase === 'title') drawTitle(ctx, state, hits, t);
  if (state.panel === 'log') drawLogBook(ctx, state, hits, t);
  if (state.panel === 'shop') drawShop(ctx, state, hits);
  if (state.panel === 'help') drawHelp(ctx, hits);
  if (state.paused) drawPaused(ctx);
  ctx.restore();
}
function drawBobber(x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 4) * 0.16);
  ctx.fillStyle = '#e02e1e'; ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#0b3b4a';
  ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-2.5, -24, 5, 12);
  ctx.restore();
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Screenshot states: real game states, seeded and frozen for a clean capture.
function seedLog(entries) {
  for (const [id, count, bestKg] of entries) state.log[id] = { count, bestKg };
}
// Season state a real day-3 morning would carry: two banked days, quests done
// on them, frenzies so far, and the derby's heaviest landed fish.
function seedSeason(day, banked, ordersDone, frenzies, heaviestKg, heaviestName) {
  state.day = day; state.season = 1; state.seasonBanked = banked;
  state.seasonOrdersDone = ordersDone; state.seasonStars = day - 1;
  state.seasonCatches = (day - 1) * 11;
  state.frenzyCount = frenzies; state.dayFrenzyCount = frenzies > 0 ? 1 : 0;
  state.heaviest = heaviestKg ? { kg: heaviestKg, name: heaviestName } : null;
  state.derbyWon = heaviestKg > DERBY_TARGET_KG;
}
function setupShot(name) {
  frozen = true;
  state.t = 12.3;
  beginDay();
  state.t = 12.3;
  if (name === 'cover') {
    // peak-fight cover: frenzy banner + boss leaping, day-worth panel near goal
    state.spot = 3; state.time = 1; state.weather = 'sunny';
    state.dayCatches = 9; state.catches = 31; state.stock = 9;
    state.dayWorth = 812; state.gold = 438; state.score = 1960;
    state.combo = 5; state.frenzyLeft = 16; state.heat = 0;
    state.gearTier = { rod: 1, line: 1, bait: 1, lure: 1 };
    seedSeason(3, 1540, 4, 3, 3.8, 'Toman');
    seedLog([['lele', 5, 1.3], ['nila', 6, 1.2], ['gurame', 3, 2.86], ['bandeng', 4, 1.62], ['gabus', 3, 2.2], ['toman', 1, 3.8]]);
    state.orders[0] = { vendor: 'Bu Sari', speciesId: 'nila', name: 'Nila', need: 3, have: 2, bonus: 120, done: false, deadline: 2 };
    state.orders[1] = { vendor: 'Pak Haji', speciesId: 'gurame', name: 'Gurame', need: 2, have: 1, bonus: 150, done: false, deadline: 3 };
    state.orders[2] = { vendor: 'Mbak Rina', speciesId: 'bandeng', name: 'Bandeng', need: 2, have: 2, bonus: 90, done: true, deadline: 1 };
    const sp = speciesById('raja');
    state.fight = startFight(sp, 7.8, 19, gearStats(state), DIFFICULTIES[1], state.rng);
    Object.assign(state.fight, { distance: 6.8, stamina: 38, tension: 56, mode: 'tired', fishX: 818, fishY: 460, jump: -52, sweetTime: 2.4 });
    state.phase = 'fight'; ui.reeling = true;
    seedJuice(818, 528, '+PERFECT combo ×2.25', 552, 378);
  } else if (name === 'log') {
    state.time = 2; state.weather = 'sunny';
    state.dayCatches = 11; state.catches = 47; state.stock = 11;
    state.dayWorth = 764; state.gold = 512; state.score = 2380; state.heat = 6; state.combo = 2;
    seedSeason(3, 1540, 4, 2, 3.8, 'Toman');
    seedLog([['lele', 6, 1.44], ['nila', 7, 1.28], ['gurame', 3, 2.86], ['bandeng', 4, 1.62], ['belut', 2, 0.94],
      ['gabus', 2, 2.1], ['patin', 3, 2.64], ['koi', 1, 1.72], ['mas', 5, 1.66], ['mujair', 4, 0.88],
      ['tawes', 3, 0.74], ['sepat', 2, 0.24], ['betok', 1, 0.42], ['baung', 1, 2.2], ['cupang', 1, 0.1],
      ['guppy', 2, 0.05], ['komet', 1, 0.48]]);
    state.panel = 'log'; state.phase = 'idle';
  } else if (name === 'shop') {
    state.time = 1; state.weather = 'sunny';
    state.gold = 640; state.dayWorth = 486; state.stock = 7; state.dayCatches = 7; state.score = 1240;
    seedSeason(2, 812, 2, 1, 2.86, 'Gurame');
    state.gearTier = { rod: 1, line: 0, bait: 1, lure: 0 };
    state.panel = 'shop'; state.phase = 'idle';
  } else if (name === 'frenzy') {
    state.spot = 3; state.time = 0; state.weather = 'drizzle';
    state.dayCatches = 9; state.catches = 31; state.stock = 9;
    state.dayWorth = 812; state.gold = 438; state.score = 1960;
    state.combo = 5; state.frenzyLeft = 14; state.heat = 0;
    state.gearTier = { rod: 1, line: 1, bait: 1, lure: 1 };
    seedSeason(3, 1540, 4, 3, 3.8, 'Toman');
    state.orders[0] = { vendor: 'Bu Sari', speciesId: 'nila', name: 'Nila', need: 3, have: 2, bonus: 120, done: false, deadline: 2 };
    state.orders[1] = { vendor: 'Pak Haji', speciesId: 'gurame', name: 'Gurame', need: 2, have: 1, bonus: 150, done: false, deadline: 3 };
    state.orders[2] = { vendor: 'Mbak Rina', speciesId: 'bandeng', name: 'Bandeng', need: 2, have: 2, bonus: 90, done: true, deadline: 1 };
    seedLog([['lele', 5, 1.3], ['gabus', 3, 2.2], ['toman', 1, 3.8], ['belut', 2, 0.9]]);
    const sp = speciesById('raja');
    state.fight = startFight(sp, 8.6, 19, gearStats(state), DIFFICULTIES[1], state.rng);
    Object.assign(state.fight, { distance: 12.6, stamina: 62, tension: 71, mode: 'run', fishX: 830, fishY: 454, jump: -58 });
    state.phase = 'fight';
    seedJuice(830, 528, '+PERFECT combo ×2.25', 648, 392);
  }
}
// Frozen-frame juice for screenshots: the same droplets/floater live play spawns.
function seedJuice(x, y, label, fx = x - 46, fy = y - 168) {
  for (let i = 0; i < 44; i++) {
    const a = Math.PI + (i / 43) * Math.PI;
    const d = 40 + ((i * 53) % 118);
    particles.push({
      x: x + Math.cos(a) * d * 1.45, y: y + Math.sin(a) * d * 0.95,
      vx: 0, vy: 0, life: 0.7, max: 0.7,
      color: i % 3 ? '#ffffff' : '#bfeaff', r: 3 + (i % 5),
    });
  }
  floaters.push({ x: fx, y: fy, str: label, color: '#2ee66b', size: 25, life: 1.32, max: 1.5 });
}
if (shot) setupShot(shot);

// Headless QA hooks: drive the real systems, never bypass them.
window.__mimi = {
  state, ui,
  start: () => { if (state.phase === 'title') beginDay(); },
  press: pressAction, release: releaseAction,
  setPower: (p) => { ui.power = p; },
  forceBite: () => { if (state.cast) { state.cast.t = state.cast.biteIn; } },
  setReeling: (v) => { ui.reeling = v; },
  buy: buyGear,
  openPanel: (p) => { state.panel = p; },
  snapshot: () => ({ phase: state.phase, panel: state.panel, catches: state.catches, dayCatches: state.dayCatches,
    gold: state.gold, dayWorth: state.dayWorth, stock: state.stock, heat: state.heat,
    frenzyLeft: state.frenzyLeft, score: state.score, spot: state.spot, time: state.time,
    weather: state.weather, logFound: Object.keys(state.log).length, combo: state.combo,
    day: state.day, season: state.season, seasonTotal: seasonTotal(state),
    seasonBanked: state.seasonBanked, frenzyCount: state.frenzyCount,
    heaviest: state.heaviest, derbyWon: state.derbyWon, derbyTargetKg: DERBY_TARGET_KG,
    comboMul: +(1 + state.combo * 0.25).toFixed(2),
    rarePct: Math.round(spotForecast(state.spot, state.time, state.weather, gearStats(state), state.frenzyLeft > 0).rarePct),
    nextRarePct: Math.round(spotForecast(state.spot, (state.time + 1) % 4, state.weather, gearStats(state), state.frenzyLeft > 0).rarePct),
    tomorrow: (() => { const tm = tomorrowForecast(state); return { day: tm.day, weather: tm.weather,
      bestSpot: tm.bestSpot, rarePct: Math.round(tm.rarePct), arrow: tm.arrow }; })(),
    fight: state.fight ? { sp: state.fight.sp.id, tension: Math.round(state.fight.tension),
      stamina: Math.round(state.fight.stamina), distance: +state.fight.distance.toFixed(1), mode: state.fight.mode } : null }),
};

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  if (!frozen) update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
