// Shared geometry for the twin pictures. The painter draws every prop at these
// coordinates and the level definitions point their differences at the same
// spots, so a clickable difference always sits exactly on the thing that changed.

export const SCENE_W = 592;
export const SCENE_H = 552;

// Where each changeable prop lives in scene coordinates (x, y, click radius).
export const PROPS = {
  moonCrater:    { x: 500, y: 82,  r: 34 },
  brightStar:    { x: 306, y: 56,  r: 28 },
  lanternTeal:   { x: 296, y: 144, r: 32 },
  lanternGone:   { x: 136, y: 209, r: 30 },
  pagodaWindow:  { x: 128, y: 269, r: 26 },
  buntingFlag:   { x: 405, y: 282, r: 26 },
  catOnRoof:     { x: 252, y: 290, r: 28 },
  awningStripe:  { x: 494, y: 322, r: 28 },
  balloonColour: { x: 406, y: 340, r: 30 },
  signGlyph:     { x: 296, y: 372, r: 30 },
  umbrella:      { x: 203, y: 386, r: 34 },
  jarColour:     { x: 482, y: 400, r: 26 },
  fruitPile:     { x: 68,  y: 406, r: 28 },
  crateStamp:    { x: 50,  y: 448, r: 28 },
  boatFlag:      { x: 514, y: 452, r: 26 },
  duck:          { x: 268, y: 522, r: 28 },
};

// The three market stalls: left edges, all sharing the same roofline and counter.
export const STALLS = [
  { x: 24,  w: 172 },
  { x: 210, w: 172 },
  { x: 396, w: 172 },
];
export const AWNING_TOP = 304;
export const AWNING_LIP = 340;
export const COUNTER_TOP = 420;
export const QUAY_Y = 462;
export const WATER_Y = 486;

// A sagging wire between two poles. Returns the wire height at fraction t and
// the lantern centres hung along it, so painter and differences agree.
export function lanternString(x0, y0, x1, y1, sag, count) {
  const wireY = (t) => y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
  const lanterns = [];
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    lanterns.push({ x: x0 + (x1 - x0) * t, y: wireY(t) + 20, t });
  }
  return { x0, y0, x1, y1, sag, wireY, lanterns };
}

// String A carries the teal-lantern difference at its middle lantern (index 4).
export const STRING_A = lanternString(30, 84, 562, 84, 40, 9);
// String B loses its third lantern (index 2) in the twin picture.
export const STRING_B = lanternString(30, 168, 562, 158, 36, 11);

// Bunting strung above the stalls; flag index 10 is the one that can vanish.
export const BUNTING = { x0: 24, y0: 252, x1: 568, y1: 252, sag: 22, flags: 15, missingIndex: 10 };
export function buntingPoint(t) {
  return {
    x: BUNTING.x0 + (BUNTING.x1 - BUNTING.x0) * t,
    y: BUNTING.y0 + BUNTING.sag * 4 * t * (1 - t),
  };
}
