import { actOnBed, buySeed, buyUpgrade, CROP_KEYS, endDay, freshGarden, notify, restartGarden, sellHarvest } from './garden-state.js';
import { bedAtPoint, drawGame, hoveredBed, uiHit } from './render.js';

const canvas = document.querySelector('#garden');
const ctx = canvas.getContext('2d', { alpha: false });
const live = document.querySelector('#live');
let state = freshGarden();
let lastTime = performance.now();
let lastMessage = state.message;

const audio = {
  context: null,
  master: null,
  unlocked: false,
  unlock() {
    if (this.unlocked) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    try {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.045;
      this.master.connect(this.context.destination);
      this.unlocked = true;
      this.tone(440, 0.07, 'sine');
    } catch {
      this.unlocked = false;
    }
  },
  tone(frequency, duration = 0.08, type = 'sine', offset = 0) {
    if (!this.unlocked || !state.sound || !this.context || !this.master) return;
    try {
      const start = this.context.currentTime + offset;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(80, frequency * 0.72), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.8, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(this.master);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    } catch {
      // Audio is an optional enhancement; the garden remains playable when the browser blocks it.
    }
  },
  action(kind) {
    const notes = { click: 360, plant: 430, water: 520, gather: 620, coin: 760, day: 290, win: 520 };
    const note = notes[kind] ?? notes.click;
    this.tone(note, kind === 'win' ? 0.22 : 0.08, kind === 'water' ? 'triangle' : 'sine');
    if (kind === 'coin') this.tone(note * 1.25, 0.13, 'sine', 0.07);
    if (kind === 'win') { this.tone(note * 1.25, 0.24, 'sine', 0.12); this.tone(note * 1.5, 0.3, 'sine', 0.25); }
  },
};

canvas.tabIndex = 0;
canvas.addEventListener('pointermove', (event) => {
  const point = pointFromEvent(event);
  state.pointerBed = state.mode === 'playing' ? hoveredBed(point.x, point.y) : -1;
});
canvas.addEventListener('pointerleave', () => { state.pointerBed = -1; });
canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  audio.unlock();
  canvas.focus({ preventScroll: true });
  dispatch(uiHit(state, ...Object.values(pointFromEvent(event))));
});
window.addEventListener('keydown', (event) => {
  if (['Space', 'Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  audio.unlock();
  if (state.mode === 'title') {
    if (event.code === 'Enter' || event.code === 'Space') dispatch({ action: 'start' });
    return;
  }
  if (state.mode === 'shop') {
    if (event.code === 'Escape' || event.code === 'KeyM') dispatch({ action: 'close-shop' });
    if (event.code === 'KeyS') dispatch({ action: 'sell' });
    if (event.code === 'Digit1') dispatch({ action: 'buy-crop', cropIndex: 0 });
    if (event.code === 'Digit2') dispatch({ action: 'buy-crop', cropIndex: 1 });
    if (event.code === 'Digit3') dispatch({ action: 'buy-crop', cropIndex: 2 });
    if (event.code === 'Digit4') dispatch({ action: 'buy-crop', cropIndex: 3 });
    return;
  }
  if (state.mode === 'paused') {
    if (event.code === 'Escape' || event.code === 'Space' || event.code === 'Enter') dispatch({ action: 'resume' });
    return;
  }
  if (state.mode === 'won' || state.mode === 'season-end') {
    if (event.code === 'Enter' || event.code === 'Space') dispatch({ action: 'restart' });
    return;
  }
  if (event.code === 'Escape') return dispatch({ action: 'pause' });
  if (event.code === 'Space') return dispatch({ action: 'next-day' });
  if (event.code === 'KeyW') return dispatch({ action: 'water' });
  if (event.code === 'KeyG') return dispatch({ action: 'gather' });
  if (event.code === 'KeyP') return dispatch({ action: 'plant' });
  if (event.code === 'KeyM') return dispatch({ action: 'market' });
  const digit = Number(event.code.slice(-1));
  if (digit >= 1 && digit <= 4) dispatch({ action: 'crop', cropIndex: digit - 1 });
});

function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
}

function dispatch(hit) {
  if (!hit) return;
  switch (hit.action) {
    case 'start':
      state = restartGarden();
      audio.action('click');
      notify(state, 'Pick a seed, plant an open bed, then water before the next day.');
      break;
    case 'restart':
      state = restartGarden();
      audio.action('click');
      break;
    case 'crop':
      if (CROP_KEYS[hit.cropIndex]) {
        state.selectedCrop = CROP_KEYS[hit.cropIndex];
        state.tool = 'plant';
        notify(state, `${state.selectedCrop === 'radish' ? 'Emberroot' : state.selectedCrop === 'marigold' ? 'Sunpetal' : state.selectedCrop === 'duskbean' ? 'Duskbean' : 'Moonmelon'} selected for planting.`);
        audio.action('click');
      }
      break;
    case 'bed': {
      const tool = state.tool;
      const wasReady = Boolean(state.beds[hit.bed]?.crop && state.beds[hit.bed].growth >= ({ radish: 2, marigold: 3, duskbean: 4, moonmelon: 5 }[state.beds[hit.bed]?.crop] ?? 99));
      actOnBed(state, hit.bed);
      if (tool === 'plant') audio.action('plant');
      if (tool === 'water') audio.action('water');
      if (tool === 'gather' && wasReady) audio.action('gather');
      break;
    }
    case 'plant': state.tool = 'plant'; audio.action('click'); break;
    case 'water': state.tool = 'water'; audio.action('click'); break;
    case 'gather': state.tool = 'gather'; audio.action('click'); break;
    case 'market': state.mode = 'shop'; state.pausedFrom = 'playing'; audio.action('click'); break;
    case 'close-shop': state.mode = 'playing'; audio.action('click'); break;
    case 'buy-crop':
      if (CROP_KEYS[hit.cropIndex]) { buySeed(state, CROP_KEYS[hit.cropIndex]); audio.action('coin'); }
      break;
    case 'upgrade-water': buyUpgrade(state, 'water'); audio.action('coin'); break;
    case 'upgrade-plot': buyUpgrade(state, 'plot'); audio.action('coin'); break;
    case 'sell': {
      const result = sellHarvest(state);
      if (result) audio.action('coin');
      break;
    }
    case 'next-day':
      endDay(state);
      audio.action(state.mode === 'won' ? 'win' : 'day');
      break;
    case 'pause':
      state.pausedFrom = 'playing'; state.mode = 'paused'; audio.action('click'); break;
    case 'resume':
      state.mode = state.pausedFrom || 'playing'; audio.action('click'); break;
    case 'sound':
      state.sound = !state.sound;
      if (state.sound) audio.unlock();
      break;
    default: break;
  }
}

function frame(now) {
  const delta = Math.min(80, now - lastTime);
  lastTime = now;
  if (state.messageFrames > 0 && state.mode !== 'paused' && state.mode !== 'shop') state.messageFrames -= delta / 16.67;
  if (state.message !== lastMessage) {
    lastMessage = state.message;
    live.textContent = state.message;
  }
  drawGame(ctx, state, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
