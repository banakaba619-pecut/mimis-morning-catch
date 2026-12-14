// Full-screen panels: title, log book, gear shop, help, landed card, day ledger.
import { panel, roundRect, text, drawFish, drawMimi } from './scene-art.js';
import { SPECIES, RARITY_NAMES, RARITY_COLORS } from './species-data.js';
import { GEAR, DIFFICULTIES, STOCK_GOAL, DAY_WORTH_GOAL, SEASON_DAYS, SEASON_WORTH_GOAL, DERBY_TARGET_KG } from './world-data.js';
import { dayVerdict, seasonTotal } from './game-state.js';

function dim(ctx) { ctx.fillStyle = 'rgba(6,42,54,0.55)'; ctx.fillRect(0, 0, 1280, 800); }

export function drawTitle(ctx, state, hits, t) {
  dim(ctx);
  panel(ctx, 290, 92, 700, 560, 'rgba(255,250,235,0.97)');
  text(ctx, "MIMI'S", 640, 152, 54, '#c9336b', 'center', 900);
  text(ctx, 'MORNING CATCH', 640, 208, 58, '#0b3b4a', 'center', 900);
  text(ctx, 'Mimi the market cat fishes at dawn to stock her stall.', 640, 250, 20, '#33555f', 'center', 700);
  text(ctx, `Catch ${STOCK_GOAL} fish, fill vendor quests, chase ${DAY_WORTH_GOAL}g of day-worth!`, 640, 280, 20, '#1f7a4d', 'center', 900);
  drawMimi(ctx, 430, 478, t, 0.25, false);
  const showFish = [SPECIES[2], SPECIES[7], SPECIES[24]];
  showFish.forEach((sp, i) => drawFish(ctx, sp, 648 + i * 104, 398 + (i % 2) * 62, i === 2 ? 116 : 88, 1, t));
  text(ctx, '1 cat · 24 species + 1 boss · 4 spots · 4 times · 12 gear · 3 quests', 640, 502, 18, '#7a4a21', 'center', 900);
  text(ctx, `${SEASON_DAYS}-day season · derby heaviest fish ${DERBY_TARGET_KG.toFixed(2)}kg · frenzy rare x3`, 640, 528, 18, '#7a3b8f', 'center', 900);
  DIFFICULTIES.forEach((d, i) => {
    const x = 350 + i * 200, y = 540;
    const active = state.difficultyIndex === i;
    roundRect(ctx, x, y, 180, 64, 14);
    ctx.fillStyle = active ? '#0b3b4a' : '#eef6f2'; ctx.fill();
    ctx.lineWidth = active ? 4 : 2; ctx.strokeStyle = active ? '#f2b13d' : '#b9cfc9'; ctx.stroke();
    text(ctx, d.name, x + 90, y + 22, 19, active ? '#ffd94d' : '#0b3b4a', 'center', 900);
    text(ctx, d.note, x + 90, y + 46, 12.5, active ? '#ffffff' : '#33555f', 'center', 700);
    hits.push({ x, y, w: 180, h: 64, action: `difficulty:${i}` });
  });
  text(ctx, 'ENTER / click to start fishing', 640, 632, 18, '#c9336b', 'center', 900);
}

export function drawLogBook(ctx, state, hits, t) {
  dim(ctx);
  panel(ctx, 90, 56, 1100, 688, 'rgba(255,250,235,0.98)');
  const found = SPECIES.filter((s) => state.log[s.id]).length;
  text(ctx, 'FISH LOG BOOK', 124, 96, 32, '#0b3b4a', 'left', 900);
  text(ctx, `${found}/25 species · ${state.catches} fish all-time · day ${state.day}/${SEASON_DAYS} worth ${state.dayWorth}g · season ${seasonTotal(state)}g`, 1156, 96, 18, '#1f7a4d', 'right', 900);
  SPECIES.forEach((sp, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const x = 118 + col * 212, y = 124 + row * 112;
    const entry = state.log[sp.id];
    roundRect(ctx, x, y, 196, 100, 12);
    ctx.fillStyle = entry ? '#ffffff' : '#e3ecea'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = RARITY_COLORS[sp.rarity]; ctx.stroke();
    if (entry) {
      drawFish(ctx, sp, x + 98, y + 34, sp.shape === 'eel' ? 56 : 68, 1, t + i);
      text(ctx, sp.name, x + 98, y + 72, 17, '#0b3b4a', 'center', 900);
      text(ctx, `x${entry.count} · best ${entry.bestKg.toFixed(2)}kg`, x + 98, y + 90, 13.5, '#33555f', 'center', 800);
    } else {
      ctx.save(); ctx.globalAlpha = 0.5;
      drawFish(ctx, { ...sp, body: '#9db4ba', belly: '#c3d2d6', fin: '#8aa3ab', pattern: 'plain' },
        x + 98, y + 34, sp.shape === 'eel' ? 56 : 68, 1, 0);
      ctx.restore();
      text(ctx, '???', x + 98, y + 72, 17, '#7a8b99', 'center', 900);
      text(ctx, RARITY_NAMES[sp.rarity], x + 98, y + 90, 13, RARITY_COLORS[sp.rarity], 'center', 900);
    }
  });
  text(ctx, 'L / ESC to close · rare fish surface in a sambal FRENZY', 640, 724, 16, '#33555f', 'center', 800);
  hits.push({ x: 90, y: 56, w: 1100, h: 688, action: 'close-panel' });
}

