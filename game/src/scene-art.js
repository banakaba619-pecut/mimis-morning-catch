// All scene art is drawn shapes: sky, pasar stalls, turquoise water, dock, Mimi, fish.
import { SPOTS, TIMES } from './world-data.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill = 'rgba(255,250,235,0.94)') {
  ctx.save();
  ctx.shadowColor = 'rgba(6,50,66,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 2.5; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  ctx.restore();
}
export function text(ctx, str, x, y, size, color = '#12303c', align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

export function drawSkyAndMarket(ctx, state, t) {
  const time = TIMES[state.time];
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, time.sky[0]); sky.addColorStop(1, time.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 340);
  // Sun with rays
  const [sx, sy] = time.sun;
  ctx.save(); ctx.translate(sx, sy);
  ctx.strokeStyle = 'rgba(255,190,60,0.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.05;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
    ctx.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, 7); ctx.fillStyle = '#ffd94d'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#e8a81c'; ctx.stroke(); ctx.restore();
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[180, 92, 1], [520, 64, 0.8], [880, 110, 1.15], [1180, 70, 0.7]]) {
    const x = ((cx + t * 7 * s) % 1420) - 70;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22], [8, -14, 24]]) {
      ctx.beginPath(); ctx.arc(x + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
    }
  }
  // Distant rooftops + palm silhouettes
  ctx.fillStyle = '#8fd0c2';
  ctx.beginPath(); ctx.moveTo(0, 300);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x + 40, 262 + ((x * 37) % 26)), ctx.lineTo(x + 80, 300);
  ctx.lineTo(1280, 340); ctx.lineTo(0, 340); ctx.fill();
  // Market stalls with striped awnings
  const stalls = [
    [330, '#e4572e', '#fff3e0', 'IKAN SEGAR'], [520, '#2e9e5b', '#eafff0', 'SAYUR'],
    [710, '#2477c9', '#eaf4ff', 'BUMBU'], [900, '#e8a81c', '#fff8e0', 'BUAH'],
    [1090, '#c9336b', '#ffeaf2', 'KOPI'],
  ];
  for (const [x, c1, c2, label] of stalls) drawStall(ctx, x, 218, c1, c2, label, t);
  // String flags across the market
  ctx.strokeStyle = 'rgba(11,59,74,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(300, 168); ctx.quadraticCurveTo(790, 214, 1280, 160); ctx.stroke();
  const flagColors = ['#e4572e', '#f2b13d', '#2e9e5b', '#2477c9', '#c9336b'];
  for (let i = 0; i < 22; i++) {
    const u = i / 21, x = 300 + u * 980, y = 168 + Math.sin(u * Math.PI) * 26 - u * 8;
    ctx.fillStyle = flagColors[i % 5];
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y + 2); ctx.lineTo(x + 10, y + 20); ctx.fill();
  }
  panel(ctx, 700, 234, 180, 34, 'rgba(255,250,235,0.92)');
  text(ctx, 'PASAR PAGI', 790, 252, 20, '#0b3b4a', 'center', 900);
  if (state.weather === 'drizzle') drawRain(ctx, t);
  if (state.weather === 'windy') drawWind(ctx, t);
}

function drawStall(ctx, x, y, c1, c2, label, t) {
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(x, y + 34, 150, 66);
  ctx.fillStyle = '#6d4525'; ctx.fillRect(x, y + 34, 150, 10);
  // crates of produce
  const goods = ['#e4572e', '#f2b13d', '#2e9e5b', '#c9336b', '#7fd4f2'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = goods[(i + x) % 5];
    ctx.beginPath(); ctx.arc(x + 22 + i * 27, y + 52 + Math.sin(t * 2 + i) * 1.5, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#a9743f'; ctx.fillRect(x + 8 + i * 27, y + 62, 26, 16);
  }
  // awning stripes
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? c1 : c2;
    ctx.beginPath();
    ctx.moveTo(x - 10 + i * 21, y + 34); ctx.lineTo(x + 11 + i * 21, y + 34);
    ctx.lineTo(x + 4 + i * 21, y); ctx.lineTo(x - 17 + i * 21, y); ctx.fill();
  }
  ctx.fillStyle = '#fffdf4'; roundRect(ctx, x + 28, y + 82, 94, 20, 5); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  text(ctx, label, x + 75, y + 93, 13, '#0b3b4a', 'center', 900);
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(70,140,190,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + t * 260) % 1300, y = (i * 97 + t * 620) % 700;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
}
function drawWind(ctx, t) {
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const y = 110 + i * 52, x = ((t * 320 + i * 260) % 1500) - 120;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 46, y - 12, x + 92, y); ctx.stroke();
  }
}

