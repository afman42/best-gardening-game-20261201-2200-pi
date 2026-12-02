import { CROPS, CROP_KEYS, FESTIVAL_GOAL, SEASON_LENGTH, ready } from './garden-state.js';

const W = 1280;
const H = 720;
const C = { ink: '#243b35', cream: '#fbefcf', pale: '#f3dba9', gold: '#f2bd66', teal: '#6f9b88', deep: '#183a3b', soil: '#59483c', soilLight: '#765947', shadow: '#0b252699', panel: '#e8d4ae', paper: '#f6e8c9' };
const plotAt = (index) => ({ x: 274 + (index % 3) * 238, y: 139 + Math.floor(index / 3) * 208, w: 220, h: 194 });

export function drawGame(ctx, state, time = 0) {
  ctx.clearRect(0, 0, W, H);
  paintEvening(ctx, time);
  if (state.mode === 'title') return drawTitle(ctx, time);
  drawHeader(ctx, state, time);
  drawGardenBeds(ctx, state, time);
  drawSeedSatchel(ctx, state, time);
  drawFestivalBoard(ctx, state, time);
  drawToolShelf(ctx, state, time);
  drawToast(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state, time);
  if (state.mode === 'paused') drawOverlay(ctx, 'A quiet moment', 'Your garden is resting with you.', 'RESUME GARDEN', time);
  if (state.mode === 'won') drawSeasonEnd(ctx, state, true, time);
  if (state.mode === 'season-end') drawSeasonEnd(ctx, state, false, time);
}