export function drawShop(ctx, state, hits) {
  dim(ctx);
  panel(ctx, 150, 66, 980, 668, 'rgba(255,250,235,0.98)');
  text(ctx, "PAK HAJI'S TACKLE SHOP", 184, 108, 32, '#0b3b4a', 'left', 900);
  text(ctx, `${state.gold} GOLD`, 1096, 108, 26, '#b97a26', 'right', 900);
  text(ctx, 'Gear changes the cast: distance, sweet zone, bite speed, rare chance.', 184, 140, 17, '#33555f', 'left', 700);
  GEAR.forEach((cat, ci) => {
    const y = 166 + ci * 128;
    text(ctx, cat.name.toUpperCase(), 184, y + 24, 19, '#c9336b', 'left', 900);
    cat.tiers.forEach((tier, ti) => {
      const x = 300 + ti * 268;
      const owned = state.gearTier[cat.id] >= ti;
      const current = state.gearTier[cat.id] === ti;
      const next = state.gearTier[cat.id] === ti - 1;
      const afford = state.gold >= tier.cost;
      roundRect(ctx, x, y, 252, 108, 14);
      ctx.fillStyle = current ? '#d9f2df' : next && afford ? '#fff6df' : '#eef2f0'; ctx.fill();
      ctx.lineWidth = current ? 4 : 2;
      ctx.strokeStyle = current ? '#2e9e5b' : next ? '#e8a81c' : '#b9cfc9'; ctx.stroke();
      text(ctx, tier.name, x + 126, y + 26, 19, '#0b3b4a', 'center', 900);
      text(ctx, tier.note, x + 126, y + 52, 14.5, '#33555f', 'center', 700);
      const tag = current ? 'EQUIPPED' : owned ? 'OWNED' : next ? `BUY ${tier.cost}g` : `LOCKED ${tier.cost}g`;
      text(ctx, tag, x + 126, y + 84, 17, current ? '#1f7a4d' : next && afford ? '#b97a26' : '#7a8b99', 'center', 900);
      if (next) hits.push({ x, y, w: 252, h: 108, action: `buy:${cat.id}` });
    });
  });
  text(ctx, 'B / ESC to close · click a highlighted tier to buy', 640, 706, 16, '#33555f', 'center', 800);
}

export function drawHelp(ctx, hits) {
  dim(ctx);
  panel(ctx, 240, 86, 800, 628, 'rgba(255,250,235,0.98)');
  text(ctx, 'HOW TO FISH', 640, 132, 36, '#0b3b4a', 'center', 900);
  const lines = [
    ['1 CAST', 'Hold SPACE to charge, release in the green = PERFECT (+2 Heat, farther cast).'],
    ['2 READ', 'Shadow size = fish size. Nibble dots show the rhythm. BITE! = press SPACE fast.'],
    ['3 FIGHT', 'Hold SPACE to reel in the GREEN sweet zone. RELEASE when it runs (red line).'],
    ['   ', 'Too much tension snaps the line. Too slack and it shakes free.'],
    ['4 PLAN', 'Keys 1-4 change spot. Forecast chips show bite % per spot, time and weather.'],
    ['5 SAMBAL', 'Perfect casts, hooks and green reels build Heat. 10 Heat = FRENZY 20s:'],
    ['   ', 'double bites, rare species x3, the Raja Gurame surfaces.'],
    ['6 QUESTS', 'The harbour quest board lists 3 vendor quests with x/y badges and bonuses.'],
    ['7 SEASON', `${SEASON_DAYS} market mornings per season: day-worth banks toward ${SEASON_WORTH_GOAL}g, then it rolls over.`],
    ['8 DERBY', `Land a fish heavier than ${DERBY_TARGET_KG.toFixed(2)}kg this season to win the heaviest-fish derby.`],
    ['KEYS', 'SPACE cast/hook/reel · 1-4 spot · B shop · L log · H help · P pause · M mute'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 182 + i * 46;
    text(ctx, head, 300, y, 19, '#c9336b', 'left', 900);
    text(ctx, body, 420, y, 17.5, '#12303c', 'left', 700);
  });
  text(ctx, 'H / ESC to close', 640, 680, 16, '#33555f', 'center', 800);
  hits.push({ x: 240, y: 86, w: 800, h: 628, action: 'close-panel' });
}

