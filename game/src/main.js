// Twin Lanterns — boot, input and the animation loop. The rules live in
// game-state.js, the harbor painting in scene-painter.js, the frame in
// hud-renderer.js and the cards in overlay-screens.js. Screenshot scenes for
// the entry dossier are set up in screenshot-scenes.js.

import { GameState } from './game-state.js';
import { drawFrame, PANELS, BUTTONS, VIEW_W, VIEW_H } from './hud-renderer.js';
import { drawOverlay, overlayButtons } from './overlay-screens.js';
import { sound } from './sound-effects.js';
import { applyShotScene } from './screenshot-scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = new GameState();
const shot = new URLSearchParams(location.search).get('shot');
const frozen = shot ? applyShotScene(state, shot) : null;

// Keyboard reticle for players who prefer arrows + Space over the mouse.
const reticle = { panel: 1, x: 296, y: 276, active: false };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * scale * dpr);
  canvas.height = Math.round(VIEW_H * scale * dpr);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce() {
  status.textContent = state.screen === 'playing'
    ? `${state.level.name}. ${state.remaining} differences left. Score ${state.score}.`
    : `Twin Lanterns. ${state.screen}. Score ${state.score}.`;
}

function act(id) {
  sound.unlock();
  if (id === 'play' || id === 'again') state.startCampaign(0);
  else if (id.startsWith('level-')) state.startCampaign(Number(id.slice(6)));
  else if (id === 'next') state.startLevel(state.levelIndex + 1);
  else if (id === 'retry' || id === 'restart') state.retryLevel();
  else if (id === 'resume') state.screen = 'playing';
  else if (id === 'title') state.toTitle();
  sound.click();
  announce();
}

function markAt(panelIndex, x, y) {
  const now = performance.now() / 1000;
  const result = state.mark(x, y, panelIndex, now);
  if (result === 'found') sound.found(state.streak);
  else if (result === 'wrong') sound.wrong();
  else if (result === 'cleared') {
    if (state.screen === 'win') sound.fanfare(); else sound.levelClear();
  } else if (result === 'over') sound.gameOver();
  announce();
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

canvas.addEventListener('pointerdown', (event) => {
  sound.unlock();
  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * VIEW_W;
  const y = ((event.clientY - bounds.top) / bounds.height) * VIEW_H;

  if (inside(BUTTONS.sound, x, y)) { sound.toggleMute(); return; }
  if (inside(BUTTONS.pause, x, y)) {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
    return;
  }
  if (inside(BUTTONS.hint, x, y)) {
    if (state.useHint(performance.now() / 1000)) sound.hint();
    announce();
    return;
  }
  if (state.screen !== 'playing') {
    const hit = overlayButtons(state).find((b) => inside(b, x, y));
    if (hit) act(hit.id);
    return;
  }
  PANELS.forEach((panel, i) => {
    if (inside(panel, x, y)) markAt(i, x - panel.x, y - panel.y);
  });
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  // Holding a key down must not fire discrete actions repeatedly: a held H
  // would burn every hint, a held Space would skip past the clear card, and
  // a held P would flicker pause. Reticle movement keys may repeat.
  const movement = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'];
  if (event.repeat && !movement.includes(key)) return;
  sound.unlock();
  if (key === 'm') { sound.toggleMute(); return; }
  if (key === 'p' || key === 'escape') {
    if (state.screen === 'playing') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'playing';
    return;
  }
  if (state.screen !== 'playing') {
    if (key === 'enter' || key === ' ') {
      const first = overlayButtons(state)[0];
      if (first) act(first.id);
      event.preventDefault();
    }
    return;
  }
  if (key === 'h') {
    if (state.useHint(performance.now() / 1000)) sound.hint();
    announce();
    return;
  }
  if (key === 'r') { state.retryLevel(); announce(); return; }
  const step = event.shiftKey ? 28 : 13;
  const moves = {
    arrowleft: [-step, 0], arrowright: [step, 0],
    arrowup: [0, -step], arrowdown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (moves[key]) {
    reticle.active = true;
    reticle.x = Math.max(8, Math.min(584, reticle.x + moves[key][0]));
    reticle.y = Math.max(8, Math.min(544, reticle.y + moves[key][1]));
    event.preventDefault();
  } else if (key === 'tab') {
    reticle.active = true;
    reticle.panel = reticle.panel === 0 ? 1 : 0;
    event.preventDefault();
  } else if ((key === ' ' || key === 'enter') && reticle.active) {
    markAt(reticle.panel, reticle.x, reticle.y);
    event.preventDefault();
  }
});

let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  if (!frozen) {
    if (state.tick(dt, now) === 'over') sound.gameOver();
  }
  const time = frozen ? frozen.time : now;
  const scaleX = canvas.width / VIEW_W;
  ctx.setTransform(scaleX, 0, 0, canvas.height / VIEW_H, 0, 0);
  drawFrame(ctx, state, time, frozen ? frozen.now : now, sound.isMuted(), reticle.active ? reticle : null);
  drawOverlay(ctx, state);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
