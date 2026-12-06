// Tuning numbers, colours and layout for Halcyon Survey, a survey-ship game in
// which one ship maps a small star system before its mission clock runs out.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, mapWidth: 976, hudHeight: 56 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** Mission length in seconds; the clock counts down from this. */
export const MISSION_SECONDS = 300;

/** Ship handling: thrust acceleration, top speed and the drag that makes drift visible. */
export const SHIP = {
  accel: 300,
  maxSpeed: 280,
  drag: 0.35,
  radius: 13,
  thrustFuelPerSecond: 7,
  scanFuelCost: 2,
};

/** Survey rules: how close a scan reaches, how close a survey needs, what it pays. */
export const SURVEY = {
  scanRange: 260,
  scanRangeUpgraded: 420,
  surveyRange: 46,
  scanCooldown: 3,
  surveyCooldown: 1,
  upgradeCost: 40,
  fuelTankBonus: 50,
  cometCacheBonus: 25,
};

/** The asteroid belt: a hazard band that strips hull while the ship is inside it. */
export const BELT = { cx: 640, cy: 400, rx: 330, ry: 150, thickness: 46, hullPerSecond: 7 };

export const PALETTE = {
  backdrop: '#070b18',
  nebulaA: '#1b2a55',
  nebulaB: '#3a1f4d',
  star: '#dfe8ff',
  panel: '#10182b',
  panelEdge: '#2a3a5c',
  text: '#eef2fb',
  muted: '#93a1bd',
  fuel: '#4ade80',
  hull: '#f59e0b',
  credits: '#f2c94c',
  scan: '#38bdf8',
  banner: '#f2c94c',
  danger: '#ef4444',
  station: '#e8f0ff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best survey total is kept between visits (this browser only). */
export const BEST_KEY = 'halcyon-survey.best-credits';
