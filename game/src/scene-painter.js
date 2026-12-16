// Paints the lantern-festival harbor procedurally on a 2D canvas — no image
// assets anywhere. The same scene is painted twice per frame: once plain and
// once with a set of difference flags switched on, which is what makes the
// twin picture differ. Everything is deterministic for a given level seed so
// both pictures match pixel for pixel except where a flag changes a prop.

import {
  SCENE_W, SCENE_H, STALLS, AWNING_TOP, AWNING_LIP, COUNTER_TOP,
  QUAY_Y, WATER_Y, STRING_A, STRING_B, BUNTING, buntingPoint,
} from './scene-layout.js';

// Small seeded generator: same seed, same stars, same crowd, both pictures.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// A paper lantern: warm glow, ribbed body, dark caps and a tassel.
function lantern(ctx, x, y, r, colour, time, phase) {
  const flicker = 0.92 + 0.08 * Math.sin(time * 2.4 + phase);
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255,190,90,0.40)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.6 * flicker, 0, Math.PI * 2);
  ctx.fill();

  ellipse(ctx, x, y, r, r * 0.86, colour);
  ctx.strokeStyle = 'rgba(90,20,20,0.35)';
  ctx.lineWidth = 1;
  for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * Math.sqrt(1 - k * k) * 0.98), r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x - r * 0.34, y - r * 0.34, r * 0.3, r * 0.2, 'rgba(255,240,200,0.55)');
  rect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.2, '#5a2e1e');
  rect(ctx, x - r * 0.34, y + r * 0.78, r * 0.68, r * 0.2, '#5a2e1e');
  ctx.strokeStyle = '#e8c547';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.98);
  ctx.lineTo(x, y + r * 1.5);
  ctx.stroke();
  circle(ctx, x, y + r * 1.56, r * 0.12, '#e8c547');
}

function paintSky(ctx, level, flags, time) {
  const p = level.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(0.55, p.skyMid);
  sky.addColorStop(1, p.skyGlow);
  rect(ctx, 0, 0, SCENE_W, 420, sky);

  // Stars, thinning out near the glowing horizon.
  const rand = rng(level.seed);
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * SCENE_W;
    const y = rand() * 300;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + i * 1.7));
    ctx.globalAlpha = tw * (1 - y / 380);
    circle(ctx, x, y, rand() < 0.12 ? 1.9 : 1.1, '#fff6dd');
  }
  ctx.globalAlpha = 1;

  // The extra star that only the twin picture has.
  if (flags.has('brightStar')) {
    const x = 306; const y = 56;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 26);
    glow.addColorStop(0, 'rgba(255,246,200,0.85)');
    glow.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6dd';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y);
    ctx.moveTo(x, y - 13); ctx.lineTo(x, y + 13);
    ctx.stroke();
    circle(ctx, x, y, 3.4, '#ffffff');
  }

  // Moon with a halo; the twin moon grows extra craters.
  const mx = 500; const my = 82;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 92);
  halo.addColorStop(0, 'rgba(255,238,190,0.5)');
  halo.addColorStop(1, 'rgba(255,238,190,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(mx, my, 92, 0, Math.PI * 2); ctx.fill();
  circle(ctx, mx, my, 34, '#f7e8bd');
  circle(ctx, mx - 12, my - 8, 6, 'rgba(214,192,140,0.7)');
  circle(ctx, mx + 8, my + 14, 4.5, 'rgba(214,192,140,0.7)');
  if (flags.has('moonCrater')) {
    circle(ctx, mx + 14, my - 14, 7, 'rgba(190,164,110,0.85)');
    circle(ctx, mx - 4, my + 4, 5, 'rgba(190,164,110,0.85)');
    circle(ctx, mx + 18, my + 6, 3.6, 'rgba(190,164,110,0.85)');
  }

  // Slow clouds drifting across the dusk.
  ctx.fillStyle = 'rgba(38,28,74,0.55)';
  const drift = (time * 3) % 700;
  for (const [cx, cy, s] of [[120, 66, 1], [330, 104, 0.75], [452, 44, 0.6], [210, 140, 0.55]]) {
    const x = ((cx + drift) % 700) - 60;
    ellipse(ctx, x, cy, 52 * s, 13 * s, 'rgba(38,28,74,0.55)');
    ellipse(ctx, x + 30 * s, cy + 5 * s, 38 * s, 10 * s, 'rgba(38,28,74,0.55)');
    ellipse(ctx, x - 34 * s, cy + 6 * s, 34 * s, 9 * s, 'rgba(38,28,74,0.55)');
  }

  // Floating sky lanterns rising in the distance.
  const rand2 = rng(level.seed + 77);
  for (let i = 0; i < 16; i += 1) {
    const x = 30 + rand2() * 530;
    const baseY = 90 + rand2() * 190;
    const y = baseY - ((time * 4 + i * 13) % 26);
    ctx.globalAlpha = 0.5 + rand2() * 0.4;
    ellipse(ctx, x, y, 4.5, 5.5, '#ffb45e');
    circle(ctx, x, y, 9, 'rgba(255,170,80,0.18)');
  }
  ctx.globalAlpha = 1;

  if (level.fireworks) paintFireworks(ctx, time);
}

