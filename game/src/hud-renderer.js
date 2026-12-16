// Draws the frame around the twin pictures: header with the differences-left
// counter, timer and score, the two framed panels with found markers, and the
// footer with messages and level progress. Scene painting lives in
// scene-painter.js; overlay cards live in overlay-screens.js.

import { SCENE_W, SCENE_H } from './scene-layout.js';
import { paintScene } from './scene-painter.js';
import { MAX_MISTAKES } from './game-state.js';
import { LEVELS } from './levels.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANELS = [
  { x: 36, y: 128, w: SCENE_W, h: SCENE_H, label: 'ORIGINAL' },
  { x: 652, y: 128, w: SCENE_W, h: SCENE_H, label: 'TWIN' },
];
export const BUTTONS = {
  hint: { x: 1012, y: 30, w: 118, h: 52 },
  pause: { x: 1142, y: 30, w: 52, h: 52 },
  sound: { x: 1202, y: 30, w: 52, h: 52 },
};

const INK = '#f7ecd2';
const GOLD = '#ffd166';

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function text(ctx, value, x, y, size, colour, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

// A small lantern glyph used as the game's logo mark.
function lanternGlyph(ctx, x, y, r) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.85, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e2483d'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,20,20,0.4)';
  ctx.lineWidth = 1.2;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * Math.sqrt(1 - k * k)), r * 0.85, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a2e1e';
  ctx.fillRect(x - r * 0.35, y - r * 1.02, r * 0.7, r * 0.22);
  ctx.fillRect(x - r * 0.35, y + r * 0.8, r * 0.7, r * 0.22);
}

