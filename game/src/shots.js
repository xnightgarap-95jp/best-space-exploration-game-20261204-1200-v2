// Screenshot scenes. Each one plays the real rules forward from a fresh game
// with a fixed seed and a simple autopilot (steer at the nearest unsurveyed
// target, scan in range, survey up close, refuel when low), so every frame is
// what real play looks like and the same seed always gives the same frame.
import { BELT, FIELD, STEP } from './config.js';
import { createRandom, randomRange } from './random.js';
import { endMission } from './state.js';
import { updateShip } from './ship.js';
import { tryScan, updateScanPulse } from './scan.js';
import { trySurvey, tryRefuel } from './survey.js';
import { distance } from './planets.js';
import { SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY } from './render.js';

/** Steer keys toward (tx, ty): thrust along the largest axis error. */
function steerKeys(ship, tx, ty) {
  const keys = { up: false, down: false, left: false, right: false };
  if (tx > ship.x + 10) keys.right = true;
  else if (tx < ship.x - 10) keys.left = true;
  if (ty > ship.y + 10) keys.down = true;
  else if (ty < ship.y - 10) keys.up = true;
  return keys;
}

/** One autopilot step: pick a target, fly, scan, survey, refuel when low. */
function autopilotStep(state, dt) {
  const ship = state.ship;
  const station = state.targets.find((t) => t.id === 'harborlight');
  let goal = null;
  if (state.fuel < 22) goal = station;
  else {
    goal = state.targets.find((t) => t.revealed && !t.surveyed && t.id !== 'harborlight')
      || state.targets.find((t) => !t.revealed && t.id !== 'harborlight');
  }
  if (!goal) goal = station;
  const keys = steerKeys(ship, goal.x, goal.y);
  updateShip(state, keys, dt);
  const d = distance(ship.x, ship.y, goal.x, goal.y);
  if (goal.id === 'harborlight') {
    // Dock for fuel only when the tanks actually need it, not on every step.
    if (d - goal.r < 60 && state.fuel < 60) tryRefuel(state);
    return;
  }
  if (!goal.revealed && d - goal.r < 240) tryScan(state);
  if (goal.revealed && d - goal.r < 46) trySurvey(state);
}

/** Advance the world `seconds` with the autopilot, applying clock and belt rules. */
function runFor(state, seconds, stopWhen) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (state.over) break;
    autopilotStep(state, STEP);
    advanceClockAndBelt(state, STEP);
    if (stopWhen && stopWhen(state)) break;
  }
}

/** Shared per-step rules: the clock, belt hull damage, cooldowns and pulses. */
export function advanceClockAndBelt(state, dt) {
  state.elapsed += dt;
  state.clock = Math.max(0, state.clock - dt);
  state.scanCooldown = Math.max(0, state.scanCooldown - dt);
  state.surveyCooldown = Math.max(0, state.surveyCooldown - dt);
  updateScanPulse(state, dt);
  const inBelt = Math.abs(
    ((state.ship.x - BELT.cx) / BELT.rx) ** 2 + ((state.ship.y - BELT.cy) / BELT.ry) ** 2 - 1,
  ) < 0.22;
  state.beltInside = inBelt;
  if (inBelt) {
    state.hull = Math.max(0, state.hull - BELT.hullPerSecond * dt);
    if (!state.beltWarning) {
      state.beltWarning = true;
    }
  }
  if (state.clock <= 0 && !state.over) endMission(state, 'clock');
  if (state.hull <= 0 && !state.over) endMission(state, 'hull');
}

/**
 * Set `state` to the named scene and return the screen to draw over it.
 * cover: mid-flight with a fresh scan ring, thrust trail and log entries.
 * survey: frozen just after a survey banks credits, banner still up.
 * refuel: docked at Harborlight with the refuel banner still up.
 * end: the clock expired, debrief totals visible.
 */
export function stageShot(name, state) {
  if (name === 'survey') {
    runFor(state, 120, (s) => s.banner && s.banner.title.startsWith('SURVEYED'));
    // Re-arm the banner so it is still visible in the frame.
    if (state.banner) state.banner.until = state.elapsed + 4;
    return { screen: state.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'refuel') {
    state.fuel = 26;
    runFor(state, 120, (s) => s.stats.refuels > 0);
    // Pull away from the dock a little so the ship reads next to the station.
    for (let i = 0; i < Math.round(1.4 / STEP); i += 1) {
      updateShip(state, steerKeys(state.ship, 330, 330), STEP);
      advanceClockAndBelt(state, STEP);
    }
    if (state.banner) state.banner.until = state.elapsed + 4;
    return { screen: state.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'end') {
    // Survey a few targets first so the debrief shows real progress, then
    // let the clock run out.
    runFor(state, 42, null);
    state.clock = 3;
    runFor(state, 30, (s) => s.over);
    return { screen: SCREEN_OVER };
  }
  // cover: fly, scan and survey briefly, then fire one more scan so the ring
  // is expanding in the frame and the ship is mid-flight with a trail.
  runFor(state, 22, null);
  state.scanPulse = { x: state.ship.x, y: state.ship.y, r: 60, maxR: state.scanRange };
  if (state.banner) state.banner.until = state.elapsed + 4;
  return { screen: state.over ? SCREEN_OVER : SCREEN_PLAY };
}

/** The seeded starfield the renderer paints (positions inside the map column). */
export function makeStarfield(rng) {
  const stars = [];
  for (let i = 0; i < 150; i += 1) {
    stars.push({
      x: randomRange(rng, 8, FIELD.mapWidth - 8),
      y: randomRange(rng, FIELD.hudHeight + 8, FIELD.height - 8),
      r: randomRange(rng, 0.6, 2.1),
      tw: randomRange(rng, 0.4, 1.6),
    });
  }
  return stars;
}

export { createRandom };