export function drawLandedCard(ctx, state, t) {
  const landed = state.landed;
  if (!landed) return;
  const { sp, kg, value, gained, isRecord, finished } = landed;
  panel(ctx, 390, 196, 500, 330, 'rgba(255,250,235,0.97)');
  text(ctx, sp.id === 'raja' ? 'THE RAJA IS LANDED!' : 'CAUGHT!', 640, 232, 34, sp.id === 'raja' ? '#b97a26' : '#1f7a4d', 'center', 900);
  drawFish(ctx, sp, 640, 316, sp.id === 'raja' ? 210 : 170, 1, t);
  text(ctx, `${sp.name} — ${kg.toFixed(2)} kg`, 640, 392, 27, '#0b3b4a', 'center', 900);
  text(ctx, RARITY_NAMES[sp.rarity], 640, 422, 16, RARITY_COLORS[sp.rarity], 'center', 900);
  text(ctx, `+${value}g day-worth · +${gained} score${isRecord ? ' · NEW RECORD!' : ''}`, 640, 452, 19, '#33555f', 'center', 900);
  if (landed.derbyJustWon) {
    text(ctx, `DERBY WON — beats ${DERBY_TARGET_KG.toFixed(2)}kg!`, 640, 482, 19, '#7a3b8f', 'center', 900);
  } else if (finished.length) {
    text(ctx, `Quest done: ${finished[0].vendor} +${finished[0].bonus}g bonus!`, 640, 482, 18, '#c9336b', 'center', 900);
  } else if (landed.isHeaviest) {
    text(ctx, `Heaviest this season — derby target ${DERBY_TARGET_KG.toFixed(2)}kg`, 640, 482, 17, '#7a3b8f', 'center', 900);
  } else {
    text(ctx, `Stock ${state.stock}/${STOCK_GOAL} · caught ${state.dayCatches} today`, 640, 482, 17, '#33555f', 'center', 800);
  }
  text(ctx, 'SPACE to cast again', 640, 510, 15, '#7a8b99', 'center', 800);
}

export function drawDayEnd(ctx, state, hits) {
  dim(ctx);
  panel(ctx, 340, 110, 600, 560, 'rgba(255,250,235,0.98)');
  const verdict = dayVerdict(state);
  text(ctx, 'MARKET BELL!', 640, 164, 40, '#0b3b4a', 'center', 900);
  text(ctx, `Season ${state.season} · Day ${state.day}/${SEASON_DAYS} ledger — what the day was worth`, 640, 204, 19, '#33555f', 'center', 700);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < verdict.stars ? '#f2b13d' : '#d5dee2';
    ctx.save(); ctx.translate(580 + i * 60, 252); ctx.scale(1.6, 1.6);
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + (p * Math.PI) / 5, r = p % 2 ? 9 : 20;
      ctx[p ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  const rows = [
    [`Fish caught today`, `${state.dayCatches}`],
    [`Stall stock`, `${state.stock}/${STOCK_GOAL}`],
    [`Day-worth`, `${state.dayWorth}g / ${DAY_WORTH_GOAL}g`],
    [`Vendor quests done`, `${verdict.ordersDone}/3`],
    [`Season worth`, `${seasonTotal(state)}g / ${SEASON_WORTH_GOAL}g`],
    [`Frenzies this season`, `${state.frenzyCount}`],
    [`Derby heaviest`, state.heaviest ? `${state.heaviest.name} ${state.heaviest.kg.toFixed(2)}kg${state.derbyWon ? ' · WON' : ` / ${DERBY_TARGET_KG.toFixed(2)}kg`}` : 'none yet'],
    [`Gold in pocket`, `${state.gold}g`],
    [`Score`, `${state.score}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 298 + i * 37;
    text(ctx, label, 420, y, 20, '#33555f', 'left', 700);
    text(ctx, value, 860, y, 21, '#0b3b4a', 'right', 900);
  });
  text(ctx, state.day >= SEASON_DAYS ? 'ENTER to start a new season' : `ENTER for day ${state.day + 1}/${SEASON_DAYS}`, 640, 640, 19, '#c9336b', 'center', 900);
  hits.push({ x: 340, y: 110, w: 600, h: 560, action: 'next-day' });
}

export function drawPaused(ctx) {
  dim(ctx);
  panel(ctx, 470, 320, 340, 150);
  text(ctx, 'PAUSED', 640, 372, 38, '#0b3b4a', 'center', 900);
  text(ctx, 'P to resume · H for help', 640, 420, 17, '#33555f', 'center', 800);
}