function drawHeader(ctx, state, muted) {
  lanternGlyph(ctx, 58, 52, 21);
  text(ctx, 'TWIN LANTERNS', 92, 42, 31, INK, 'left', '800');
  text(ctx, 'spot the difference', 94, 72, 16, '#cbb8e8', 'left', '600');
  text(ctx, `Night ${state.levelIndex + 1} · ${state.level.name}`, 94, 96, 16, GOLD, 'left', '700');

  // The counter the whole game hangs on: how many differences remain.
  const pill = { x: 430, y: 24, w: 420, h: 74 };
  roundRect(ctx, pill.x, pill.y, pill.w, pill.h, 37, 'rgba(24,14,52,0.88)', 'rgba(255,209,102,0.65)');
  const left = state.remaining;
  const label = left === 1 ? '1 difference left' : `${left} differences left`;
  text(ctx, label, pill.x + pill.w / 2, pill.y + 27, 30, '#ffffff', 'center', '800');
  const total = state.level.differences.length;
  const dotGap = 26;
  const startX = pill.x + pill.w / 2 - ((total - 1) * dotGap) / 2;
  for (let i = 0; i < total; i += 1) {
    const found = i < state.found.size;
    ctx.beginPath();
    ctx.arc(startX + i * dotGap, pill.y + 56, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = found ? GOLD : 'rgba(255,255,255,0.18)';
    ctx.fill();
    if (found) {
      ctx.strokeStyle = '#7a4a12';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(startX + i * dotGap - 3.6, pill.y + 56);
      ctx.lineTo(startX + i * dotGap - 0.8, pill.y + 59);
      ctx.lineTo(startX + i * dotGap + 4, pill.y + 52.6);
      ctx.stroke();
    }
  }

  // Score, mistakes and clock on the right of the counter.
  text(ctx, `SCORE ${state.score}`, 878, 40, 21, INK, 'left', '800');
  // Round up so the clock reads the full allowance at the start of a night
  // and only reaches 0:00 when the time is actually gone.
  const shown = Math.ceil(state.timeLeft);
  const mins = Math.floor(shown / 60);
  const secs = shown % 60;
  const clock = `${mins}:${String(secs).padStart(2, '0')}`;
  const urgent = state.timeLeft <= 20 && state.screen === 'playing';
  text(ctx, clock, 878, 72, 27, urgent ? '#ff7a6e' : INK, 'left', '800');
  // All five mistake crosses must fit between the clock and the hint button
  // (which starts at x=1012); a wider pitch hid the last two underneath it.
  for (let i = 0; i < MAX_MISTAKES; i += 1) {
    const x = 944 + i * 15.5;
    ctx.strokeStyle = i < state.mistakes ? '#ff7a6e' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4.5, 67.5); ctx.lineTo(x + 4.5, 76.5);
    ctx.moveTo(x + 4.5, 67.5); ctx.lineTo(x - 4.5, 76.5);
    ctx.stroke();
  }

  // Hint / pause / sound buttons.
  const hb = BUTTONS.hint;
  const hintOn = state.hintsLeft > 0 && state.screen === 'playing';
  roundRect(ctx, hb.x, hb.y, hb.w, hb.h, 14, hintOn ? '#7a3b69' : 'rgba(60,48,92,0.7)', 'rgba(255,209,102,0.55)');
  lanternGlyph(ctx, hb.x + 26, hb.y + 26, 12);
  text(ctx, `Hint ×${state.hintsLeft}`, hb.x + 70, hb.y + 27, 19, hintOn ? '#ffffff' : '#9a8fc0', 'center', '800');

  const pb = BUTTONS.pause;
  roundRect(ctx, pb.x, pb.y, pb.w, pb.h, 14, 'rgba(36,24,72,0.9)', 'rgba(255,255,255,0.28)');
  ctx.fillStyle = INK;
  if (state.screen === 'paused') {
    ctx.beginPath();
    ctx.moveTo(pb.x + 19, pb.y + 15); ctx.lineTo(pb.x + 38, pb.y + 26); ctx.lineTo(pb.x + 19, pb.y + 37);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillRect(pb.x + 17, pb.y + 15, 6.5, 22);
    ctx.fillRect(pb.x + 29, pb.y + 15, 6.5, 22);
  }

  const sb = BUTTONS.sound;
  roundRect(ctx, sb.x, sb.y, sb.w, sb.h, 14, 'rgba(36,24,72,0.9)', 'rgba(255,255,255,0.28)');
  text(ctx, muted ? '✕' : '♪', sb.x + 26, sb.y + 27, 26, muted ? '#ff7a6e' : INK, 'center', '800');

  // Timer bar draining across the top of the pictures.
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.level.seconds));
  roundRect(ctx, 36, 112, VIEW_W - 72, 8, 4, 'rgba(255,255,255,0.14)');
  if (frac > 0) {
    roundRect(ctx, 36, 112, (VIEW_W - 72) * frac, 8, 4, urgent ? '#ff7a6e' : GOLD);
  }
}