function paintFireworks(ctx, time) {
  const bursts = [
    { x: 176, y: 92, colour: '#ffd166', phase: 0 },
    { x: 392, y: 66, colour: '#ef6aa5', phase: 1.4 },
    { x: 528, y: 158, colour: '#6ee7d8', phase: 2.6 },
  ];
  for (const b of bursts) {
    const cycle = ((time + b.phase) % 3.6) / 3.6;
    const radius = 12 + cycle * 46;
    ctx.globalAlpha = Math.max(0, 1 - cycle * 1.15);
    ctx.strokeStyle = b.colour;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 14; i += 1) {
      const a = (i / 14) * Math.PI * 2 + b.phase;
      ctx.beginPath();
      ctx.moveTo(b.x + Math.cos(a) * radius * 0.55, b.y + Math.sin(a) * radius * 0.55);
      ctx.lineTo(b.x + Math.cos(a) * radius, b.y + Math.sin(a) * radius);
      ctx.stroke();
      circle(ctx, b.x + Math.cos(a) * radius, b.y + Math.sin(a) * radius, 2, b.colour);
    }
  }
  ctx.globalAlpha = 1;
}

function paintMountains(ctx, level) {
  const p = level.palette;
  poly(ctx, [[0, 352], [70, 292], [150, 330], [238, 278], [330, 332], [420, 286], [505, 334], [592, 296], [592, 420], [0, 420]], p.mountainFar);
  poly(ctx, [[0, 392], [96, 330], [196, 376], [300, 326], [408, 380], [500, 338], [592, 382], [592, 440], [0, 440]], p.mountainNear);
  // A scatter of far-off house lights on the slopes.
  const rand = rng(level.seed + 31);
  for (let i = 0; i < 26; i += 1) {
    ctx.globalAlpha = 0.35 + rand() * 0.55;
    rect(ctx, rand() * SCENE_W, 316 + rand() * 66, 3, 4, p.windowLit);
  }
  ctx.globalAlpha = 1;
}

// One pagoda tier: a body with lit windows under a wide upturned roof.
function pagodaTier(ctx, cx, bodyY, bodyW, bodyH, roofW, p, litWindows, darkIndex) {
  rect(ctx, cx - bodyW / 2, bodyY, bodyW, bodyH, '#3a2340');
  const winW = 11; const winH = 15;
  const gap = bodyW / (litWindows + 1);
  for (let i = 0; i < litWindows; i += 1) {
    const wx = cx - bodyW / 2 + gap * (i + 1) - winW / 2;
    const wy = bodyY + bodyH / 2 - winH / 2;
    rect(ctx, wx - 2, wy - 2, winW + 4, winH + 4, '#241631');
    rect(ctx, wx, wy, winW, winH, i === darkIndex ? '#1c1230' : p.windowLit);
    if (i !== darkIndex) rect(ctx, wx + winW / 2 - 0.75, wy, 1.5, winH, 'rgba(120,70,20,0.6)');
  }
  const ry = bodyY;
  poly(ctx, [
    [cx - roofW / 2, ry + 4], [cx - roofW / 2 + 12, ry - 12], [cx, ry - 20],
    [cx + roofW / 2 - 12, ry - 12], [cx + roofW / 2, ry + 4],
    [cx + roofW / 2 - 16, ry + 2], [cx - roofW / 2 + 16, ry + 2],
  ], p.roof);
  ctx.strokeStyle = 'rgba(232,197,71,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - roofW / 2, ry + 4);
  ctx.quadraticCurveTo(cx, ry - 14, cx + roofW / 2, ry + 4);
  ctx.stroke();
}

