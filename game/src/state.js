// One game's mutable state: ship, fuel, hull, clock, credits, targets, log and
// the transient effects (scan pulse, discovery banner, upgrade offer) the HUD reads.
import { MISSION_SECONDS, SHIP } from './config.js';
import { createTargets } from './planets.js';

export function createSurveyState() {
  return {
    ship: { x: 190, y: 210, vx: 0, vy: 0, angle: 0, thrusting: false, trail: [] },
    fuel: 100,
    fuelMax: 100,
    hull: 100,
    clock: MISSION_SECONDS,
    credits: 0,
    targets: createTargets(),
    surveyedCount: 0,
    log: [],
    banner: null, // { title, detail, until }
    scanPulse: null, // { x, y, r, maxR }
    scanCooldown: 0,
    surveyCooldown: 0,
    scanRange: 260,
    upgradeOffer: null, // { kind: 'derelict-cache' } while the player must choose
    upgradeTaken: null, // 'tank' | 'scanner'
    beltWarning: false,
    beltInside: false,
    waypoint: null, // { x, y } plotted with a mouse click
    navTarget: null, // target id the HUD points at
    over: false,
    overReason: '',
    elapsed: 0,
    bestCredits: 0,
    stats: { scans: 0, surveys: 0, refuels: 0, distanceFlown: 0 },
  };
}

/** Seconds of mission time used, for log timestamps. */
export function elapsedSeconds(state) {
  return MISSION_SECONDS - state.clock;
}

/** "MM:SS" for a duration in seconds. */
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** End the mission with a reason the debrief screen can show. */
export function endMission(state, reason) {
  if (state.over) return;
  state.over = true;
  state.overReason = reason;
  state.banner = null;
  state.upgradeOffer = null;
}
