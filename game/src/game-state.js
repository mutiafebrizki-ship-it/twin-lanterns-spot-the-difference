// The rules of Twin Lanterns in one place: timer, score, mistakes, hints and
// what counts as finding a difference. The renderer only reads this state;
// main.js feeds it clicks and clock ticks.

import { LEVELS } from './levels.js';

export const MAX_MISTAKES = 5;
export const WRONG_TIME_PENALTY = 5;
export const HINT_COST = 50;

export class GameState {
  constructor() {
    this.screen = 'title'; // title | playing | paused | level-clear | game-over | win
    this.levelIndex = 0;
    this.score = 0;
    this.scoreAtLevelStart = 0;
    this.totalFound = 0;
    this.resetLevelFields();
    this.timeLeft = this.level.seconds;
    this.hintsLeft = this.level.hints;
  }

  toTitle() {
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.totalFound = 0;
    this.resetLevelFields();
    this.timeLeft = this.level.seconds;
    this.hintsLeft = this.level.hints;
  }

  resetLevelFields() {
    this.found = new Set();
    this.mistakes = 0;
    this.hintsLeft = 0;
    this.hintsUsed = 0;
    this.streak = 0;
    this.timeLeft = 0;
    this.hintTarget = null; // {x, y, until}
    this.wrongMarks = []; // {x, y, panel, until}
    this.sparkles = []; // {x, y, born}
    this.message = '';
    this.messageUntil = 0;
    this.lastBonus = 0;
  }

  get level() {
    return LEVELS[this.levelIndex];
  }

  get remaining() {
    return this.level.differences.length - this.found.size;
  }

  // Flags the painter switches on for the twin picture.
  get twinFlags() {
    return new Set(this.level.differences.map((d) => d.id));
  }

  startCampaign(levelIndex = 0) {
    this.score = 0;
    this.totalFound = 0;
    this.startLevel(levelIndex);
  }

  startLevel(levelIndex) {
    this.levelIndex = levelIndex;
    this.scoreAtLevelStart = this.score;
    this.resetLevelFields();
    this.timeLeft = this.level.seconds;
    this.hintsLeft = this.level.hints;
    this.screen = 'playing';
    this.say(`${this.level.name}: find ${this.level.differences.length} differences!`, 3.2);
  }

  retryLevel() {
    this.score = this.scoreAtLevelStart;
    // Finds from the abandoned attempt no longer count toward the campaign.
    this.totalFound -= this.found.size;
    this.startLevel(this.levelIndex);
  }

  say(text, seconds, now = performance.now() / 1000) {
    this.message = text;
    this.messageUntil = now + seconds;
  }

  // A click at scene coordinates (x, y) on either panel. Returns what happened
  // so main.js can play the right sound: 'found' | 'wrong' | 'already' | null.
  mark(x, y, panel, now) {
    if (this.screen !== 'playing') return null;
    let nearest = null;
    let nearestDist = Infinity;
    for (const d of this.level.differences) {
      const dist = Math.hypot(x - d.x, y - d.y);
      if (dist < nearestDist) {
        nearest = d;
        nearestDist = dist;
      }
    }
    if (nearest && nearestDist <= nearest.r + 8) {
      if (this.found.has(nearest.id)) {
        this.say('You already found that one.', 1.6, now);
        return 'already';
      }
      this.found.add(nearest.id);
      this.totalFound += 1;
      this.streak += 1;
      const points = 100 + (this.streak - 1) * 20;
      this.score += points;
      this.sparkles.push({ x: nearest.x, y: nearest.y, born: now });
      if (this.hintTarget && this.hintTarget.id === nearest.id) this.hintTarget = null;
      if (this.remaining === 0) {
        this.lastBonus = Math.ceil(this.timeLeft) * 10;
        this.score += this.lastBonus;
        this.screen = this.levelIndex === LEVELS.length - 1 ? 'win' : 'level-clear';
        return 'cleared';
      }
      this.say(`${nearest.label}  +${points}`, 2.2, now);
      return 'found';
    }
    // A wrong guess costs points, time and one of five mistakes.
    this.mistakes += 1;
    this.streak = 0;
    this.score = Math.max(0, this.score - 30);
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_TIME_PENALTY);
    this.wrongMarks.push({ x, y, panel, until: now + 0.9 });
    if (this.mistakes >= MAX_MISTAKES || this.timeLeft <= 0) {
      // The time penalty can burn the last seconds: end the night at once
      // instead of leaving the player clicking at 0:00 until the next tick.
      this.screen = 'game-over';
      return 'over';
    }
    this.say(`Not there — ${WRONG_TIME_PENALTY} seconds lost.`, 1.8, now);
    return 'wrong';
  }

  useHint(now) {
    if (this.screen !== 'playing' || this.hintsLeft <= 0) return false;
    const unfound = this.level.differences.filter((d) => !this.found.has(d.id));
    if (unfound.length === 0) return false;
    const target = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintsLeft -= 1;
    this.hintsUsed += 1;
    this.score = Math.max(0, this.score - HINT_COST);
    this.hintTarget = { id: target.id, x: target.x, y: target.y, until: now + 2.6 };
    this.say('A lantern glows near one difference…', 2.2, now);
    return true;
  }

  // Advance the clock; returns 'over' when time runs out.
  tick(dt, now) {
    this.wrongMarks = this.wrongMarks.filter((m) => m.until > now);
    this.sparkles = this.sparkles.filter((s) => now - s.born < 0.9);
    if (this.hintTarget && this.hintTarget.until <= now) this.hintTarget = null;
    if (this.screen !== 'playing') return null;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.screen = 'game-over';
      return 'over';
    }
    return null;
  }

  // One to three stars for the level just cleared.
  stars() {
    const flaws = this.mistakes + this.hintsUsed;
    if (flaws === 0) return 3;
    if (flaws <= 2) return 2;
    return 1;
  }
}