function paintPagoda(ctx, level, flags) {
  const p = level.palette;
  const cx = 128;
  // Spire with golden rings.
  ctx.strokeStyle = '#e8c547';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, 108); ctx.lineTo(cx, 140); ctx.stroke();
  circle(ctx, cx, 104, 5, '#e8c547');
  for (const y of [116, 124, 132]) {
    ctx.beginPath(); ctx.ellipse(cx, y, 8, 3, 0, 0, Math.PI * 2); ctx.stroke();
  }
  pagodaTier(ctx, cx, 140, 44, 34, 84, p, 1, -1);
  pagodaTier(ctx, cx, 190, 62, 40, 112, p, 3, -1);
  // The middle window of this tier is the one that can go dark.
  pagodaTier(ctx, cx, 246, 82, 46, 142, p, 3, flags.has('pagodaWindow') ? 1 : -1);
  pagodaTier(ctx, cx, 308, 104, 52, 176, p, 4, -1);
  // Warm light spilling from the pagoda door.
  const spill = ctx.createRadialGradient(cx, 356, 4, cx, 356, 70);
  spill.addColorStop(0, 'rgba(255,200,110,0.35)');
  spill.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = spill;
  ctx.beginPath(); ctx.arc(cx, 356, 70, 0, Math.PI * 2); ctx.fill();
}

function paintRooftops(ctx, level) {
  const p = level.palette;
  const rand = rng(level.seed + 53);
  let x = 386;
  while (x < 592) {
    const w = 44 + rand() * 30;
    const h = 34 + rand() * 30;
    rect(ctx, x, 352 - h, w, h + 30, p.roof);
    poly(ctx, [[x - 5, 352 - h], [x + w / 2, 352 - h - 18], [x + w + 5, 352 - h]], p.roof);
    for (let i = 0; i < 3; i += 1) {
      if (rand() < 0.75) rect(ctx, x + 7 + rand() * (w - 16), 352 - h + 9 + rand() * (h - 18), 6, 8, p.windowLit);
    }
    x += w + 4;
  }
}

// A wire of lanterns between the two bamboo poles.
function paintString(ctx, level, flags, time, string, size, special) {
  const p = level.palette;
  ctx.strokeStyle = 'rgba(20,14,34,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const t = i / 40;
    const x = string.x0 + (string.x1 - string.x0) * t;
    const y = string.wireY(t);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  string.lanterns.forEach((spot, i) => {
    if (special === 'gone' && i === 2 && flags.has('lanternGone')) return;
    ctx.strokeStyle = 'rgba(20,14,34,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(spot.x, string.wireY(spot.t));
    ctx.lineTo(spot.x, spot.y - size * 0.95);
    ctx.stroke();
    let colour = p.lantern[i % p.lantern.length];
    if (special === 'teal' && i === 4 && flags.has('lanternTeal')) colour = '#2ec4b6';
    lantern(ctx, spot.x, spot.y, size, colour, time, i * 1.31);
  });
}

function paintBunting(ctx, level, flags) {
  const colours = ['#e2483d', '#f29b38', '#e8c547', '#3ec6b8', '#d94f70', '#7a5fd0'];
  ctx.strokeStyle = 'rgba(20,14,34,0.8)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= 40; i += 1) {
    const pt = buntingPoint(i / 40);
    if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
  }
  ctx.stroke();
  for (let i = 0; i < BUNTING.flags; i += 1) {
    if (i === BUNTING.missingIndex && flags.has('buntingFlag')) continue;
    const t0 = (i + 0.12) / BUNTING.flags;
    const t1 = (i + 0.88) / BUNTING.flags;
    const a = buntingPoint(t0);
    const b = buntingPoint(t1);
    poly(ctx, [[a.x, a.y], [b.x, b.y], [(a.x + b.x) / 2, Math.max(a.y, b.y) + 22]], colours[i % colours.length]);
  }
}

// A vendor silhouette behind a counter, head and shoulders in warm shadow.
function vendor(ctx, x, y, shirt, hatColour) {
  ellipse(ctx, x, y + 26, 17, 15, shirt);
  circle(ctx, x, y, 10.5, '#e8b08a');
  ellipse(ctx, x, y - 8, 15, 5, hatColour);
  ellipse(ctx, x, y - 12, 9, 6, hatColour);
  circle(ctx, x - 3.5, y + 1, 1.4, '#33241e');
  circle(ctx, x + 3.5, y + 1, 1.4, '#33241e');
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y + 4, 4, 0.25, Math.PI - 0.25); ctx.stroke();
}

