// Surveying and refuelling: fly close to a scanned target and press E to bank
// its credits; dock at Harborlight Station and press R to refill fuel, the only
// place fuel comes from. Surveying Kite Comet also uncovers a hidden cache bonus.
import { SURVEY } from './config.js';
import { addLog } from './log.js';
import { endMission } from './state.js';
import { nearestTarget } from './planets.js';

/** Survey the nearest revealed, unsurveyed target in range. */
export function trySurvey(state) {
  if (state.over || state.surveyCooldown > 0) return null;
  const found = nearestTarget(
    state.targets,
    state.ship.x,
    state.ship.y,
    (t) => t.revealed && !t.surveyed && t.id !== 'harborlight',
  );
  if (!found || found.dist - found.target.r > SURVEY.surveyRange) {
    addLog(state, 'Survey: no scanned target in range. Scan first (Q), then fly close.');
    return null;
  }
  const t = found.target;
  state.surveyCooldown = SURVEY.surveyCooldown;
  t.surveyed = true;
  state.surveyedCount += 1;
  state.stats.surveys += 1;
  let gained = t.value;
  let extra = '';
  if (t.id === 'kite') {
    gained += SURVEY.cometCacheBonus;
    extra = ` + ${SURVEY.cometCacheBonus} cr hidden cache`;
  }
  state.credits += gained;
  state.banner = {
    title: `SURVEYED: ${t.name.toUpperCase()}`,
    detail: `${t.resource} banked: +${gained} cr${extra}. ${state.surveyedCount} of 8 targets surveyed.`,
    until: state.elapsed + 4,
  };
  addLog(state, `Surveyed ${t.name}: +${gained} cr${extra}. Total ${state.credits} cr.`);
  if (state.surveyedCount >= 8) {
    endMission(state, 'complete');
    addLog(state, `Mission complete: all 8 targets surveyed, ${state.credits} cr banked.`);
  }
  return t;
}

/** Refuel at Harborlight Station; anywhere else the key does nothing useful. */
export function tryRefuel(state) {
  if (state.over) return false;
  const station = state.targets.find((t) => t.id === 'harborlight');
  const d = Math.hypot(state.ship.x - station.x, state.ship.y - station.y);
  if (d - station.r > SURVEY.surveyRange + 14) {
    addLog(state, 'Refuel: dock at Harborlight Station first (fly into its ring).');
    return false;
  }
  if (state.fuel >= state.fuelMax - 0.5) {
    addLog(state, 'Refuel: tanks already full.');
    return false;
  }
  state.fuel = state.fuelMax;
  state.stats.refuels += 1;
  state.banner = { title: 'REFUELLED AT HARBORLIGHT', detail: `Tanks full (${state.fuelMax} fuel). Plan the next leg.`, until: state.elapsed + 4 };
  addLog(state, `Refuelled at Harborlight Station. Tanks full (${state.fuelMax}).`);
  return true;
}