function drawMarker(ctx, x, y, radius, time) {
  const pulse = 1 + Math.sin(time * 3.2) * 0.045;
  ctx.beginPath();
  ctx.arc(x, y, radius * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4.5;
  ctx.shadowColor = 'rgba(255,170,60,0.9)';
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, radius * pulse - 5.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Check badge at the ring's shoulder.
  const bx = x + radius * 0.72;
  const by = y - radius * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#2e9e5b'; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
  ctx.stroke();
}

function drawPanel(ctx, state, panel, panelIndex, time, reticle) {
  // Frame with a soft drop shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  roundRect(ctx, panel.x - 5, panel.y - 5, panel.w + 10, panel.h + 10, 20, '#2a1a4e', 'rgba(255,209,102,0.5)');
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 15);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  const flags = panelIndex === 1 ? state.twinFlags : new Set();
  paintScene(ctx, state.level, flags, time);

  // Rings on every difference found so far, mirrored on both pictures.
  for (const d of state.level.differences) {
    if (state.found.has(d.id)) drawMarker(ctx, d.x, d.y, d.r + 7, time);
  }
  // Sparkle burst where the latest find landed.
  for (const s of state.sparkles) {
    const age = performance.now() / 1000 - s.born;
    const grow = 14 + age * 66;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.9);
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + age * 2;
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * grow * 0.45, s.y + Math.sin(a) * grow * 0.45);
      ctx.lineTo(s.x + Math.cos(a) * grow, s.y + Math.sin(a) * grow);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // The hint lantern glow pulsing around an unfound difference.
  if (state.hintTarget) {
    const h = state.hintTarget;
    const pulse = 40 + Math.sin(time * 6) * 9;
    const glow = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, pulse + 26);
    glow.addColorStop(0, 'rgba(255,220,130,0.55)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(h.x, h.y, pulse + 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(h.x, h.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Red X where a wrong guess landed (only on the picture that was clicked).
  for (const m of state.wrongMarks) {
    if (m.panel !== panelIndex) continue;
    const remain = m.until - performance.now() / 1000;
    ctx.globalAlpha = Math.max(0, Math.min(1, remain / 0.5));
    ctx.strokeStyle = '#ff5a4e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 15, m.y - 15); ctx.lineTo(m.x + 15, m.y + 15);
    ctx.moveTo(m.x + 15, m.y - 15); ctx.lineTo(m.x - 15, m.y + 15);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Keyboard reticle, shown once the player starts using arrow keys.
  if (reticle && reticle.panel === panelIndex && state.screen === 'playing') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(reticle.x, reticle.y, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(reticle.x - 30, reticle.y); ctx.lineTo(reticle.x - 12, reticle.y);
    ctx.moveTo(reticle.x + 12, reticle.y); ctx.lineTo(reticle.x + 30, reticle.y);
    ctx.moveTo(reticle.x, reticle.y - 30); ctx.lineTo(reticle.x, reticle.y - 12);
    ctx.moveTo(reticle.x, reticle.y + 12); ctx.lineTo(reticle.x, reticle.y + 30);
    ctx.stroke();
  }
  ctx.restore();

  // ORIGINAL / TWIN chip.
  roundRect(ctx, panel.x + 14, panel.y + 14, 118, 32, 16, 'rgba(18,10,42,0.78)', 'rgba(255,209,102,0.6)');
  text(ctx, panel.label, panel.x + 73, panel.y + 31, 16, GOLD, 'center', '800');
}

function drawFooter(ctx, state, now) {
  // Message toast in the middle.
  if (state.message && now < state.messageUntil) {
    ctx.font = '700 21px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
    const w = ctx.measureText(state.message).width + 52;
    roundRect(ctx, VIEW_W / 2 - w / 2, 696, w, 44, 22, 'rgba(24,14,52,0.92)', 'rgba(255,209,102,0.6)');
    text(ctx, state.message, VIEW_W / 2, 719, 21, '#ffffff', 'center', '700');
  } else {
    text(ctx, 'Click a difference on either picture · H hint · P pause · arrows + Space work too',
      VIEW_W / 2, 719, 18, '#b7a8dd', 'center', '600');
  }
  // Night progress: three lanterns, lit as nights are cleared.
  LEVELS.forEach((level, i) => {
    const x = 70 + i * 58;
    const lit = i < state.levelIndex || (i === state.levelIndex && state.screen !== 'title');
    ctx.globalAlpha = lit ? 1 : 0.35;
    lanternGlyph(ctx, x, 716, 15);
    ctx.globalAlpha = 1;
    text(ctx, `${i + 1}`, x, 748, 15, lit ? GOLD : '#8a7cb8', 'center', '800');
    void level;
  });
  text(ctx, state.level.subtitle, VIEW_W - 36, 748, 16.5, '#b7a8dd', 'right', '600');
}

// Draws the whole play frame (overlays are drawn on top by overlay-screens).
export function drawFrame(ctx, state, time, now, muted, reticle) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#1b1038');
  bg.addColorStop(0.6, '#241448');
  bg.addColorStop(1, '#170d33');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Faint festival dots in the backdrop.
  ctx.fillStyle = 'rgba(255,209,102,0.07)';
  for (let x = 24; x < VIEW_W; x += 56) {
    for (let y = 20; y < VIEW_H; y += 56) {
      ctx.beginPath(); ctx.arc(x + ((y / 56) % 2) * 28, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawHeader(ctx, state, muted);
  PANELS.forEach((panel, i) => drawPanel(ctx, state, panel, i, time, reticle));
  drawFooter(ctx, state, now);
}