function fruitPile(ctx, x, y, colour, leafColour) {
  const rows = [[-16, 0], [0, 0], [16, 0], [-8, -11], [8, -11], [0, -21]];
  for (const [dx, dy] of rows) {
    circle(ctx, x + dx, y + dy, 9.5, colour);
    ellipse(ctx, x + dx - 3, y + dy - 3.5, 3.4, 2.2, 'rgba(255,255,255,0.4)');
  }
  ellipse(ctx, x + 2, y - 31, 6, 3, leafColour);
  rect(ctx, x - 27, y + 7, 54, 8, '#6b4230');
}

function jarRow(ctx, x, y, colours) {
  colours.forEach((colour, i) => {
    const jx = x + i * 42;
    ellipse(ctx, jx, y, 15, 17, colour);
    rect(ctx, jx - 8, y - 21, 16, 7, '#5a2e1e');
    ellipse(ctx, jx - 5, y - 6, 4.5, 7, 'rgba(255,255,255,0.35)');
    ctx.strokeStyle = 'rgba(255,240,200,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(jx, y + 3, 13, 12, 0, 0.3, Math.PI - 0.3); ctx.stroke();
  });
}

function fabricRolls(ctx, x, y, colours) {
  colours.forEach((colour, i) => {
    const rx = x + i * 30;
    rect(ctx, rx - 9, y - 34, 18, 40, colour);
    ellipse(ctx, rx, y - 34, 9, 4.5, 'rgba(255,255,255,0.45)');
    rect(ctx, rx - 9, y - 16, 18, 4, 'rgba(0,0,0,0.22)');
  });
}

