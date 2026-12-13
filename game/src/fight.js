// The fight: reel inside the green sweet zone, release when the fish runs and the line
// turns red. Tension, stamina and distance are the three numbers that decide the catch.
import { clamp } from './rng.js';

export function startFight(sp, kg, castDistance, gear, difficulty, rng) {
  const strength = sp.fight * (0.7 + kg / Math.max(0.4, sp.kg[1]));
  return {
    sp, kg, strength,
    distance: castDistance, startDistance: castDistance,
    stamina: 100, tension: 42,
    sweetLo: 50 - gear.rod.sweet / 2, sweetHi: 50 + gear.rod.sweet / 2,
    maxTension: gear.line.maxTension,
    mode: 'calm', modeLeft: rng.range(1.2, 2.2), // calm -> warn -> run -> tired
    danger: 0, slack: 0, sweetTime: 0, heatTick: 0,
    fishX: 0, fishY: 0, jump: 0, jumpV: 0, t: 0,
    difficulty, rng,
  };
}

export function tensionZone(fight) {
  if (fight.tension > fight.maxTension - 6) return 'danger';
  if (fight.tension >= fight.sweetLo && fight.tension <= fight.sweetHi) return 'sweet';
  if (fight.tension < 14) return 'slack';
  return fight.tension > fight.sweetHi ? 'high' : 'low';
}

// Returns 'fighting' | 'landed' | 'snapped' | 'escaped'. events collects juice cues.
export function updateFight(fight, dt, reeling, events) {
  fight.t += dt;
  const rate = fight.difficulty.tensionRate;
  fight.modeLeft -= dt;
  if (fight.modeLeft <= 0) {
    if (fight.mode === 'calm') { fight.mode = 'warn'; fight.modeLeft = 0.7; events.push('warn'); }
    else if (fight.mode === 'warn') { fight.mode = 'run'; fight.modeLeft = fight.rng.range(0.9, 1.6) * Math.min(1.4, fight.strength); events.push('run'); }
    else if (fight.mode === 'run') { fight.mode = 'tired'; fight.modeLeft = fight.rng.range(1.4, 2.4); events.push('tired'); }
    else { fight.mode = 'calm'; fight.modeLeft = fight.rng.range(1.0, 2.0); }
  }
  const running = fight.mode === 'run';
  if (reeling) {
    fight.tension += (running ? 58 : 30) * rate * dt * Math.min(1.7, fight.strength);
    const pull = (running ? 0.2 : 1) * (fight.mode === 'tired' ? 1.7 : 1);
    fight.distance -= dt * 2.05 * pull * (1.25 - fight.stamina / 220) * Math.max(0.55, 1.18 - fight.strength * 0.16);
  } else {
    fight.tension -= (running ? 22 : 44) * dt;
    if (running) fight.distance += dt * 2.1 * Math.min(1.6, fight.strength);
  }
  fight.tension = clamp(fight.tension, 0, 100);
  fight.distance = clamp(fight.distance, 0, fight.startDistance + 6);
  const zone = tensionZone(fight);
  if (zone === 'sweet' && reeling) {
    fight.stamina -= dt * (running ? 2.5 : 6.5) * (fight.mode === 'tired' ? 1.8 : 1) / Math.min(1.8, fight.strength);
    fight.sweetTime += dt; fight.heatTick += dt;
    if (fight.heatTick > 1.6) { fight.heatTick = 0; events.push('heat'); }
  } else if (reeling) {
    fight.stamina -= dt * 2.2;
  }
  if (fight.mode === 'run') fight.stamina -= dt * 4;
  fight.stamina = clamp(fight.stamina, 0, 100);
  if (zone === 'danger') { fight.danger += dt; if (fight.danger > 0.45) return 'snapped'; }
  else fight.danger = Math.max(0, fight.danger - dt * 2);
  if (zone === 'slack' && !reeling) { fight.slack += dt; if (fight.slack > 1.3) return 'escaped'; }
  else fight.slack = Math.max(0, fight.slack - dt * 2);
  // Fish position: nearer the dock as distance falls; jumps when it runs.
  const near = 1 - fight.distance / (fight.startDistance + 4);
  fight.fishX = 1010 - near * 430 + Math.sin(fight.t * 2.1) * 26;
  if (running && fight.jump === 0 && fight.rng.chance(dt * 1.4)) { fight.jumpV = -330; events.push('jump'); }
  if (fight.jumpV !== 0 || fight.jump < 0) {
    fight.jump += fight.jumpV * dt; fight.jumpV += 900 * dt;
    if (fight.jump >= 0) { fight.jump = 0; fight.jumpV = 0; events.push('splash'); }
  }
  fight.fishY = 512 + Math.sin(fight.t * 3.2) * 10 + fight.jump;
  if (fight.distance <= 1.6 || fight.stamina <= 0) return 'landed';
  return 'fighting';
}
