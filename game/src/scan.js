// Scanning: a pulse ring expands from the ship and answers with what it found.
// A scan reveals the nearest unscanned target in range, shows its resource and
// value, and costs a little fuel. Scanning the Anselm Derelict first reveals a
// hidden cache and opens a real choice: spend credits on a bigger fuel tank or
// on a long-range scanner. That choice changes the route that follows.
import { SHIP, SURVEY } from './config.js';
import { addLog } from './log.js';
import { nearestTarget } from './planets.js';

/** Start a scan pulse if the cooldown has cleared and fuel remains. */
export function tryScan(state) {
  if (state.over || state.scanCooldown > 0 || state.fuel <= 0) return null;
  state.scanCooldown = SURVEY.scanCooldown;
  state.fuel = Math.max(0, state.fuel - SHIP.scanFuelCost);
  state.stats.scans += 1;
  state.scanPulse = { x: state.ship.x, y: state.ship.y, r: 12, maxR: state.scanRange };
  const found = nearestTarget(
    state.targets,
    state.ship.x,
    state.ship.y,
    (t) => !t.revealed && t.id !== 'harborlight',
  );
  if (!found || found.dist - found.target.r > state.scanRange) {
    addLog(state, 'Scan: nothing new in range. Move closer to a target.');
    return 'empty';
  }
  const t = found.target;
  t.revealed = true;
  addLog(state, `Scan: ${t.name} — ${t.resource}, worth ${t.value} cr.`);
  if (t.id === 'anselm') {
    state.upgradeOffer = { kind: 'derelict-cache' };
    state.banner = {
      title: 'DERELICT CACHE FOUND',
      detail: 'Anselm hides a sealed cache. Spend 40 cr: [1] Fuel Tank +50  or  [2] Long Scanner +160 range.',
      until: state.elapsed + 8,
    };
    addLog(state, 'Discovery: Anselm cache — choose an upgrade (keys 1 or 2).');
  } else {
    state.banner = {
      title: `SCAN: ${t.name.toUpperCase()}`,
      detail: `${t.resource} · ${t.value} cr — fly close and press E to survey.`,
      until: state.elapsed + 4,
    };
  }
  return 'found';
}

/** Spend credits on the offered upgrade. Returns false when it cannot be bought. */
export function applyUpgrade(state, choice) {
  if (!state.upgradeOffer) return false;
  if (state.credits < SURVEY.upgradeCost) {
    addLog(state, `Upgrade needs ${SURVEY.upgradeCost} cr — survey more targets first.`);
    return false;
  }
  state.credits -= SURVEY.upgradeCost;
  if (choice === 'tank') {
    state.fuelMax += SURVEY.fuelTankBonus;
    state.fuel = Math.min(state.fuelMax, state.fuel + SURVEY.fuelTankBonus);
    state.upgradeTaken = 'tank';
    addLog(state, `Upgrade: Fuel Tank fitted (+${SURVEY.fuelTankBonus} max fuel).`);
    state.banner = { title: 'FUEL TANK FITTED', detail: `Max fuel now ${state.fuelMax}. Longer legs, farther targets.`, until: state.elapsed + 4 };
  } else {
    state.scanRange = SURVEY.scanRangeUpgraded;
    state.upgradeTaken = 'scanner';
    addLog(state, `Upgrade: Long Scanner fitted (+${SURVEY.scanRangeUpgraded - SURVEY.scanRange} scan range).`);
    state.banner = { title: 'LONG SCANNER FITTED', detail: `Scan range now ${state.scanRange}. Reveal targets from farther out.`, until: state.elapsed + 4 };
  }
  state.upgradeOffer = null;
  return true;
}

/** Grow the scan pulse each step; it fades out at its maximum radius. */
export function updateScanPulse(state, dt) {
  if (!state.scanPulse) return;
  state.scanPulse.r += 340 * dt;
  if (state.scanPulse.r >= state.scanPulse.maxR) state.scanPulse = null;
}

/** Draw the expanding scan ring around the ship. */
export function drawScanPulse(ctx, pulse) {
  if (!pulse) return;
  const fade = 1 - pulse.r / pulse.maxR;
  ctx.strokeStyle = `rgba(56,189,248,${0.75 * fade})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(56,189,248,${0.3 * fade})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, pulse.r * 0.6, 0, Math.PI * 2);
  ctx.stroke();
}