// One market stall: striped awning, glowing interior, goods on the counter.
function paintStall(ctx, level, flags, time, stall, index) {
  const p = level.palette;
  const { x, w } = stall;
  const [stripeA, stripeB] = p.awnings[index];

  // Interior glow and back shelves.
  const glow = ctx.createLinearGradient(0, AWNING_LIP, 0, QUAY_Y);
  glow.addColorStop(0, '#8a4a3d');
  glow.addColorStop(1, p.stallWall);
  rect(ctx, x + 4, AWNING_LIP - 6, w - 8, QUAY_Y - AWNING_LIP + 6, glow);
  rect(ctx, x + 12, 372, w - 24, 5, 'rgba(0,0,0,0.28)');
  const rand = rng(level.seed + index * 101);
  for (let i = 0; i < 7; i += 1) {
    const bx = x + 18 + i * ((w - 36) / 6);
    rect(ctx, bx - 5, 348 + rand() * 6, 10, 20, ['#c95d63', '#3ec6b8', '#e8c547', '#d94f70'][i % 4]);
    rect(ctx, bx - 2.5, 342 + rand() * 6, 5, 8, '#5a2e1e');
  }

  // Posts.
  rect(ctx, x + 2, AWNING_LIP - 10, 7, QUAY_Y - AWNING_LIP + 10, p.stallWood);
  rect(ctx, x + w - 9, AWNING_LIP - 10, 7, QUAY_Y - AWNING_LIP + 10, p.stallWood);

  // Vendor and goods, different wares at every stall.
  if (index === 0) {
    vendor(ctx, x + 128, 392, '#1f7a72', '#e8c547');
    fruitPile(ctx, x + 44, 406, flags.has('fruitPile') ? '#8a4b9e' : '#f07f2e', '#3e9e5a');
    fruitPile(ctx, x + 96, 410, '#d94f4f', '#3e9e5a');
  } else if (index === 1) {
    vendor(ctx, x + 40, 392, '#b83a6e', '#f2d8a7');
    // Lanterns for sale, glowing on the counter.
    lantern(ctx, x + 104, 398, 15, '#e2483d', time, 0.7);
    lantern(ctx, x + 140, 402, 12, '#f29b38', time, 2.1);
    jarRow(ctx, x + 108, 424, ['#3ec6b8']);
  } else {
    vendor(ctx, x + 132, 392, '#274b8f', '#e2483d');
    jarRow(ctx, x + 44, 400, ['#d94f70', flags.has('jarColour') ? '#3ec6b8' : '#e8c547', '#7a5fd0']);
    fabricRolls(ctx, x + 128, 420, ['#c93b4a', '#1f7a72']);
  }

  // Counter with plank lines and a warm front edge.
  rect(ctx, x - 2, COUNTER_TOP, w + 4, QUAY_Y - COUNTER_TOP, p.counter);
  rect(ctx, x - 2, COUNTER_TOP, w + 4, 6, '#a9764f');
  ctx.strokeStyle = 'rgba(60,32,18,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 1; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 6) * i, COUNTER_TOP + 6);
    ctx.lineTo(x + (w / 6) * i, QUAY_Y);
    ctx.stroke();
  }

  // Striped awning with a scalloped lip. The right stall's centre stripe is
  // the one that changes colour in the twin picture.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 8, AWNING_LIP);
  ctx.lineTo(x + 14, AWNING_TOP);
  ctx.lineTo(x + w - 14, AWNING_TOP);
  ctx.lineTo(x + w + 8, AWNING_LIP);
  ctx.closePath();
  ctx.clip();
  const stripeW = (w + 16) / 8;
  for (let i = 0; i < 8; i += 1) {
    let colour = i % 2 === 0 ? stripeA : stripeB;
    if (index === 2 && i === 4 && flags.has('awningStripe')) colour = '#2ec4b6';
    rect(ctx, x - 8 + i * stripeW, AWNING_TOP - 4, stripeW + 1, AWNING_LIP - AWNING_TOP + 8, colour);
  }
  const shade = ctx.createLinearGradient(0, AWNING_TOP, 0, AWNING_LIP);
  shade.addColorStop(0, 'rgba(255,255,255,0.16)');
  shade.addColorStop(1, 'rgba(0,0,0,0.22)');
  rect(ctx, x - 8, AWNING_TOP, w + 16, AWNING_LIP - AWNING_TOP, shade);
  ctx.restore();
  for (let i = 0; i < 8; i += 1) {
    const sx = x - 8 + stripeW * (i + 0.5);
    let colour = i % 2 === 0 ? stripeA : stripeB;
    if (index === 2 && i === 4 && flags.has('awningStripe')) colour = '#2ec4b6';
    ctx.beginPath();
    ctx.arc(sx, AWNING_LIP, stripeW / 2, 0, Math.PI);
    ctx.fillStyle = colour;
    ctx.fill();
  }
  rect(ctx, x + 10, AWNING_TOP - 5, w - 20, 6, p.stallWood);

  // Little lanterns swinging under the awning corners.
  lantern(ctx, x + 16, AWNING_LIP + 22, 10, p.lantern[index % p.lantern.length], time, index * 2.3);
  lantern(ctx, x + w - 16, AWNING_LIP + 22, 10, p.lantern[(index + 1) % p.lantern.length], time, index * 2.3 + 1.2);
}

// The middle stall's hanging sign: a sun in one picture, a crescent in the twin.
function paintSign(ctx, flags) {
  const x = 296; const y = 372;
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 34); ctx.lineTo(x - 16, y - 20);
  ctx.moveTo(x + 16, y - 34); ctx.lineTo(x + 16, y - 20);
  ctx.stroke();
  ctx.fillStyle = '#6b4230';
  ctx.beginPath();
  ctx.roundRect(x - 26, y - 21, 52, 42, 7);
  ctx.fill();
  ctx.strokeStyle = '#e8c547';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 21, y - 16, 42, 32, 5);
  ctx.stroke();
  if (flags.has('signGlyph')) {
    circle(ctx, x + 3, y, 11, '#f7e8bd');
    circle(ctx, x + 9, y - 4, 9.5, '#6b4230');
    circle(ctx, x - 13, y - 9, 2, '#fff6dd');
    circle(ctx, x - 15, y + 8, 1.6, '#fff6dd');
  } else {
    ctx.strokeStyle = '#ffb45e';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12);
      ctx.lineTo(x + Math.cos(a) * 16.5, y + Math.sin(a) * 16.5);
      ctx.stroke();
    }
    circle(ctx, x, y, 10, '#ffb45e');
    circle(ctx, x - 3.5, y - 1, 1.6, '#7a3b1e');
    circle(ctx, x + 3.5, y - 1, 1.6, '#7a3b1e');
    ctx.strokeStyle = '#7a3b1e';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, y + 2.5, 4.5, 0.3, Math.PI - 0.3); ctx.stroke();
  }
}

