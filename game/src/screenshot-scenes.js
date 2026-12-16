// Deterministic scenes for the entry screenshots (?shot=cover|market|
// festival|finale). Each one puts the real game into a genuine mid-play state —
// some differences already ringed, several still hiding, the counter showing
// how many remain — and freezes the clock so the render is stable.

const SCENES = {
  // Night 1 with two of five found: the cover picture.
  cover: { level: 0, found: 2, timeLeft: 94, score: 240, mistakes: 1, hintsLeft: 2 },
  // Night 2 in the teal market, three of seven found.
  market: { level: 1, found: 3, timeLeft: 108, score: 890, mistakes: 1, hintsLeft: 2 },
  // Night 3 under fireworks, four of nine found.
  festival: { level: 2, found: 4, timeLeft: 121, score: 1740, mistakes: 2, hintsLeft: 1 },
  // The festival-complete card over the finished third night.
  finale: { level: 2, found: 9, timeLeft: 47, score: 2680, mistakes: 0, hintsLeft: 2, win: true },
};

export function applyShotScene(state, name) {
  const scene = SCENES[name];
  if (!scene) return null;
  state.startCampaign(scene.level);
  state.score = scene.score;
  state.scoreAtLevelStart = scene.score;
  state.timeLeft = scene.timeLeft;
  state.mistakes = scene.mistakes;
  state.hintsLeft = scene.hintsLeft;
  state.hintsUsed = state.level.hints - scene.hintsLeft;
  state.found = new Set(state.level.differences.slice(0, scene.found).map((d) => d.id));
  state.totalFound = scene.found;
  state.message = '';
  state.messageUntil = 0;
  if (scene.win) {
    state.screen = 'win';
    state.lastBonus = 470;
  }
  // Frozen clock: animations hold a photogenic pose, the timer does not drain.
  return { time: 2.4, now: 1000 };
}
