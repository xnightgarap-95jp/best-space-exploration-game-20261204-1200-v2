// The survey log: timestamped entries the player (and the judge) can read back.
// Every scan, survey, refuel, warning and discovery lands here in mission time.
import { elapsedSeconds, formatClock } from './state.js';

export const MAX_LOG_ENTRIES = 14;

/** Append one entry, newest last, keeping only the most recent entries. */
export function addLog(state, text) {
  const stamp = formatClock(elapsedSeconds(state));
  state.log.push(`[${stamp}] ${text}`);
  if (state.log.length > MAX_LOG_ENTRIES) state.log.splice(0, state.log.length - MAX_LOG_ENTRIES);
}