export function drawWater(ctx, state, t) {
  const spot = SPOTS[state.spot];
  const grad = ctx.createLinearGradient(0, 318, 0, 700);
  grad.addColorStop(0, spot.water[0]); grad.addColorStop(1, spot.water[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 318, 1280, 382);
  // far bank
  ctx.fillStyle = '#3f9e63'; ctx.fillRect(0, 308, 1280, 16);
  ctx.fillStyle = '#2e7d4f';
  for (let x = 6; x < 1280; x += 34) { ctx.beginPath(); ctx.arc(x, 312, 12, Math.PI, 0); ctx.fill(); }
  // sun sparkle column under the sun
  const sunX = TIMES[state.time].sun[0];
  for (let i = 0; i < 26; i++) {
    const y = 336 + i * 14, spread = 26 + i * 5;
    const x = sunX + Math.sin(i * 12.9898 + Math.floor(t * 2.2) * 3.7) * spread;
    ctx.strokeStyle = `rgba(255,236,170,${0.5 - i * 0.014})`; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.stroke();
  }
  // light rays slanting into the water
  ctx.fillStyle = 'rgba(255,255,230,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 480 + i * 190 + Math.sin(t * 0.4 + i) * 14;
    ctx.beginPath(); ctx.moveTo(x, 322); ctx.lineTo(x + 54, 322);
    ctx.lineTo(x + 150, 692); ctx.lineTo(x + 66, 692); ctx.fill();
  }
  // underwater silhouettes cruising at depth (the pond is alive)
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? -1 : 1;
    const speed = 14 + i * 4;
    const span = 1560;
    let x = ((i * 331 + t * speed * dir) % span + span) % span - 140;
    const y = 428 + (i % 3) * 84 + Math.sin(t * 1.3 + i * 2.1) * 9;
    drawShadow(ctx, x, y, 30 + (i % 3) * 13, 0.16 + (i % 3) * 0.05);
    if (dir < 0) { // flip the tail for leftward swimmers
      ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.translate(-x, -y);
      drawShadow(ctx, x, y, 30 + (i % 3) * 13, 0.1); ctx.restore();
    }
  }
  // sparkle rows
  for (let row = 0; row < 7; row++) {
    const y = 352 + row * 48;
    ctx.strokeStyle = `rgba(255,255,255,${0.34 - row * 0.03})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = -40; x < 1300; x += 92) {
      const xx = x + ((row * 47 + t * (16 + row * 5)) % 92);
      ctx.moveTo(xx, y + Math.sin(t * 2 + x) * 2); ctx.lineTo(xx + 34, y + Math.sin(t * 2 + x) * 2);
    }
    ctx.stroke();
  }
  // reeds along the far bank + beside the dock, swaying
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 356 + i * 36 + ((i * 53) % 17);
    const h = 34 + ((i * 29) % 30);
    const sway = Math.sin(t * 1.6 + i * 1.7) * 5;
    ctx.strokeStyle = i % 3 ? '#2e9e5b' : '#1f7a4d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 330);
    ctx.quadraticCurveTo(x + sway * 0.4, 330 - h * 0.6, x + sway, 330 - h); ctx.stroke();
    if (i % 4 === 0) { ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.ellipse(x + sway, 330 - h - 7, 4.5, 11, sway * 0.02, 0, 7); ctx.fill(); }
  }
  for (const x of [516, 534, 552]) { // dock-side reeds
    const sway = Math.sin(t * 1.8 + x) * 6;
    ctx.strokeStyle = '#1f7a4d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 668);
    ctx.quadraticCurveTo(x + sway * 0.4, 596, x + sway, 538); ctx.stroke();
    ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.ellipse(x + sway, 528, 5, 13, sway * 0.02, 0, 7); ctx.fill();
  }
  // lily pads drift at every spot (densest at the pond), lotus at the pond
  const pads = state.spot === 0
    ? [[560, 420, 30], [860, 600, 38], [1120, 440, 26], [700, 660, 30], [980, 520, 24]]
    : [[604, 646, 26], [1150, 618, 30], [742, 392, 20]];
  for (const [px, py, r] of pads) {
    const x = px + Math.sin(t * 0.7 + px) * 5, y = py + Math.cos(t * 0.9 + py) * 3;
    ctx.fillStyle = 'rgba(4,60,74,0.25)';
    ctx.beginPath(); ctx.ellipse(x + 3, y + 5, r, r * 0.36, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2e9e5b'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.4, 6.6); ctx.fill();
    ctx.strokeStyle = '#1f7a4d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.62, r * 0.22, 0, 0.4, 6.6); ctx.stroke();
    if (state.spot === 0) {
      ctx.fillStyle = '#f28bb4'; ctx.beginPath(); ctx.arc(x + 8, y - 7, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x + 8, y - 7, 3.5, 0, 7); ctx.fill();
    }
  }
  if (state.spot === 3) { // mangrove roots right
    ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(1150 + i * 24, 330);
      ctx.quadraticCurveTo(1130 + i * 26, 470, 1160 + i * 22, 610); ctx.stroke();
    }
    ctx.fillStyle = '#1f7a4d';
    for (const [x, y, r] of [[1170, 318, 56], [1240, 300, 66], [1108, 306, 44]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  if (state.spot === 2) { // river reeds + current arrows
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) {
      const x = 520 + i * 150 + Math.sin(t * 1.5 + i) * 8, y = 430 + (i % 3) * 80;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44, y); ctx.lineTo(x + 32, y - 9);
      ctx.moveTo(x + 44, y); ctx.lineTo(x + 32, y + 9); ctx.stroke();
    }
  }
  if (state.frenzyLeft > 0) { // boiling frenzy water
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 46; i++) {
      const x = 420 + ((i * 211 + ((i * i * 37) % 90)) % 820);
      const y = 392 + ((i * 173 + ((i * 61) % 70) + t * 90) % 268);
      ctx.beginPath(); ctx.arc(x, y, 2.5 + (i % 4), 0, 7); ctx.fill();
    }
  }
}

// Weather made visible, subordinate to readability: drifting leaves and
// expanding water ripples tuned per active weather. Sunny = a few slow
// petals + gentle gold rings; windy = leaves streaming sideways + elongated
// chop arcs racing downwind; drizzle = falling leaves, rain streaks over
// the water and many small rain rings. Deterministic in t, drawn under the
// fish, Mimi and every HUD panel.
export function drawWeatherFx(ctx, state, t) {
  const w = state.weather;
  // --- water ripples ---
  const rings = w === 'drizzle' ? 38 : w === 'windy' ? 24 : 16;
  ctx.lineCap = 'round';
  for (let i = 0; i < rings; i++) {
    const speed = w === 'drizzle' ? 1.5 : w === 'windy' ? 0.95 : 0.55;
    const ph = (t * speed + i * 0.371) % 1;
    const drift = w === 'windy' ? ph * 46 : 0;
    const x = 500 + ((i * 197 + 61) % 740) + drift;
    const y = 356 + ((i * 113 + 37) % 288);
    const rx = 7 + ph * (w === 'drizzle' ? 24 : w === 'windy' ? 48 : 34);
    const alpha = (1 - ph) * (w === 'drizzle' ? 0.55 : w === 'windy' ? 0.45 : 0.36);
    ctx.strokeStyle = w === 'sunny' ? `rgba(255,236,170,${alpha})` : `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (w === 'windy') ctx.ellipse(x, y, rx, rx * 0.26, 0, Math.PI * 1.08, Math.PI * 1.92);
    else ctx.ellipse(x, y, rx, rx * 0.32, 0, 0, 7);
    ctx.stroke();
    if (w === 'drizzle' && ph < 0.3) { // the raindrop splash at ring birth
      ctx.fillStyle = `rgba(255,255,255,${0.7 - ph * 2})`;
      ctx.beginPath(); ctx.arc(x, y - 3, 2.2, 0, 7); ctx.fill();
    }
  }
  // --- rain streaks over the water (the sky rain is drawn with the sky) ---
  if (w === 'drizzle') {
    ctx.strokeStyle = 'rgba(190,225,250,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const x = (i * 173 + t * 260) % 1300, y = 330 + ((i * 97 + t * 620) % 350);
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16);
    }
    ctx.stroke();
  }
  // --- leaves on the air ---
  const leaves = w === 'windy' ? 30 : w === 'drizzle' ? 9 : 13;
  const leafColors = ['#7ec850', '#a8d94e', '#f2c94c', '#e8873a', '#5dbb63'];
  for (let i = 0; i < leaves; i++) {
    let x, y;
    if (w === 'drizzle') { // sodden leaves dropping mostly straight down
      x = 60 + ((i * 211 + t * 34) % 1180) + Math.sin(t * 2.2 + i * 2.4) * 16;
      y = 84 + ((i * 149 + t * 78) % 540);
    } else { // sunny drift, or a proper stream when windy
      const speed = w === 'windy' ? 205 : 30;
      x = ((i * 173 + t * speed) % 1440) - 80;
      y = 96 + ((i * 89) % 430) + Math.sin(t * (w === 'windy' ? 3.4 : 1.6) + i * 1.9) * (w === 'windy' ? 20 : 13);
    }
    const s = (w === 'windy' ? 8.5 : 7) + (i % 3) * 1.6;
    ctx.save(); ctx.translate(x, y);
    ctx.rotate(t * (1.1 + (i % 3) * 0.7) * (w === 'windy' ? 2.2 : 1) + i * 1.7);
    ctx.globalAlpha = w === 'drizzle' ? 0.55 : 0.8;
    ctx.fillStyle = leafColors[i % leafColors.length];
    ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.42, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(31,122,77,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function drawDock(ctx, t, state) {
  // posts + planks Mimi fishes from
  ctx.fillStyle = '#6d4525';
  for (const x of [70, 200, 330, 440]) ctx.fillRect(x, 560, 18, 130);
  ctx.fillStyle = '#a9743f'; roundRect(ctx, 30, 540, 470, 30, 8); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#5d3a1e'; ctx.stroke();
  ctx.strokeStyle = 'rgba(93,58,30,0.65)'; ctx.lineWidth = 2;
  for (let x = 78; x < 500; x += 48) { ctx.beginPath(); ctx.moveTo(x, 542); ctx.lineTo(x, 568); ctx.stroke(); }
  // stall stock crates + bucket beside Mimi
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = ['#e4572e', '#2477c9', '#2e9e5b'][i];
    roundRect(ctx, 52 + i * 8, 492 - i * 30, 74, 30, 5); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  }
  text(ctx, 'STALL', 92, 478, 13, '#ffffff', 'center', 900);
  ctx.fillStyle = '#c9336b';
  ctx.beginPath(); ctx.moveTo(366, 500); ctx.lineTo(416, 500); ctx.lineTo(408, 542); ctx.lineTo(374, 542); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  ctx.strokeStyle = '#0b3b4a'; ctx.beginPath(); ctx.arc(391, 500, 25, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#7fd4f2'; ctx.beginPath(); ctx.ellipse(391, 502, 23, 6, 0, 0, 7); ctx.fill();
  // catch basket: today's fish piled where everyone can count them
  const stock = state ? state.stock : 0;
  ctx.fillStyle = '#b97a26';
  ctx.beginPath(); ctx.moveTo(428, 496); ctx.lineTo(496, 496); ctx.lineTo(488, 542); ctx.lineTo(436, 542); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#5d3a1e'; ctx.stroke();
  ctx.strokeStyle = 'rgba(93,58,30,0.7)'; ctx.lineWidth = 2;
  for (const yy of [508, 520, 532]) { ctx.beginPath(); ctx.moveTo(432, yy); ctx.lineTo(492, yy); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(440 + i * 12, 496); ctx.lineTo(444 + i * 10, 542); ctx.stroke(); }
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(462, 496, 30, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  const pile = Math.min(stock, 6);
  const pileColors = ['#8a6f4d', '#5d8a4d', '#c9853a', '#7a9e8a', '#a85d3a', '#6d8aa8'];
  for (let i = 0; i < pile; i++) {
    const fx = 442 + (i % 3) * 20, fy = 492 - Math.floor(i / 3) * 13 + Math.sin(t * 5 + i * 2) * 1.6;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate((i % 2 ? -1 : 1) * 0.5);
    ctx.fillStyle = pileColors[i];
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(-25, -8); ctx.lineTo(-25, 8); ctx.fill();
    ctx.fillStyle = '#12303c'; ctx.beginPath(); ctx.arc(10, -2, 2.4, 0, 7); ctx.fill();
    ctx.restore();
  }
  if (stock > 0) {
    roundRect(ctx, 428, 448, 68, 24, 12); ctx.fillStyle = '#0b3b4a'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#f2b13d'; ctx.stroke();
    text(ctx, `${stock} fish`, 462, 461, 14.5, '#ffd94d', 'center', 900);
  }
}

// Mimi: orange tabby in a market apron + headscarf, holding the rod. Returns rod tip.
// At fight peak (strain -> 1) the pose sells the reel: whole body leaning
// hard away from the water, feet braced, ears flattened, teeth gritted, and
// a puffed-up tail gone stiff and straight behind her, trembling.
export function drawMimi(ctx, x, y, t, rodBend, reeling, strain = 0) {
  const bob = Math.sin(t * 2.4) * 2 * (1 - strain * 0.7);
  const p = Math.max(0, Math.min(1, (strain - 0.45) / 0.55)); // peak-pose blend
  const tremble = Math.sin(t * 34) * 2.2 * p;
  ctx.save(); ctx.translate(x - 10 * p, y + bob);
  // leaning back against a strong fish: whole body rocks away from the water
  ctx.translate(0, 24); ctx.rotate(-(strain * 0.04 + p * 0.105)); ctx.translate(0, -24);
  // tail: relaxed curl -> stiff, puffed, straight back with spiked fur
  const tailCx = -86 - 22 * p, tailCy = -6 + Math.sin(t * 3) * 8 * (1 - p) + 10 * p;
  const tailEx = -92 - 38 * p + tremble, tailEy = -52 + Math.sin(t * 3.4) * 10 * (1 - p) + 46 * p;
  ctx.strokeStyle = '#e8873a'; ctx.lineWidth = 15 + 8 * p; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, 6);
  ctx.quadraticCurveTo(tailCx, tailCy, tailEx, tailEy); ctx.stroke();
  if (p > 0.15) { // fur spikes along the puffed tail + dark bands
    ctx.fillStyle = '#e8873a';
    for (let i = 1; i <= 5; i++) {
      const u = i / 6, iu = 1 - u;
      const qx = iu * iu * -34 + 2 * iu * u * tailCx + u * u * tailEx;
      const qy = iu * iu * 6 + 2 * iu * u * tailCy + u * u * tailEy;
      const spike = (7 + 9 * p) * (i % 2 ? 1 : 0.7);
      ctx.beginPath();
      ctx.moveTo(qx - 5, qy - 4); ctx.lineTo(qx - 2, qy - spike - 8); ctx.lineTo(qx + 6, qy - 5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(qx - 5, qy + 5); ctx.lineTo(qx - 1, qy + spike + 6); ctx.lineTo(qx + 6, qy + 4);
      ctx.fill();
    }
    ctx.strokeStyle = '#c25e1e'; ctx.lineWidth = 6;
    for (const u of [0.45, 0.68, 0.88]) {
      const iu = 1 - u;
      const qx = iu * iu * -34 + 2 * iu * u * tailCx + u * u * tailEx;
      const qy = iu * iu * 6 + 2 * iu * u * tailCy + u * u * tailEy;
      ctx.beginPath(); ctx.moveTo(qx, qy - 10 - 4 * p); ctx.lineTo(qx + 3, qy + 10 + 4 * p); ctx.stroke();
    }
  }
  ctx.strokeStyle = '#c25e1e'; ctx.lineWidth = 15 + 8 * p;
  ctx.beginPath(); ctx.moveTo(tailEx + 2, tailEy + 12 - 14 * p); ctx.lineTo(tailEx, tailEy - 2); ctx.stroke();
  // body (sitting)
  ctx.fillStyle = '#f59a44';
  ctx.beginPath(); ctx.ellipse(0, -26, 46, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.ellipse(8, -14, 27, 36, 0, 0, 7); ctx.fill();
  // apron
  ctx.fillStyle = '#2e9e5b';
  ctx.beginPath(); ctx.moveTo(-24, -52); ctx.lineTo(34, -52); ctx.lineTo(42, 16); ctx.lineTo(-30, 16); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-24, -52, 58, 8);
  ctx.fillStyle = '#1f7a4d'; roundRect(ctx, -6, -18, 30, 22, 4); ctx.fill();
  text(ctx, 'M', 9, -6, 16, '#ffffff', 'center', 900);
  // stripes
  ctx.strokeStyle = '#c25e1e'; ctx.lineWidth = 5;
  for (const yy of [-62, -48]) { ctx.beginPath(); ctx.moveTo(-42, yy); ctx.lineTo(-26, yy + 4); ctx.stroke(); }
  // feet: braced apart at fight peak, front foot dug in toward the water
  ctx.strokeStyle = '#f59a44'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(16, 2); ctx.lineTo(30 + 18 * p, 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-18 - 14 * p, 22); ctx.stroke();
  ctx.fillStyle = '#f59a44';
  ctx.beginPath(); ctx.ellipse(30 + 18 * p, 22, 24, 12, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-18 - 14 * p, 24, 24, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath(); ctx.ellipse(44 + 18 * p, 22, 12, 9, 0, 0, 7); ctx.fill();
  // head
  ctx.fillStyle = '#f59a44'; ctx.beginPath(); ctx.arc(6, -104, 42, 0, 7); ctx.fill();
  // ears: flattening back as the strain peaks
  for (const [ex, flip] of [[-26, -1], [38, 1]]) {
    ctx.fillStyle = '#f59a44';
    ctx.beginPath(); ctx.moveTo(ex, -128);
    ctx.lineTo(ex + flip * (8 + 16 * p), -168 + 26 * p); ctx.lineTo(ex + flip * 30, -136); ctx.fill();
    ctx.fillStyle = '#f6b8c9';
    ctx.beginPath(); ctx.moveTo(ex + flip * 6, -132);
    ctx.lineTo(ex + flip * (10 + 12 * p), -154 + 20 * p); ctx.lineTo(ex + flip * 22, -136); ctx.fill();
  }
  // headscarf
  ctx.fillStyle = '#c9336b';
  ctx.beginPath(); ctx.arc(6, -112, 43, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-37, -112); ctx.quadraticCurveTo(6, -142, 49, -112);
  ctx.quadraticCurveTo(6, -124, -37, -112); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(44, -126, 9, 0, 7); ctx.fill();
  // face
  ctx.fillStyle = '#fff3e0'; ctx.beginPath(); ctx.ellipse(14, -88, 24, 17, 0, 0, 7); ctx.fill();
  if (strain > 0.45) { // determined brows + flying sweat drops
    ctx.strokeStyle = '#7a3a10'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -120); ctx.lineTo(3, -110); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, -120); ctx.lineTo(19, -110); ctx.stroke();
    ctx.fillStyle = '#7fd4f2';
    for (let i = 0; i < 6; i++) {
      const ph = (t * 1.9 + i * 0.19) % 1;
      const dx = -36 - ph * 34 + (i % 2) * 104, dy = -130 - Math.sin(ph * Math.PI) * 30 + ph * 20;
      ctx.beginPath(); ctx.ellipse(dx, dy, 4.5, 7, dx < 0 ? -0.5 : 0.5, 0, 7); ctx.fill();
    }
  }
  ctx.fillStyle = '#12303c';
  ctx.beginPath(); ctx.arc(-6, -106, 5.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(28, -106, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-4, -108, 2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(30, -108, 2, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9336b';
  ctx.beginPath(); ctx.moveTo(8, -94); ctx.lineTo(18, -94); ctx.lineTo(13, -87); ctx.fill();
  if (p > 0.35) { // gritted teeth at fight peak instead of the smile
    ctx.fillStyle = '#ffffff'; roundRect(ctx, 0, -84, 27, 11, 4); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#12303c';
    roundRect(ctx, 0, -84, 27, 11, 4); ctx.stroke();
    ctx.lineWidth = 1.8;
    for (const tx of [7, 13.5, 20]) { ctx.beginPath(); ctx.moveTo(tx, -84); ctx.lineTo(tx, -73); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -78.5); ctx.lineTo(27, -78.5); ctx.stroke();
  } else {
    ctx.strokeStyle = '#12303c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(7, -86, 7, 0.2, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, -86, 7, 0.7, 2.9); ctx.stroke();
  }
  // whiskers + blush
  ctx.strokeStyle = 'rgba(18,48,60,0.7)'; ctx.lineWidth = 2;
  for (const dy of [-4, 2]) {
    ctx.beginPath(); ctx.moveTo(-16, -92 + dy); ctx.lineTo(-44, -96 + dy * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -92 + dy); ctx.lineTo(64, -96 + dy * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(242,139,180,0.65)';
  ctx.beginPath(); ctx.arc(-20, -92, 8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(42, -92, 8, 0, 7); ctx.fill();
  // arms to rod grip: elbows drop and paws clench as the strain peaks,
  // the whole grip trembling while she reels
  const gripX = 74 + tremble, gripY = -58 + (reeling ? Math.sin(t * 22) * 3 : 0) + tremble * 0.6;
  ctx.strokeStyle = '#f59a44'; ctx.lineWidth = 17 + 3 * p; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -48);
  ctx.quadraticCurveTo(52, -34 + 14 * p, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -30);
  ctx.quadraticCurveTo(40, -12 + 12 * p, gripX - 14, gripY + 16); ctx.stroke();
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath(); ctx.arc(gripX, gripY, 11 + 2 * p, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 14, gripY + 16, 10 + 2 * p, 0, 7); ctx.fill();
  if (p > 0.3) { // clenched paw lines on the grip
    ctx.strokeStyle = '#c25e1e'; ctx.lineWidth = 2.2;
    for (const dx of [-5, 0, 5]) {
      ctx.beginPath(); ctx.moveTo(gripX + dx, gripY - 8); ctx.lineTo(gripX + dx, gripY + 2); ctx.stroke();
    }
  }
  ctx.restore();
  // rod (drawn untranslated so the tip is exact): bend pulls the tip toward the fish
  const baseX = x + 56, baseY = y - 42 + bob;
  const tipX = x + 252 - rodBend * 66, tipY = y - 196 + rodBend * 58;
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(x + 168, y - 168 + rodBend * 26, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = '#a9743f'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(baseX + 26, baseY - 26);
  ctx.quadraticCurveTo(x + 176, y - 162 + rodBend * 26, tipX, tipY); ctx.stroke();
  // reel, with a spinning crank handle while she reels at fight peak
  if (reeling && strain > 0.4) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(baseX + 16, baseY - 8, 24, t * 9, t * 9 + 3.6); ctx.stroke();
    const ca = t * 18;
    ctx.strokeStyle = '#0b3b4a'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(baseX + 16, baseY - 8);
    ctx.lineTo(baseX + 16 + Math.cos(ca) * 21, baseY - 8 + Math.sin(ca) * 21); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(baseX + 16 + Math.cos(ca) * 23, baseY - 8 + Math.sin(ca) * 23, 6.5, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  }
  ctx.fillStyle = '#2477c9'; ctx.beginPath(); ctx.arc(baseX + 16, baseY - 8, 13, 0, 7); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#0b3b4a'; ctx.stroke();
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(baseX + 16, baseY - 8, 5, 0, 7); ctx.fill();
  return { tipX, tipY };
}

// A fish that looks like its species: shape, pattern, fins, whiskers, crown for the Raja.
export function drawFish(ctx, sp, x, y, size, flip, t, opts = {}) {
  const s = size / 100;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
  ctx.rotate(Math.sin(t * 6 + x) * 0.06 + (opts.tilt || 0));
  const wig = Math.sin(t * 10 + x * 0.05) * 7;
  const deep = sp.shape === 'deep' ? 1.16 : sp.shape === 'round' ? 1.02 : sp.shape === 'flat' ? 0.66 : 0.78;
  const long = sp.shape === 'eel' ? 1.5 : sp.shape === 'slim' ? 1.22 : 1;
  const veil = sp.pattern === 'veil';
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-52 * long, 0);
  ctx.quadraticCurveTo(-84 * long, -30 * deep + wig, -92 * long, veil ? -46 : -30);
  ctx.quadraticCurveTo(-74 * long, wig * 0.4, -92 * long, veil ? 46 : 30);
  ctx.quadraticCurveTo(-84 * long, 30 * deep + wig, -52 * long, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-30, -24 * deep); ctx.quadraticCurveTo(0, -44 * deep, 32, -22 * deep);
  ctx.quadraticCurveTo(0, -29 * deep, -30, -24 * deep); ctx.fill();
  // body
  const bodyGrad = ctx.createLinearGradient(0, -34 * deep, 0, 34 * deep);
  bodyGrad.addColorStop(0, sp.body); bodyGrad.addColorStop(0.62, sp.body); bodyGrad.addColorStop(1, sp.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(58 * long, 0);
  ctx.quadraticCurveTo(30, -36 * deep, -18, -30 * deep);
  ctx.quadraticCurveTo(-56 * long, -16, -56 * long, 0);
  ctx.quadraticCurveTo(-56 * long, 16, -18, 30 * deep);
  ctx.quadraticCurveTo(30, 36 * deep, 58 * long, 0);
  ctx.fill();
  ctx.lineWidth = 3 / s * 0.9; ctx.strokeStyle = 'rgba(11,59,74,0.55)'; ctx.stroke();
  // patterns, clipped to body
  ctx.save(); ctx.clip();
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(11,59,74,0.4)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-38 + i * 19, -40 * deep, 8, 80 * deep);
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(11,59,74,0.45)';
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(-44 + ((i * 29) % 92), -24 + ((i * 37) % 48), 4.5, 0, 7); ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(-40 + i * 17 + (r % 2) * 8, -22 + r * 15, 10, 0.2, 2.9); ctx.stroke();
    }
  } else if (sp.pattern === 'koi') {
    ctx.fillStyle = '#e4572e';
    for (const [px, py, r] of [[18, -14, 17], [-16, 8, 14], [38, 12, 10], [-40, -12, 9]]) {
      ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
    }
  } else if (sp.pattern === 'shine') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(2, -16 * deep, 46 * long, 9, -0.08, 0, 7); ctx.fill();
  } else if (sp.pattern === 'crown') {
    ctx.strokeStyle = 'rgba(255,244,200,0.8)'; ctx.lineWidth = 3;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(-42 + i * 18 + (r % 2) * 9, -24 + r * 16, 11, 0.2, 2.9); ctx.stroke();
    }
  }
  ctx.restore();
  // pectoral fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(16, 10);
  ctx.quadraticCurveTo(0, 28 * deep + wig * 0.5, 24, 24 * deep);
  ctx.quadraticCurveTo(28, 16, 16, 10); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(11,59,74,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(30 * long, 0, 20 * deep, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(40 * long, -9 * deep, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#12303c'; ctx.beginPath(); ctx.arc(42 * long, -9 * deep, 4.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(43.5 * long, -11 * deep, 1.7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#12303c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(54 * long, 4, 7, 2.4, 4.4); ctx.stroke();
  // whiskers for catfish kinds
  if (['lele', 'baung', 'patin'].includes(sp.id)) {
    ctx.strokeStyle = 'rgba(18,48,60,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dy of [-3, 5]) {
      ctx.beginPath(); ctx.moveTo(52 * long, dy);
      ctx.quadraticCurveTo(76 * long, dy + 8, 92 * long, dy + 2 + wig * 0.4); ctx.stroke();
    }
  }
  if (sp.pattern === 'crown') { // the Raja's golden crown
    ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#b97a26'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(20, -30 * deep); ctx.lineTo(23, -46 * deep); ctx.lineTo(32, -36 * deep);
    ctx.lineTo(40, -50 * deep); ctx.lineTo(48, -36 * deep); ctx.lineTo(56, -45 * deep);
    ctx.lineTo(56, -29 * deep); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9336b'; ctx.beginPath(); ctx.arc(39, -35 * deep, 4, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function drawShadow(ctx, x, y, size, alpha = 0.4) {
  ctx.save();
  ctx.fillStyle = `rgba(4,60,74,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, size, size * 0.3, 0, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - size, y); ctx.lineTo(x - size * 1.45, y - size * 0.34);
  ctx.lineTo(x - size * 1.45, y + size * 0.34); ctx.fill();
  ctx.restore();
}

// Mimi talks during the fight: short, readable, tail pointing at her head.
export function drawSpeechBubble(ctx, str, cx, cy, tailX, tailY, size = 17) {
  ctx.font = `900 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const w = ctx.measureText(str).width + 30, h = size + 24;
  ctx.save();
  ctx.shadowColor = 'rgba(6,50,66,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath();
  ctx.moveTo(cx + w / 2 - 16, cy + h / 2 - 2);
  ctx.lineTo(tailX, tailY); ctx.lineTo(cx + w / 2 - 38, cy + h / 2 - 2);
  ctx.fill();
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 2.5; ctx.strokeStyle = '#0b3b4a';
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 16); ctx.stroke();
  ctx.restore();
  text(ctx, str, cx, cy + 1, size, '#0b3b4a', 'center', 900);
}

export function drawSplash(ctx, x, y, t, big = false) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const r = big ? 46 : 28;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(0, 0, r + i * 20 + Math.sin(t * 6 + i) * 4, (r + i * 20) * 0.3, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < (big ? 16 : 9); i++) {
    const a = (i / 16) * Math.PI - Math.PI;
    const d = (big ? 62 : 40) * (0.6 + ((i * 37) % 10) / 16);
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d * 0.75 - Math.abs(Math.sin(t * 9 + i)) * 14, 3.6, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

// Big leaping-fish splash: wide foam rings, a crown of droplets arcing high
// off the waterline, and foam blobs at the base. Deterministic in t so a
// frozen screenshot frame and live play draw the same splash.
export function drawBigSplash(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.lineWidth = 5 - i * 0.8;
    const r = 74 + i * 42 + Math.sin(t * 7 + i * 1.7) * 6;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.27, 0, 0, 7); ctx.stroke();
  }
  // foam base
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 15; i++) {
    const fx = -118 + i * 17 + ((i * 29) % 9);
    const fr = 9 + ((i * 37) % 11);
    ctx.beginPath(); ctx.ellipse(fx, 2 - ((i * 23) % 7), fr, fr * 0.42, 0, 0, 7); ctx.fill();
  }
  // crown droplets: two arcs, tall in the middle, falling at the edges
  for (let i = 0; i < 34; i++) {
    const u = i / 33;
    const dx = (u - 0.5) * 300;
    const lift = Math.sin(u * Math.PI) * 118 + ((i * 41) % 26);
    const bob = Math.sin(t * 9 + i * 2.3) * 5;
    ctx.fillStyle = i % 3 ? '#ffffff' : '#bfeaff';
    ctx.beginPath(); ctx.arc(dx, -lift + bob, 3.4 + ((i * 31) % 4), 0, 7); ctx.fill();
  }
  // spray streaks
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const u = i / 8, dx = (u - 0.5) * 240;
    const lift = Math.sin(u * Math.PI) * 92 + 18;
    ctx.beginPath(); ctx.moveTo(dx * 0.82, -6);
    ctx.quadraticCurveTo(dx, -lift * 0.7, dx * 1.12, -lift); ctx.stroke();
  }
  ctx.restore();
}