function paintEvening(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#173b43'); sky.addColorStop(.52, '#456c66'); sky.addColorStop(1, '#d39b65');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // A pale harvest moon and a quiet scatter of stars.
  ctx.fillStyle = '#f4dca8'; ctx.globalAlpha = .84; ctx.beginPath(); ctx.arc(1111, 90, 29, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = .22; ctx.fillStyle = '#173b43'; ctx.beginPath(); ctx.arc(1122, 80, 27, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  for (let i = 0; i < 30; i++) {
    const x = ((i * 157 + 47) % 1260) + 10;
    const y = 22 + ((i * 71 + 19) % 154);
    const flicker = .28 + .56 * (0.5 + 0.5 * Math.sin(time / 540 + i * 1.9));
    ctx.globalAlpha = flicker; ctx.fillStyle = i % 3 === 0 ? '#ffe3a0' : '#f6efd5';
    ctx.beginPath(); ctx.arc(x, y, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#294d49'; ctx.beginPath(); ctx.moveTo(0, 247); ctx.quadraticCurveTo(185, 148, 376, 244); ctx.quadraticCurveTo(540, 321, 744, 222); ctx.quadraticCurveTo(934, 144, 1280, 245); ctx.lineTo(1280, 670); ctx.lineTo(0, 670); ctx.fill();
  ctx.fillStyle = '#355b51'; ctx.beginPath(); ctx.moveTo(0, 287); ctx.quadraticCurveTo(174, 229, 330, 292); ctx.quadraticCurveTo(518, 366, 714, 284); ctx.quadraticCurveTo(983, 205, 1280, 303); ctx.lineTo(1280, 700); ctx.lineTo(0, 700); ctx.fill();
  // Tiny cottage windows and distant garden lights.
  ctx.fillStyle = '#1c3c3b';
  rounded(ctx, 108, 243, 87, 71, 8); ctx.fill();
  ctx.fillStyle = '#edbd70'; rounded(ctx, 127, 260, 14, 21, 3); ctx.fill(); rounded(ctx, 157, 260, 14, 21, 3); ctx.fill();
  ctx.fillStyle = '#26433b';
  for (let i = 0; i < 14; i++) {
    const x = i * 97 + 13; const y = 291 + (i % 4) * 8;
    ctx.beginPath(); ctx.ellipse(x, y, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  const ground = ctx.createLinearGradient(0, 430, 0, 720);
  ground.addColorStop(0, '#6e8157'); ground.addColorStop(.48, '#5a7350'); ground.addColorStop(1, '#334c3d');
  ctx.fillStyle = ground; ctx.fillRect(0, 430, W, 290);
  // Dappled grass, fireflies and wandering golden seeds.
  for (let i = 0; i < 78; i++) {
    const x = (i * 173 + 29) % W; const y = 446 + ((i * 89) % 260);
    ctx.globalAlpha = .15 + ((i * 11) % 5) * .035; ctx.strokeStyle = i % 2 ? '#d7d18b' : '#203e38'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.quadraticCurveTo(x - 5, y - 1, x + (i % 9), y - 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const x = (i * 149 + 71) % 1260 + 10; const y = 450 + (i * 53) % 172 + Math.sin(time / 460 + i * 2) * 5;
    ctx.globalAlpha = .25 + .5 * (0.5 + .5 * Math.sin(time / 310 + i)); ctx.fillStyle = '#ffe8a3';
    ctx.shadowColor = '#ffd26b'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
  // Foreground fence rails frame the beds without obscuring them.
  ctx.fillStyle = '#a8784f'; ctx.globalAlpha = .78; ctx.fillRect(0, 125, W, 7); ctx.fillRect(0, 129, W, 2);
  for (let x = 12; x < W; x += 82) { rounded(ctx, x, 109, 13, 47, 5); ctx.fill(); ctx.fillRect(x + 4, 122, 4, 31); }
  ctx.globalAlpha = 1;
}

function drawHeader(ctx, state, time) {
  ctx.fillStyle = '#102c2dbb'; rounded(ctx, 17, 16, 1246, 91, 19); ctx.fill();
  drawLantern(ctx, 51, 59, 26, time);
  ctx.fillStyle = C.cream; ctx.font = '700 28px Georgia,serif'; ctx.fillText('Lantern & Loam', 89, 53);
  ctx.fillStyle = '#d8d3b1'; ctx.font = '12px system-ui,sans-serif'; ctx.fillText('A little garden for a brighter night', 91, 76);
  // Season calendar.
  ctx.fillStyle = '#234341'; rounded(ctx, 438, 31, 305, 58, 15); ctx.fill();
  ctx.fillStyle = '#d5dbc0'; ctx.font = '700 11px system-ui,sans-serif'; ctx.fillText('LANTERN SEASON', 455, 50);
  ctx.fillStyle = C.cream; ctx.font = '700 16px system-ui,sans-serif'; ctx.fillText(`DAY ${String(state.day).padStart(2, '0')} / ${SEASON_LENGTH}`, 455, 73);
  const dotsX = 576;
  for (let d = 1; d <= SEASON_LENGTH; d++) {
    const x = dotsX + (d - 1) * 12.8;
    ctx.fillStyle = d < state.day ? '#e6ad61' : d === state.day ? '#fff0c3' : '#597671';
    ctx.beginPath(); ctx.arc(x, 61, d === state.day ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
  }
  drawPill(ctx, 773, 34, 128, 49, 'COINS', `${state.coins} ✦`, '#eab968');
  drawPill(ctx, 911, 34, 144, 49, 'WATERING CAN', `${state.waterLeft} / ${state.maxWater}`, '#92c7c0');
  ctx.fillStyle = '#355653'; rounded(ctx, 1065, 31, 177, 58, 14); ctx.fill();
  ctx.fillStyle = '#d5dbc0'; ctx.font = '700 10px system-ui,sans-serif'; ctx.fillText('FESTIVAL FUND', 1080, 49);
  ctx.fillStyle = '#ffe7ae'; ctx.font = '700 14px system-ui,sans-serif'; ctx.fillText(`${Math.min(state.coins, FESTIVAL_GOAL)} / ${FESTIVAL_GOAL} ✦`, 1080, 73);
  ctx.fillStyle = '#789081'; rounded(ctx, 1179, 52, 45, 7, 4); ctx.fill();
  ctx.fillStyle = '#edbd68'; rounded(ctx, 1179, 52, 45 * Math.min(1, state.coins / FESTIVAL_GOAL), 7, 4); ctx.fill();
}

function drawPill(ctx, x, y, w, h, title, value, color) {
  ctx.fillStyle = '#294845'; rounded(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = '#d5dbc0'; ctx.font = '700 9px system-ui,sans-serif'; ctx.fillText(title, x + 13, y + 17);
  ctx.fillStyle = color; ctx.font = '700 15px system-ui,sans-serif'; ctx.fillText(value, x + 13, y + 38);
}

function drawGardenBeds(ctx, state, time) {
  for (let i = 0; i < state.beds.length; i++) {
    const b = state.beds[i]; const r = plotAt(i); const hover = state.pointerBed === i;
    ctx.save();
    ctx.shadowColor = hover ? '#f5d89599' : '#14292588'; ctx.shadowBlur = hover ? 17 : 10; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#755039'; rounded(ctx, r.x, r.y, r.w, r.h, 17); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#bd9160'; rounded(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 15); ctx.fill();
    ctx.fillStyle = '#d5a875'; rounded(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 13); ctx.fill();
    ctx.fillStyle = '#70513b'; rounded(ctx, r.x + 11, r.y + 39, r.w - 22, r.h - 50, 11); ctx.fill();
    const soil = ctx.createLinearGradient(0, r.y + 42, 0, r.y + r.h - 10);
    soil.addColorStop(0, b.moisture > 0 ? '#604d3c' : '#775944'); soil.addColorStop(1, b.moisture > 0 ? '#463d34' : '#5b4738');
    ctx.fillStyle = soil; rounded(ctx, r.x + 14, r.y + 43, r.w - 28, r.h - 58, 9); ctx.fill();
    ctx.globalAlpha = .25; ctx.fillStyle = '#d6b77b';
    for (let d = 0; d < 12; d++) { const px = r.x + 26 + (d * 37) % 166; const py = r.y + 55 + (d * 23) % 102; ctx.beginPath(); ctx.ellipse(px, py, 2.2, 1.1, .4, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Bed label and tiny moisture/fertility gauges.
    ctx.fillStyle = '#f9edcf'; ctx.font = '700 10px system-ui,sans-serif'; ctx.fillText(`BED 0${i + 1}`, r.x + 16, r.y + 25);
    drawDroplets(ctx, r.x + 151, r.y + 20, b.moisture);
    drawFertility(ctx, r.x + 183, r.y + 16, b.fertility);
    if (b.crop) drawCrop(ctx, r, b, time + i * 13);
    else drawEmptyBed(ctx, r);
    if (ready(b)) {
      ctx.fillStyle = '#183a35e8'; rounded(ctx, r.x + 13, r.y + r.h - 34, 90, 21, 9); ctx.fill();
      ctx.fillStyle = '#ffe4a0'; ctx.font = '700 9px system-ui,sans-serif'; ctx.fillText('✦ READY TO GATHER', r.x + 20, r.y + r.h - 20);
    }
    if (hover && state.mode === 'playing') {
      ctx.strokeStyle = '#fff0bd'; ctx.lineWidth = 2; rounded(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 15); ctx.stroke();
    }
  }
}

function drawEmptyBed(ctx, r) {
  ctx.fillStyle = '#f2dfb1'; ctx.globalAlpha = .86; ctx.font = '700 11px system-ui,sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('A quiet bed', r.x + r.w / 2, r.y + 105);
  ctx.globalAlpha = .66; ctx.font = '10px system-ui,sans-serif'; ctx.fillText('plant a little evening magic', r.x + r.w / 2, r.y + 123); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  ctx.fillStyle = '#b68d67';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(r.x + 72 + i * 39, r.y + 143, 7, 2.4, 0, 0, Math.PI * 2); ctx.fill(); }
}

function drawCrop(ctx, r, bed, time) {
  const crop = CROPS[bed.crop]; const p = Math.min(1, bed.growth / crop.days); const center = r.x + r.w / 2;
  const baseY = r.y + 145; const height = 27 + p * 31;
  // Gentle dew lights rise from wet soil.
  ctx.fillStyle = '#ecc77c33'; ctx.beginPath(); ctx.ellipse(center, baseY + 2, 74, 9, 0, 0, Math.PI * 2); ctx.fill();
  if (crop.shape === 'root') drawRoot(ctx, center, baseY, height, crop, p, time);
  if (crop.shape === 'flower') drawFlower(ctx, center, baseY, height, crop, p, time);
  if (crop.shape === 'vine') drawVine(ctx, center, baseY, height, crop, p, time);
  if (crop.shape === 'melon') drawMelon(ctx, center, baseY, height, crop, p, time);
  ctx.fillStyle = '#f6e6be'; ctx.font = '700 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(crop.name.toUpperCase(), center, r.y + 166); ctx.textAlign = 'left';
  const barX = r.x + 50; const barY = r.y + 174;
  ctx.fillStyle = '#3b4438'; rounded(ctx, barX, barY, 120, 5, 3); ctx.fill();
  ctx.fillStyle = crop.color; rounded(ctx, barX, barY, Math.max(7, 120 * p), 5, 3); ctx.fill();
}

function drawRoot(ctx, x, y, h, crop, p, time) {
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 3, y - h * .64, x - 3, y - h); ctx.stroke();
  leaf(ctx, x - 3, y - h * .49, -1, crop.leaf, .68); leaf(ctx, x, y - h * .69, 1, '#a5bd79', .61);
  const size = 8 + p * 4;
  ctx.fillStyle = crop.color; ctx.beginPath(); ctx.ellipse(x, y - 3, size * .76, size * 1.18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd59a'; ctx.globalAlpha = .42; ctx.beginPath(); ctx.ellipse(x - 2, y - 6, 2.4, 4, -.2, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  if (p >= 1) glint(ctx, x + 12, y - h - 12, time);
}

function drawFlower(ctx, x, y, h, crop, p, time) {
  const stems = p > .48 ? [-23, 0, 23] : [0];
  for (const dx of stems) {
    const stemH = h * (dx === 0 ? 1 : .82);
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + dx * .4, y); ctx.quadraticCurveTo(x + dx, y - stemH * .55, x + dx, y - stemH); ctx.stroke();
    leaf(ctx, x + dx * .52, y - stemH * .47, dx <= 0 ? -1 : 1, crop.leaf, .64);
    const headY = y - stemH;
    for (let petal = 0; petal < 8; petal++) {
      const a = petal * Math.PI / 4; ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.ellipse(x + dx + Math.cos(a) * 7, headY + Math.sin(a) * 7, 4.1, 6, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7e583e'; ctx.beginPath(); ctx.arc(x + dx, headY, 4.1, 0, Math.PI * 2); ctx.fill();
  }
  if (p >= 1) glint(ctx, x + 32, y - h - 13, time);
}

function drawVine(ctx, x, y, h, crop, p, time) {
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 28, y - h * .3, x + 27, y - h * .65, x, y - h); ctx.stroke();
  for (const [dx, rise, side] of [[-15, .28, -1], [15, .48, 1], [-12, .72, -1], [11, .9, 1]]) {
    leaf(ctx, x + dx, y - h * rise, side, crop.leaf, .68);
  }
  for (let j = 0; j < Math.floor(p * 3); j++) {
    const bx = x + (j - 1) * 15; const by = y - 15 - j * 6;
    ctx.fillStyle = crop.color; ctx.beginPath(); ctx.ellipse(bx, by, 6.7, 4.3, -.45, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e2c9ed'; ctx.globalAlpha = .45; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - 3, by); ctx.lineTo(bx + 3, by - 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (p >= 1) glint(ctx, x + 24, y - h - 13, time);
}

function drawMelon(ctx, x, y, h, crop, p, time) {
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 23, y - h * .37, x + 23, y - h * .61, x, y - h); ctx.stroke();
  leaf(ctx, x - 16, y - h * .45, -1, crop.leaf, .7); leaf(ctx, x + 15, y - h * .73, 1, '#8cb37b', .68);
  const radius = 10 + p * 4; ctx.fillStyle = crop.color; ctx.beginPath(); ctx.ellipse(x, y - 7, radius * 1.22, radius * .91, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7f9c74'; ctx.globalAlpha = .7; ctx.lineWidth = 1.3;
  for (let s = -1; s <= 1; s++) { ctx.beginPath(); ctx.ellipse(x, y - 7, radius * (1.22 - Math.abs(s) * .12), radius * .88, s * .43, -.35, 2.7); ctx.stroke(); }
  ctx.globalAlpha = 1; ctx.fillStyle = '#fff1c7'; ctx.globalAlpha = .5; ctx.beginPath(); ctx.ellipse(x - 6, y - 12, 3, 2, -.4, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  if (p >= 1) glint(ctx, x + 18, y - h - 13, time);
}

function leaf(ctx, x, y, side, color, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1); ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 * scale, -12 * scale, 20 * scale, -3 * scale); ctx.quadraticCurveTo(12 * scale, 8 * scale, 0, 0); ctx.fill();
  ctx.strokeStyle = '#d6dfa0'; ctx.globalAlpha = .5; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(10 * scale, -2 * scale, 18 * scale, -4 * scale); ctx.stroke(); ctx.restore();
}

function glint(ctx, x, y, time) {
  const pulse = .7 + .3 * Math.sin(time / 250 + x);
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = pulse; ctx.fillStyle = '#fff0aa'; ctx.shadowColor = '#ffdb78'; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(2, -1); ctx.lineTo(7, 0); ctx.lineTo(2, 2); ctx.lineTo(0, 7); ctx.lineTo(-2, 2); ctx.lineTo(-7, 0); ctx.lineTo(-2, -1); ctx.closePath(); ctx.fill(); ctx.restore();
}

function drawDroplets(ctx, x, y, amount) {
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < amount ? '#7cc8c6' : '#788173'; ctx.globalAlpha = i < amount ? .95 : .55;
    ctx.beginPath(); ctx.moveTo(x + i * 9, y - 4); ctx.quadraticCurveTo(x + i * 9 - 6, y + 3, x + i * 9, y + 6); ctx.quadraticCurveTo(x + i * 9 + 6, y + 3, x + i * 9, y - 4); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFertility(ctx, x, y, amount) {
  ctx.fillStyle = '#f2d39a'; ctx.font = '8px system-ui'; ctx.fillText('✦', x, y + 5);
  ctx.fillStyle = amount > 0 ? '#d59b62' : '#77766b'; ctx.font = '700 9px system-ui'; ctx.fillText(String(amount), x + 10, y + 5);
}

function drawSeedSatchel(ctx, state, time) {
  panel(ctx, 21, 119, 236, 437, 'SEED SATCHEL', 'Choose a seed to plant');
  for (let i = 0; i < CROP_KEYS.length; i++) {
    const key = CROP_KEYS[i]; const crop = CROPS[key]; const x = 34; const y = 173 + i * 72; const selected = state.selectedCrop === key && state.tool === 'plant';
    ctx.fillStyle = selected ? '#f2dfb5' : '#d7c39f'; rounded(ctx, x, y, 210, 62, 12); ctx.fill();
    ctx.fillStyle = selected ? '#3e6655' : '#7b8768'; rounded(ctx, x + 8, y + 8, 43, 43, 11); ctx.fill();
    drawSeedIcon(ctx, crop, x + 29, y + 30, time + i * 10);
    ctx.fillStyle = C.ink; ctx.font = '700 11px system-ui'; ctx.fillText(crop.name, x + 61, y + 24);
    ctx.fillStyle = '#627066'; ctx.font = '10px system-ui'; ctx.fillText(`${crop.days} days · ${crop.value} ✦`, x + 61, y + 41);
    ctx.fillStyle = '#25473f'; rounded(ctx, x + 172, y + 15, 28, 30, 10); ctx.fill();
    ctx.fillStyle = '#fff0c6'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(state.seeds[key]), x + 186, y + 35); ctx.textAlign = 'left';
    if (selected) { ctx.strokeStyle = '#f2bd66'; ctx.lineWidth = 2; rounded(ctx, x + 1, y + 1, 208, 60, 11); ctx.stroke(); }
  }
  ctx.fillStyle = '#496051'; ctx.font = '10px system-ui'; ctx.fillText('SEED COSTS', 36, 480);
  ctx.fillStyle = '#314b40'; ctx.font = '700 10px system-ui'; ctx.fillText('CLICK A CROP TO SELECT', 36, 499);
  ctx.fillStyle = '#5d6954'; ctx.font = '10px system-ui'; ctx.fillText('Each packet plants one bed.', 36, 521);
  ctx.fillStyle = '#d9c399'; rounded(ctx, 34, 532, 207, 13, 6); ctx.fill();
  ctx.fillStyle = '#756c4c'; ctx.font = '700 8px system-ui'; ctx.fillText('✦ WATER  ·  LEAF FERTILITY', 45, 542);
}

function drawSeedIcon(ctx, crop, x, y, time) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = crop.color; ctx.shadowColor = crop.color; ctx.shadowBlur = 6 + 2 * Math.sin(time / 200);
  if (crop.shape === 'flower') {
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 6, 3.2, 5.2, a, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#805c40'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'vine') {
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 5, -.6, 0, Math.PI * 2); ctx.fill();
  } else if (crop.shape === 'melon') {
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#6b9270'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(7, -2); ctx.lineTo(5, 7); ctx.lineTo(0, 9); ctx.lineTo(-5, 7); ctx.lineTo(-7, -2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h, title, subtitle) {
  ctx.fillStyle = '#102d2cdd'; rounded(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#d6c29255'; ctx.lineWidth = 1; rounded(ctx, x + .5, y + .5, w - 1, h - 1, 18); ctx.stroke();
  ctx.fillStyle = '#ffedc7'; ctx.font = '700 12px system-ui'; ctx.fillText(title, x + 16, y + 24);
  ctx.fillStyle = '#aebda2'; ctx.font = '10px system-ui'; ctx.fillText(subtitle, x + 16, y + 43);
  ctx.strokeStyle = '#9eb59b3b'; ctx.beginPath(); ctx.moveTo(x + 14, y + 54); ctx.lineTo(x + w - 14, y + 54); ctx.stroke();
}

function drawFestivalBoard(ctx, state, time) {
  panel(ctx, 1020, 119, 239, 437, 'FESTIVAL BOARD', 'Small promises, bright rewards');
  ctx.fillStyle = '#d4c198'; ctx.font = '10px system-ui'; ctx.fillText('NEIGHBOURS NEED', 1037, 191);
  state.orders.forEach((order, i) => {
    const y = 205 + i * 75; const crop = CROPS[order.crop];
    ctx.fillStyle = order.done ? '#58705a' : '#d8c59f'; rounded(ctx, 1035, y, 207, 64, 12); ctx.fill();
    ctx.fillStyle = order.done ? '#7ea981' : '#61775e'; rounded(ctx, 1043, y + 8, 45, 45, 12); ctx.fill();
    drawSeedIcon(ctx, crop, 1065, y + 31, time + i * 13);
    ctx.fillStyle = order.done ? '#fff2d1' : '#253d35'; ctx.font = '700 10px system-ui'; ctx.fillText(order.done ? 'DELIVERED' : crop.name.toUpperCase(), 1098, y + 22);
    ctx.fillStyle = order.done ? '#d8ebc9' : '#526554'; ctx.font = '10px system-ui'; ctx.fillText(order.done ? 'A lantern is lit!' : `${order.need} needed  ·  +${order.reward} ✦`, 1098, y + 41);
    if (!order.done) {
      ctx.fillStyle = '#9c8a65'; rounded(ctx, 1098, y + 48, 115, 4, 2); ctx.fill();
      const original = START_ORDER_TOTAL[order.crop] ?? order.need;
      ctx.fillStyle = crop.color; rounded(ctx, 1098, y + 48, 115 * (1 - order.need / original), 4, 2); ctx.fill();
    }
  });
  const hy = 444;
  ctx.fillStyle = '#2f4c42'; rounded(ctx, 1036, hy, 207, 94, 13); ctx.fill();
  ctx.fillStyle = '#f1d397'; ctx.font = '700 10px system-ui'; ctx.fillText('YOUR HARVEST BASKET', 1049, hy + 20);
  CROP_KEYS.forEach((key, i) => {
    const x = 1051 + (i % 2) * 92; const y = hy + 42 + Math.floor(i / 2) * 22;
    ctx.fillStyle = CROPS[key].color; ctx.beginPath(); ctx.arc(x + 3, y - 3, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e1c2'; ctx.font = '9px system-ui'; ctx.fillText(`${CROPS[key].short}  ${state.harvest[key]}`, x + 13, y);
  });
  ctx.fillStyle = '#9bab8b'; ctx.font = '9px system-ui'; ctx.fillText(`${state.ordersDone} festival orders filled`, 1038, 576);
}

const START_ORDER_TOTAL = { radish: 2, marigold: 2, duskbean: 1 };

function drawToolShelf(ctx, state, time) {
  ctx.fillStyle = '#12302feb'; rounded(ctx, 260, 580, 760, 119, 19); ctx.fill();
  ctx.strokeStyle = '#e4cf9b45'; rounded(ctx, 260.5, 580.5, 759, 118, 19); ctx.stroke();
  const buttons = [
    { id: 'plant', label: 'PLANT', sub: 'choose a seed', glyph: '✿', x: 277 },
    { id: 'water', label: 'WATER', sub: `${state.waterLeft} pours left`, glyph: '♨', x: 407 },
    { id: 'gather', label: 'GATHER', sub: 'ripe crops', glyph: '✂', x: 537 },
    { id: 'market', label: 'MARKET', sub: 'trade basket', glyph: '◈', x: 667 },
  ];
  buttons.forEach((button) => {
    const active = state.tool === button.id && button.id !== 'market';
    const x = button.x; const y = 593;
    ctx.fillStyle = active ? '#e9d7ae' : '#315048'; rounded(ctx, x, y, 119, 74, 13); ctx.fill();
    ctx.fillStyle = active ? '#3c6451' : '#f3d99f'; ctx.font = '22px Georgia'; ctx.textAlign = 'center'; ctx.fillText(button.glyph, x + 22, y + 31); ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#29453b' : '#f8edcf'; ctx.font = '700 10px system-ui'; ctx.fillText(button.label, x + 39, y + 28);
    ctx.fillStyle = active ? '#61725f' : '#bdc5a7'; ctx.font = '9px system-ui'; ctx.fillText(button.sub, x + 39, y + 46);
    if (active) { ctx.fillStyle = '#ca8c49'; ctx.beginPath(); ctx.arc(x + 108, y + 11, 3, 0, Math.PI * 2); ctx.fill(); }
  });
  // The watering can stays visible in hand, regardless of the selected tool.
  drawWateringCan(ctx, 821, 619, time);
  ctx.fillStyle = '#d8d2b1'; ctx.font = '700 9px system-ui'; ctx.fillText('IN HAND', 849, 612);
  ctx.fillStyle = '#a5b39c'; ctx.font = '9px system-ui'; ctx.fillText('A little water goes far.', 849, 628);
  const pause = { x: 846, y: 652, w: 91, h: 29 };
  ctx.fillStyle = '#47655a'; rounded(ctx, pause.x, pause.y, pause.w, pause.h, 10); ctx.fill();
  ctx.fillStyle = '#fff0c8'; ctx.font = '700 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Ⅱ  PAUSE', pause.x + pause.w / 2, pause.y + 19); ctx.textAlign = 'left';
  const end = { x: 947, y: 593, w: 59, h: 88 };
  ctx.fillStyle = '#d59651'; rounded(ctx, end.x, end.y, end.w, end.h, 14); ctx.fill();
  ctx.fillStyle = '#fff2d0'; ctx.font = '17px Georgia'; ctx.textAlign = 'center'; ctx.fillText('☾', end.x + end.w / 2, end.y + 31);
  ctx.font = '700 9px system-ui'; ctx.fillText(state.day === SEASON_LENGTH ? 'END' : 'NEXT', end.x + end.w / 2, end.y + 52); ctx.fillText('DAY  ›', end.x + end.w / 2, end.y + 67); ctx.textAlign = 'left';
  ctx.fillStyle = '#d4d2b3'; ctx.font = '9px system-ui'; ctx.fillText('1–4 seeds  ·  Space: next day  ·  Esc: pause', 279, 687);
  ctx.fillStyle = state.sound ? '#e7d39e' : '#8fa18d'; ctx.font = '9px system-ui'; ctx.fillText(state.sound ? '♫ SOUND ON' : '♫ SOUND OFF', 918, 690);
}

function drawShop(ctx, state, time) {
  ctx.fillStyle = '#091f20c7'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ead9b7'; rounded(ctx, 295, 104, 690, 507, 28); ctx.fill();
  ctx.strokeStyle = '#e7c888'; ctx.lineWidth = 2; rounded(ctx, 306, 115, 668, 485, 22); ctx.stroke();
  ctx.fillStyle = '#2e4c3e'; ctx.font = '700 29px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('The Moonlit Market', 640, 164);
  ctx.fillStyle = '#66745b'; ctx.font = '12px system-ui'; ctx.fillText('Spend harvest coins on a gentler, larger garden.', 640, 188);
  ctx.fillStyle = '#a47145'; rounded(ctx, 864, 134, 79, 30, 11); ctx.fillStyle = '#fff2ce'; ctx.font = '700 10px system-ui'; ctx.fillText('CLOSE  ×', 903, 154);
  CROP_KEYS.forEach((key, i) => {
    const crop = CROPS[key]; const x = 340 + (i % 2) * 315; const y = 218 + Math.floor(i / 2) * 79;
    ctx.fillStyle = '#f4e7c7'; rounded(ctx, x, y, 285, 64, 13); ctx.fill();
    ctx.fillStyle = '#64816a'; rounded(ctx, x + 9, y + 9, 45, 45, 12); ctx.fill(); drawSeedIcon(ctx, crop, x + 31, y + 31, time + i * 9);
    ctx.fillStyle = '#304b3d'; ctx.font = '700 11px system-ui'; ctx.fillText(crop.name, x + 68, y + 24);
    ctx.fillStyle = '#6d765d'; ctx.font = '10px system-ui'; ctx.fillText('packet of two seeds', x + 68, y + 42);
    ctx.fillStyle = '#bd8550'; rounded(ctx, x + 214, y + 15, 59, 34, 10); ctx.fill();
    ctx.fillStyle = '#fff0cd'; ctx.font = '700 10px system-ui'; ctx.fillText(`${crop.price} ✦`, x + 243, y + 36);
  });
  const upgrades = [
    { kind: 'water', title: 'Moonlit can', detail: '7 pours per day', price: 26, done: state.maxWater >= 7 },
    { kind: 'plot', title: 'East beds', detail: 'open two more plots', price: 30, done: state.expanded },
  ];
  upgrades.forEach((item, i) => {
    const x = 340 + i * 315; const y = 390;
    ctx.fillStyle = item.done ? '#b6c9a5' : '#d5c099'; rounded(ctx, x, y, 285, 86, 13); ctx.fill();
    ctx.fillStyle = '#334e40'; ctx.font = '700 11px system-ui'; ctx.fillText(item.title, x + 18, y + 25);
    ctx.fillStyle = '#687459'; ctx.font = '10px system-ui'; ctx.fillText(item.detail, x + 18, y + 44);
    ctx.fillStyle = item.done ? '#54745c' : '#ba7f4a'; rounded(ctx, x + 18, y + 54, 110, 23, 8); ctx.fill();
    ctx.fillStyle = '#fff0cf'; ctx.font = '700 9px system-ui'; ctx.fillText(item.done ? 'OWNED  ✓' : `BUY  ${item.price} ✦`, x + 73, y + 70);
  });
  ctx.fillStyle = '#3c5b49'; rounded(ctx, 340, 507, 600, 55, 13); ctx.fill();
  ctx.fillStyle = '#bc8150'; rounded(ctx, 359, 520, 145, 29, 9); ctx.fill();
  ctx.fillStyle = '#fff0cf'; ctx.font = '700 10px system-ui'; ctx.fillText('SELL BASKET  ◈', 431, 539);
  ctx.fillStyle = '#f8e7be'; ctx.font = '700 12px system-ui'; ctx.fillText(`PURSE  ${state.coins} ✦`, 535, 540);
  ctx.fillStyle = '#c3d0ae'; ctx.font = '10px system-ui'; ctx.fillText('Harvest, then sell at the market to keep your season moving.', 650, 540);
  ctx.textAlign = 'left';
}

function drawWateringCan(ctx, x, y, time) {
  ctx.save(); ctx.translate(x, y + Math.sin(time / 360) * 1.5);
  ctx.fillStyle = '#a5d2c3'; ctx.strokeStyle = '#d3e4c8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(14, -9); ctx.lineTo(13, 7); ctx.quadraticCurveTo(7, 14, -1, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -3, 8, Math.PI * .75, Math.PI * 1.85); ctx.stroke();
  ctx.strokeStyle = '#a5d2c3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(12, -5); ctx.lineTo(21, -11); ctx.lineTo(28, -10); ctx.stroke();
  ctx.fillStyle = '#e9d594'; ctx.beginPath(); ctx.arc(28, -10, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawLantern(ctx, x, y, size, time) {
  const glow = .7 + .3 * Math.sin(time / 400);
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = glow; ctx.shadowColor = '#ffc968'; ctx.shadowBlur = 18;
  ctx.strokeStyle = '#e7b96e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-size * .38, -size * .32); ctx.lineTo(0, -size * .57); ctx.lineTo(size * .38, -size * .32); ctx.stroke();
  ctx.fillStyle = '#e5a857'; rounded(ctx, -size * .38, -size * .32, size * .76, size * .82, 5); ctx.fill();
  ctx.fillStyle = '#fff0b6'; ctx.beginPath(); ctx.ellipse(0, size * .1, size * .16, size * .25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e7b96e'; ctx.beginPath(); ctx.moveTo(-size * .42, size * .5); ctx.lineTo(size * .42, size * .5); ctx.stroke(); ctx.restore();
}

function drawToast(ctx, state) {
  if (state.messageFrames <= 0) return;
  const width = Math.min(560, 210 + state.message.length * 6.2);
  const x = 640 - width / 2; const y = 554;
  ctx.fillStyle = '#112d2ce8'; rounded(ctx, x, y, width, 28, 12); ctx.fill();
  ctx.fillStyle = '#f7e7bf'; ctx.font = '11px system-ui'; ctx.textAlign = 'center'; ctx.fillText(state.message, 640, y + 19); ctx.textAlign = 'left';
}

function drawTitle(ctx, time) {
  ctx.fillStyle = '#102b2b66'; ctx.fillRect(0, 0, W, H);
  // Loose, hand-painted flowers on the title card.
  ctx.fillStyle = '#143330d9'; rounded(ctx, 270, 92, 740, 536, 32); ctx.fill();
  ctx.strokeStyle = '#e5ca8c66'; ctx.lineWidth = 1.2; rounded(ctx, 279, 101, 722, 518, 26); ctx.stroke();
  drawLantern(ctx, 640, 198, 62, time);
  ctx.fillStyle = '#fff0d1'; ctx.font = '700 48px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('Lantern & Loam', 640, 289);
  ctx.fillStyle = '#e4d9b8'; ctx.font = '17px Georgia,serif'; ctx.fillText('Tend a twilight garden. Help the village light its festival.', 640, 327);
  for (let i = 0; i < 4; i++) {
    const crop = CROPS[CROP_KEYS[i]]; drawSeedIcon(ctx, crop, 490 + i * 100, 383, time + i * 23);
  }
  ctx.fillStyle = '#d2dfc0'; ctx.font = '13px system-ui'; ctx.fillText('Plant  ·  Water  ·  Gather  ·  Trade  ·  Grow together', 640, 432);
  ctx.fillStyle = '#d5bd8d'; rounded(ctx, 485, 473, 310, 59, 18); ctx.fill();
  ctx.fillStyle = '#354b38'; ctx.font = '700 14px system-ui'; ctx.fillText('ENTER THE GARDEN', 640, 509);
  ctx.fillStyle = '#c6c8a8'; ctx.font = '11px system-ui'; ctx.fillText('Mouse, touch, or keyboard · Four crops · One lantern season', 640, 571);
  ctx.textAlign = 'left';
}

function drawOverlay(ctx, headline, subline, button, time) {
  ctx.fillStyle = '#091f20aa'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#e8d7b5'; rounded(ctx, 379, 239, 522, 231, 28); ctx.fill();
  ctx.fillStyle = '#314a3f'; ctx.font = '700 32px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(headline, 640, 319);
  ctx.fillStyle = '#5c6952'; ctx.font = '14px system-ui'; ctx.fillText(subline, 640, 354);
  ctx.fillStyle = '#bb8550'; rounded(ctx, 511, 390, 258, 51, 15); ctx.fill();
  ctx.fillStyle = '#fff0cd'; ctx.font = '700 12px system-ui'; ctx.fillText(button, 640, 421); ctx.textAlign = 'left';
}

function drawSeasonEnd(ctx, state, won, time) {
  ctx.fillStyle = '#091f20b8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ead9b7'; rounded(ctx, 354, 177, 572, 371, 30); ctx.fill();
  ctx.strokeStyle = '#e9c984'; ctx.lineWidth = 3; rounded(ctx, 365, 188, 550, 349, 24); ctx.stroke();
  drawLantern(ctx, 640, 246, 45, time);
  ctx.fillStyle = '#2c493c'; ctx.font = '700 31px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText(won ? 'The village is aglow!' : 'The season rests', 640, 317);
  ctx.fillStyle = '#536551'; ctx.font = '14px system-ui'; ctx.fillText(won ? 'Your harvest lit the Lantern Festival.' : 'Every seed was a promise. The next season awaits.', 640, 347);
  ctx.fillStyle = '#8d704d'; ctx.font = '700 13px system-ui'; ctx.fillText(`${state.coins} lantern coins  ·  ${state.ordersDone} festival orders`, 640, 387);
  ctx.fillStyle = '#b7814a'; rounded(ctx, 493, 429, 294, 58, 16); ctx.fill();
  ctx.fillStyle = '#fff2d1'; ctx.font = '700 13px system-ui'; ctx.fillText('PLANT A NEW SEASON', 640, 464); ctx.textAlign = 'left';
}

function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + radius, y); ctx.arcTo(x + w, y, x + w, y + h, radius); ctx.arcTo(x + w, y + h, x, y + h, radius); ctx.arcTo(x, y + h, x, y, radius); ctx.arcTo(x, y, x + w, y, radius); ctx.closePath();
}

export function bedAtPoint(x, y) {
  for (let i = 0; i < 6; i++) { const r = plotAt(i); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i; }
  return -1;
}

export function uiHit(state, x, y) {
  if (state.mode === 'title') return x >= 470 && x <= 810 && y >= 455 && y <= 550 ? { action: 'start' } : null;
  if (state.mode === 'shop') {
    if (x >= 840 && x <= 955 && y >= 120 && y <= 180) return { action: 'close-shop' };
    if (x >= 330 && x <= 635 && y >= 210 && y <= 300) return { action: 'buy-crop', cropIndex: 0 };
    if (x >= 650 && x <= 960 && y >= 210 && y <= 300) return { action: 'buy-crop', cropIndex: 1 };
    if (x >= 330 && x <= 635 && y >= 300 && y <= 380) return { action: 'buy-crop', cropIndex: 2 };
    if (x >= 650 && x <= 960 && y >= 300 && y <= 380) return { action: 'buy-crop', cropIndex: 3 };
    if (x >= 330 && x <= 635 && y >= 380 && y <= 485) return { action: 'upgrade-water' };
    if (x >= 650 && x <= 960 && y >= 380 && y <= 485) return { action: 'upgrade-plot' };
    if (x >= 330 && x <= 530 && y >= 500 && y <= 570) return { action: 'sell' };
    return null;
  }
  if (state.mode === 'paused') return x >= 480 && x <= 800 && y >= 380 && y <= 455 ? { action: 'resume' } : null;
  if (state.mode === 'won' || state.mode === 'season-end') return x >= 450 && x <= 830 && y >= 418 && y <= 498 ? { action: 'restart' } : null;
  if (state.mode !== 'playing') return null;
  if (x >= 846 && x <= 937 && y >= 651 && y <= 684) return { action: 'pause' };
  if (x >= 947 && x <= 1010 && y >= 590 && y <= 688) return { action: 'next-day' };
  if (x >= 918 && y >= 685) return { action: 'sound' };
  const actions = [{ id: 'plant', x: 277 }, { id: 'water', x: 407 }, { id: 'gather', x: 537 }, { id: 'market', x: 667 }];
  const action = actions.find((item) => x >= item.x && x <= item.x + 119 && y >= 590 && y <= 670);
  if (action) return { action: action.id };
  if (x >= 34 && x <= 244 && y >= 173 && y < 461) return { action: 'crop', cropIndex: Math.floor((y - 173) / 72) };
  const bed = bedAtPoint(x, y);
  if (bed >= 0) return { action: 'bed', bed };
  return null;
}

export function hoveredBed(x, y) { return bedAtPoint(x, y); }