// A cat sitting on the middle awning, tail curled, watching the harbor.
function paintCat(ctx, flags) {
  if (flags.has('catOnRoof')) return;
  const x = 252; const y = 292;
  ctx.fillStyle = '#1d1430';
  ellipse(ctx, x, y + 6, 13, 11, '#1d1430');
  circle(ctx, x - 2, y - 9, 9, '#1d1430');
  poly(ctx, [[x - 10, y - 14], [x - 9, y - 24], [x - 3, y - 16]], '#1d1430');
  poly(ctx, [[x + 2, y - 16], [x + 7, y - 24], [x + 8, y - 13]], '#1d1430');
  ctx.strokeStyle = '#1d1430';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 11, y + 13);
  ctx.quadraticCurveTo(x + 26, y + 12, x + 24, y - 4);
  ctx.stroke();
  circle(ctx, x - 5.5, y - 10, 1.7, '#ffd166');
  circle(ctx, x + 1.5, y - 10, 1.7, '#ffd166');
}

// Festival-goers on the quay: an umbrella, a balloon, a child pointing.
function paintCrowd(ctx, flags, time) {
  const bob = Math.sin(time * 2) * 1.6;
  // Umbrella figure between the first two stalls.
  const ux = 203;
  ellipse(ctx, ux, 440, 11, 17, '#274b8f');
  circle(ctx, ux, 418, 8, '#e8b08a');
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ux + 6, 430); ctx.lineTo(ux + 2, 392); ctx.stroke();
  const umbColour = flags.has('umbrella') ? '#e06a2b' : '#1f9e94';
  ctx.beginPath();
  ctx.arc(ux, 392, 34, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = umbColour;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.6;
  for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.moveTo(ux, 360);
    ctx.quadraticCurveTo(ux + k * 30, 378, ux + k * 50, 392);
    ctx.stroke();
  }
  circle(ctx, ux, 357, 3.4, '#e8c547');

  // Balloon figure between the last two stalls.
  const bx = 389;
  ellipse(ctx, bx, 442, 10, 16, '#b83a6e');
  circle(ctx, bx, 420, 7.5, '#c98a5e');
  ellipse(ctx, bx, 413, 9, 4.5, '#33241e');
  ctx.strokeStyle = 'rgba(255,246,221,0.8)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(bx + 7, 432);
  ctx.quadraticCurveTo(bx + 20, 396, 406, 362 + bob);
  ctx.stroke();
  const balloonColour = flags.has('balloonColour') ? '#8a5fd0' : '#e2483d';
  ellipse(ctx, 406, 340 + bob, 17, 21, balloonColour);
  ellipse(ctx, 400, 332 + bob, 5.5, 8, 'rgba(255,255,255,0.45)');
  poly(ctx, [[402, 360 + bob], [410, 360 + bob], [406, 366 + bob]], balloonColour);

  // A child with a sparkler near the right stall, and an elder with a cane.
  const cx = 560;
  ellipse(ctx, cx, 448, 8, 12, '#e8c547');
  circle(ctx, cx, 432, 6.5, '#e8b08a');
  ctx.strokeStyle = '#fff6dd';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx - 6, 442); ctx.lineTo(cx - 18, 428); ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const a = time * 6 + i * 1.05;
    circle(ctx, cx - 19 + Math.cos(a) * 5, 427 + Math.sin(a) * 5, 1.5, '#ffd166');
  }
  ellipse(ctx, 36, 442, 10, 16, '#3a5a4a');
  circle(ctx, 36, 420, 7.5, '#c98a5e');
  ellipse(ctx, 36, 413, 10, 4, '#f2d8a7');
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(45, 434); ctx.lineTo(49, 460); ctx.stroke();
}

