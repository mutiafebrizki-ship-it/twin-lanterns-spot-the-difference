// Title, pause, level-clear, game-over and festival-complete cards drawn over
// the twin pictures. Each screen exposes its buttons as plain rectangles so
// main.js can hit-test clicks and Enter presses against the same layout.

import { VIEW_W, VIEW_H } from './hud-renderer.js';
import { LEVELS } from './levels.js';

const CARD = { x: 340, y: 156, w: 600, h: 492 };

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function text(ctx, value, x, y, size, colour, align = 'center', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(12,6,32,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function card(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 28, 'rgba(30,18,64,0.97)', 'rgba(255,209,102,0.75)');
  ctx.restore();
  // A row of tiny lanterns along the card's top edge.
  const colours = ['#e2483d', '#f29b38', '#e8c547', '#3ec6b8', '#d94f70'];
  for (let i = 0; i < 9; i += 1) {
    const x = CARD.x + 52 + i * ((CARD.w - 104) / 8);
    const y = CARD.y + 30 + Math.sin(i * 1.2) * 5;
    ctx.strokeStyle = 'rgba(255,246,221,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, CARD.y + 6); ctx.lineTo(x, y - 11); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, 10, 8.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = colours[i % colours.length]; ctx.fill();
    ctx.fillStyle = '#5a2e1e';
    ctx.fillRect(x - 3.5, y - 11, 7, 3);
    ctx.fillRect(x - 3.5, y + 8, 7, 3);
  }
}

function button(ctx, rect, label, primary = true) {
  const grad = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  if (primary) {
    grad.addColorStop(0, '#e8604c');
    grad.addColorStop(1, '#c93b4a');
  } else {
    grad.addColorStop(0, '#43306e');
    grad.addColorStop(1, '#33235a');
  }
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16, grad, 'rgba(255,209,102,0.8)');
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 23, '#ffffff', 'center', '800');
}

function stars(ctx, count, cx, y) {
  for (let i = 0; i < 3; i += 1) {
    const x = cx + (i - 1) * 64;
    ctx.beginPath();
    for (let k = 0; k < 10; k += 1) {
      const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
      const r = k % 2 === 0 ? 26 : 11;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < count ? '#ffd166' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (i < count) { ctx.strokeStyle = '#b97e1e'; ctx.lineWidth = 2; ctx.stroke(); }
  }
}

// Button rectangles per screen; ids are what main.js acts on.
export function overlayButtons(state) {
  const cx = VIEW_W / 2;
  switch (state.screen) {
    case 'title':
      return [
        { id: 'play', x: cx - 150, y: 466, w: 300, h: 60, label: '▶  Start the festival' },
        ...LEVELS.map((level, i) => ({
          id: `level-${i}`,
          x: cx - 264 + i * 184,
          y: 542,
          w: 168,
          h: 56,
          label: `Night ${i + 1}`,
        })),
      ];
    case 'paused':
      return [
        { id: 'resume', x: cx - 140, y: 400, w: 280, h: 58, label: 'Resume' },
        { id: 'restart', x: cx - 140, y: 472, w: 280, h: 58, label: 'Restart night' },
        { id: 'title', x: cx - 140, y: 544, w: 280, h: 58, label: 'Back to title' },
      ];
    case 'level-clear':
      return [
        { id: 'next', x: cx - 150, y: 512, w: 300, h: 62, label: `Night ${state.levelIndex + 2} →` },
        { id: 'title', x: cx - 110, y: 588, w: 220, h: 48, label: 'Title' },
      ];
    case 'game-over':
      return [
        { id: 'retry', x: cx - 150, y: 512, w: 300, h: 62, label: 'Try this night again' },
        { id: 'title', x: cx - 110, y: 588, w: 220, h: 48, label: 'Title' },
      ];
    case 'win':
      return [
        { id: 'again', x: cx - 150, y: 540, w: 300, h: 62, label: 'Play the festival again' },
        { id: 'title', x: cx - 110, y: 616, w: 220, h: 48, label: 'Title' },
      ];
    default:
      return [];
  }
}

export function drawOverlay(ctx, state) {
  if (state.screen === 'playing') return;
  dim(ctx);
  card(ctx);
  const cx = VIEW_W / 2;
  const buttons = overlayButtons(state);

  if (state.screen === 'title') {
    text(ctx, 'TWIN LANTERNS', cx, 252, 54, '#ffd166', 'center', '800');
    text(ctx, 'spot the difference at the lantern festival', cx, 292, 20, '#e8dcff', 'center', '600');
    const lines = [
      'Two pictures of the festival harbor look almost the same —',
      'but the twin has been quietly rearranged.',
      '',
      'Click every difference on either picture before the lanterns',
      'burn down. Wrong guesses cost 5 seconds; five mistakes end',
      'the night. Hints glow near a difference you have missed.',
    ];
    lines.forEach((line, i) => text(ctx, line, cx, 322 + i * 26, 19.5, '#f7ecd2', 'center', '600'));
  } else if (state.screen === 'paused') {
    text(ctx, 'Paused', cx, 300, 46, '#ffd166', 'center', '800');
    text(ctx, 'The lanterns wait for you.', cx, 348, 20, '#e8dcff', 'center', '600');
  } else if (state.screen === 'level-clear') {
    text(ctx, `${state.level.name} complete!`, cx, 268, 40, '#ffd166', 'center', '800');
    stars(ctx, state.stars(), cx, 336);
    text(ctx, `Time bonus  +${state.lastBonus}`, cx, 402, 23, '#f7ecd2');
    text(ctx, `Score  ${state.score}`, cx, 440, 27, '#ffffff', 'center', '800');
    text(ctx, LEVELS[state.levelIndex + 1].subtitle, cx, 482, 17.5, '#b7a8dd', 'center', '600');
  } else if (state.screen === 'game-over') {
    const outOfTime = state.timeLeft <= 0;
    text(ctx, outOfTime ? 'The lanterns burned down' : 'Too many wrong guesses', cx, 278, 38, '#ff9a8a', 'center', '800');
    text(ctx, `You found ${state.found.size} of ${state.level.differences.length} differences`, cx, 336, 23, '#f7ecd2');
    text(ctx, `${state.remaining} still hiding in the twin picture.`, cx, 372, 20, '#e8dcff', 'center', '600');
    text(ctx, `Score  ${state.score}`, cx, 440, 27, '#ffffff', 'center', '800');
  } else if (state.screen === 'win') {
    text(ctx, 'Festival complete!', cx, 258, 46, '#ffd166', 'center', '800');
    stars(ctx, state.stars(), cx, 322);
    text(ctx, 'Every lantern, cat, duck and flag accounted for.', cx, 382, 20, '#e8dcff', 'center', '600');
    text(ctx, `Final score  ${state.score}`, cx, 440, 32, '#ffffff', 'center', '800');
    text(ctx, `Time bonus on the last night  +${state.lastBonus}`, cx, 482, 19, '#b7a8dd', 'center', '600');
  }

  for (const b of buttons) {
    button(ctx, b, b.label, !b.id.startsWith('level-') && b.id !== 'title');
  }
  if (state.screen === 'title') {
    LEVELS.forEach((level, i) => {
      const b = buttons[i + 1];
      text(ctx, `${level.differences.length} diffs · ${level.seconds}s`, b.x + b.w / 2, b.y + b.h + 18, 14.5, '#b7a8dd', 'center', '600');
    });
  }
}