// Crates stacked at the left end of the quay; one carries a golden star stamp.
function paintCrates(ctx, flags) {
  const crate = (x, y, w, h) => {
    rect(ctx, x, y, w, h, '#7a5238');
    ctx.strokeStyle = 'rgba(46,26,14,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + w - 2, y + h - 2);
    ctx.moveTo(x + w - 2, y + 2); ctx.lineTo(x + 2, y + h - 2);
    ctx.stroke();
  };
  crate(28, 432, 44, 32);
  crate(76, 440, 36, 24);
  // Fruit spilling from the top crate.
  circle(ctx, 40, 430, 7, '#f07f2e');
  circle(ctx, 54, 428, 7, '#d94f4f');
  circle(ctx, 66, 431, 6.5, '#e8c547');
  if (!flags.has('crateStamp')) {
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? 9 : 4;
      const px = 50 + Math.cos(a) * r;
      const py = 448 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function paintQuayAndWater(ctx, level, time) {
  const p = level.palette;
  // Stone quay the stalls stand on.
  rect(ctx, 0, QUAY_Y, SCENE_W, WATER_Y - QUAY_Y, p.quay);
  rect(ctx, 0, QUAY_Y, SCENE_W, 5, p.quayEdge);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.6;
  for (let x = 24; x < SCENE_W; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, QUAY_Y + 6); ctx.lineTo(x - 6, WATER_Y); ctx.stroke();
  }
  // Warm pools of lantern light on the stones.
  for (const x of [110, 296, 482]) {
    const pool = ctx.createRadialGradient(x, QUAY_Y + 8, 4, x, QUAY_Y + 8, 86);
    pool.addColorStop(0, 'rgba(255,190,100,0.30)');
    pool.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.ellipse(x, QUAY_Y + 10, 86, 15, 0, 0, Math.PI * 2); ctx.fill();
  }

  // The harbor water, with shimmering reflections of the festival lights.
  const water = ctx.createLinearGradient(0, WATER_Y, 0, SCENE_H);
  water.addColorStop(0, p.waterTop);
  water.addColorStop(1, p.waterDeep);
  rect(ctx, 0, WATER_Y, SCENE_W, SCENE_H - WATER_Y, water);
  const rand = rng(level.seed + 909);
  const streakColours = ['rgba(255,180,90,', 'rgba(226,72,61,', 'rgba(62,198,184,', 'rgba(247,232,189,'];
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * SCENE_W;
    const y = WATER_Y + 5 + rand() * (SCENE_H - WATER_Y - 12);
    const len = 8 + rand() * 30;
    const wobble = Math.sin(time * 1.8 + i * 2.2) * 3;
    ctx.strokeStyle = `${streakColours[i % streakColours.length]}${0.14 + rand() * 0.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + wobble, y);
    ctx.lineTo(x + wobble + len, y);
    ctx.stroke();
  }
  // The moon's glittering path on the water.
  for (let i = 0; i < 12; i += 1) {
    const y = WATER_Y + 6 + i * 5;
    const w = 12 + i * 4 + Math.sin(time * 2.4 + i) * 5;
    ctx.strokeStyle = 'rgba(247,232,189,0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(500 - w / 2, y);
    ctx.lineTo(500 + w / 2, y);
    ctx.stroke();
  }
}

function paintBoats(ctx, level, flags, time) {
  const bob = Math.sin(time * 1.4) * 2;
  // Small rowing boat with a lantern on a pole, left of centre.
  const sx = 156; const sy = 522 + bob;
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx, sy - 34); ctx.stroke();
  lantern(ctx, sx, sy - 44, 10, '#f29b38', time, 3.3);
  poly(ctx, [[sx - 62, sy - 8], [sx + 62, sy - 8], [sx + 44, sy + 14], [sx - 44, sy + 14]], '#6b3a2e');
  rect(ctx, sx - 62, sy - 12, 124, 6, '#8a5238');
  ellipse(ctx, sx + 26, sy - 16, 9, 11, '#1f7a72');
  circle(ctx, sx + 26, sy - 30, 7, '#e8b08a');
  ellipse(ctx, sx + 26, sy - 36, 12, 4, '#e8c547');
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(sx + 30, sy - 14); ctx.lineTo(sx + 66, sy + 8); ctx.stroke();
  // Crates of lanterns waiting in the boat.
  lantern(ctx, sx - 34, sy - 18, 9, '#e2483d', time, 1.1);
  lantern(ctx, sx - 14, sy - 16, 8, '#e8c547', time, 2.2);

  // The festival boat on the right, sail furled, flag flying from the mast.
  const bx = 496; const by = 524 - bob;
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(bx, by - 8); ctx.lineTo(bx, by - 80); ctx.stroke();
  poly(ctx, [[bx, by - 74], [bx, by - 14], [bx - 46, by - 14]], '#f2e3c1');
  poly(ctx, [[bx, by - 74], [bx, by - 40], [bx - 24, by - 40]], '#e2483d');
  ctx.strokeStyle = 'rgba(90,58,34,0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(bx, by - 74); ctx.lineTo(bx - 46, by - 14); ctx.stroke();
  const flagColour = flags.has('boatFlag') ? '#2ec4b6' : '#e2483d';
  const wave = Math.sin(time * 5) * 3;
  poly(ctx, [[bx, by - 82], [bx + 30, by - 76 + wave], [bx, by - 68]], flagColour);
  circle(ctx, bx + 10, by - 75 + wave * 0.4, 3.4, '#fff6dd');
  poly(ctx, [[bx - 74, by - 10], [bx + 74, by - 10], [bx + 52, by + 16], [bx - 52, by + 16]], '#274b6e');
  rect(ctx, bx - 74, by - 15, 148, 7, '#8a5238');
  lantern(ctx, bx - 58, by - 30, 10, '#e8c547', time, 0.4);
  lantern(ctx, bx + 58, by - 30, 10, '#d94f70', time, 1.9);
  ellipse(ctx, bx + 30, by - 22, 9, 11, '#b83a6e');
  circle(ctx, bx + 30, by - 36, 7, '#c98a5e');
  ellipse(ctx, bx + 30, by - 42, 11, 4, '#f2d8a7');
}

// A duck paddling between the boats — present in one picture only.
function paintDuck(ctx, flags, time) {
  if (flags.has('duck')) return;
  const x = 268 + Math.sin(time * 0.9) * 4;
  const y = 522 + Math.sin(time * 2.2) * 1.6;
  ctx.strokeStyle = 'rgba(247,232,189,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 10, 30, 6, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  ellipse(ctx, x, y, 19, 11, '#f2e3c1');
  poly(ctx, [[x - 17, y - 2], [x - 28, y - 12], [x - 12, y + 3]], '#e3cda3');
  ellipse(ctx, x - 2, y - 1, 11, 6.5, '#c9a86a');
  circle(ctx, x + 16, y - 11, 8.5, '#2e8a6e');
  poly(ctx, [[x + 23, y - 12], [x + 34, y - 9], [x + 23, y - 6]], '#f29b38');
  circle(ctx, x + 18.5, y - 13, 1.7, '#1d1430');
  rect(ctx, x + 8, y - 4, 7, 5, '#ffffff');
}

// Bamboo poles at both edges and two big foreground lanterns framing the scene.
function paintForeground(ctx, level, time) {
  const p = level.palette;
  for (const x of [30, 562]) {
    rect(ctx, x - 3.5, 70, 7, QUAY_Y - 70, '#4a5a3a');
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.8;
    for (let y = 104; y < QUAY_Y; y += 44) {
      ctx.beginPath(); ctx.moveTo(x - 3.5, y); ctx.lineTo(x + 3.5, y); ctx.stroke();
    }
    circle(ctx, x, 66, 6, '#e8c547');
  }
  ctx.strokeStyle = 'rgba(20,14,34,0.9)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(52, 26); ctx.stroke();
  lantern(ctx, 52, 52, 25, '#e2483d', time, 0.9);
  ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, 20); ctx.stroke();
  lantern(ctx, 540, 44, 22, '#f29b38', time, 2.4);
  // A soft vignette to settle the corners.
  const vig = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.42, SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.95);
  vig.addColorStop(0, 'rgba(10,6,26,0)');
  vig.addColorStop(1, 'rgba(10,6,26,0.34)');
  rect(ctx, 0, 0, SCENE_W, SCENE_H, vig);
  void p;
}

// Paints one whole picture. `flags` is the set of difference ids switched on
// for the twin; pass an empty set for the original.
export function paintScene(ctx, level, flags, time) {
  paintSky(ctx, level, flags, time);
  paintMountains(ctx, level);
  paintPagoda(ctx, level, flags);
  paintRooftops(ctx, level);
  paintString(ctx, level, flags, time, STRING_B, 13, 'gone');
  paintString(ctx, level, flags, time, STRING_A, 15, 'teal');
  paintBunting(ctx, level, flags);
  STALLS.forEach((stall, i) => paintStall(ctx, level, flags, time, stall, i));
  paintSign(ctx, flags);
  paintCat(ctx, flags);
  paintCrowd(ctx, flags, time);
  paintCrates(ctx, flags);
  paintQuayAndWater(ctx, level, time);
  paintBoats(ctx, level, flags, time);
  paintDuck(ctx, flags, time);
  paintForeground(ctx, level, time);
}
