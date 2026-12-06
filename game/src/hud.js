// HUD, log panel, discovery banner, pause strip and the mission debrief panel.
// Everything is drawn inside its own box: the HUD across the top, the log in the
// right-hand column, the banner centred over the map, the debrief inside the map.
import { FIELD, PALETTE } from './config.js';
import { formatClock } from './state.js';
import { distance } from './planets.js';

const FONT = 'system-ui, sans-serif';

function bar(ctx, x, y, w, h, frac, fill, label, text) {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  // Bar text stays readable whether the fill behind it is long or short.
  ctx.fillStyle = frac > 0.45 ? '#0b1220' : PALETTE.text;
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + h - 4);
}

/** The top bar: fuel, hull, clock, credits, surveyed count and nav target. */
export function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, FIELD.hudHeight);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, FIELD.hudHeight + 0.5);
  ctx.lineTo(FIELD.width, FIELD.hudHeight + 0.5);
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('HALCYON SURVEY', 14, 24);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.fillText('ISV Lumen · Halcyon Reach', 14, 42);

  bar(ctx, 250, 26, 150, 14, state.fuel / state.fuelMax, state.fuel < 25 ? '#ef4444' : PALETTE.fuel, 'FUEL', `${Math.round(state.fuel)} / ${state.fuelMax}`);
  bar(ctx, 420, 26, 150, 14, state.hull / 100, PALETTE.hull, 'HULL', `${Math.round(state.hull)}%`);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('CLOCK', 590, 20);
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillStyle = state.clock < 60 ? '#ef4444' : PALETTE.text;
  ctx.fillText(formatClock(state.clock), 590, 44);

  ctx.fillStyle = PALETTE.credits;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('CREDITS', 690, 20);
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText(`${state.credits} cr`, 690, 44);

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('SURVEYED', 810, 20);
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText(`${state.surveyedCount} / 8`, 810, 44);

  // Nav: the nearest target still worth reaching, with its distance in km.
  let nav = null;
  let navD = Infinity;
  for (const t of state.targets) {
    if (t.id === 'harborlight' || t.surveyed) continue;
    const d = distance(state.ship.x, state.ship.y, t.x, t.y);
    if (d < navD) {
      navD = d;
      nav = t;
    }
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'right';
  if (nav) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(`NAV ▸ ${nav.name}`, 1266, 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(`${Math.round(navD * 12)} km · ${nav.revealed ? nav.resource : 'unscanned'}`, 1266, 42);
  } else if (state.fuel < 30) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText('NAV ▸ Harborlight Station', 1266, 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('return to refuel', 1266, 42);
  } else {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText('NAV ▸ all targets surveyed', 1266, 22);
  }
  ctx.textAlign = 'left';
}

/** The right-hand survey log: mission brief on top, timestamped entries below. */
export function drawLogPanel(ctx, state) {
  const x = FIELD.mapWidth;
  const y = FIELD.hudHeight;
  const w = FIELD.width - FIELD.mapWidth;
  const h = FIELD.height - FIELD.hudHeight;
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(x + 0.5, y);
  ctx.lineTo(x + 0.5, FIELD.height);
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('SURVEY LOG', x + 14, y + 24);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Scan (Q) · survey (E)', x + 14, y + 42);
  ctx.fillText('Refuel at station (R)', x + 14, y + 58);
  ctx.fillText('Click map to plot course', x + 14, y + 74);
  ctx.fillText('P pause · WASD thrust', x + 14, y + 90);

  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 102);
  ctx.lineTo(x + w - 14, y + 102);
  ctx.stroke();

  ctx.font = `12px ${FONT}`;
  let lineY = y + 122;
  if (state.log.length === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('No findings yet. Fly to a', x + 14, lineY);
    ctx.fillText('target and press Q to scan.', x + 14, lineY + 16);
  }
  for (const entry of state.log.slice(-12)) {
    ctx.fillStyle = PALETTE.text;
    // Wrap long entries to the panel width (about 34 characters a line).
    const words = entry.split(' ');
    let line = '';
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 34 && line.length > 0) {
        ctx.fillText(line.trim(), x + 14, lineY);
        lineY += 16;
        line = word;
      } else {
        line = `${line} ${word}`;
      }
    }
    if (line.trim().length > 0) {
      ctx.fillText(line.trim(), x + 14, lineY);
      lineY += 16;
    }
    lineY += 4;
  }

  // Upgrade offer, when the derelict cache is open: a real choice, not decoration.
  if (state.upgradeOffer) {
    const boxY = FIELD.height - 118;
    ctx.fillStyle = '#1d2a1a';
    ctx.fillRect(x + 10, boxY, w - 20, 106);
    ctx.strokeStyle = PALETTE.banner;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10, boxY, w - 20, 106);
    ctx.fillStyle = PALETTE.banner;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText('CACHE UPGRADE — 40 cr', x + 20, boxY + 22);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `12px ${FONT}`;
    ctx.fillText('[1] Fuel Tank +50 max', x + 20, boxY + 44);
    ctx.fillText('[2] Long Scanner +160', x + 20, boxY + 62);
    ctx.fillText('range. Pick one.', x + 20, boxY + 78);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`You hold ${state.credits} cr.`, x + 20, boxY + 96);
  }
}

/** A discovery banner across the top of the map, alive for a few seconds. */
export function drawBanner(ctx, state) {
  if (!state.banner || state.elapsed >= state.banner.until) return;
  const w = 620;
  const x = (FIELD.mapWidth - w) / 2;
  const y = FIELD.hudHeight + 12;
  ctx.fillStyle = 'rgba(11,18,32,0.92)';
  ctx.fillRect(x, y, w, 52);
  ctx.strokeStyle = PALETTE.banner;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 52);
  ctx.fillStyle = PALETTE.banner;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.banner.title, FIELD.mapWidth / 2, y + 21);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `12px ${FONT}`;
  ctx.fillText(state.banner.detail, FIELD.mapWidth / 2, y + 40);
  ctx.textAlign = 'left';
}

/** A slim pause strip at the top of the map — never a full-screen modal. */
export function drawPauseStrip(ctx) {
  ctx.fillStyle = 'rgba(11,18,32,0.9)';
  ctx.fillRect(338, FIELD.hudHeight + 12, 300, 34);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.strokeRect(338, FIELD.hudHeight + 12, 300, 34);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED — press P to resume', FIELD.mapWidth / 2, FIELD.hudHeight + 34);
  ctx.textAlign = 'left';
}

/** The debrief panel: totals inside the map area, the starfield still visible around it. */
export function drawEndPanel(ctx, state) {
  const x = 150;
  const y = 120;
  const w = FIELD.mapWidth - 300;
  const h = 440;
  ctx.fillStyle = 'rgba(11,18,32,1)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = state.overReason === 'complete' ? PALETTE.fuel : PALETTE.banner;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  const title = state.overReason === 'complete'
    ? 'MISSION COMPLETE'
    : state.overReason === 'hull'
      ? 'SHIP LOST IN THE BELT'
      : 'MISSION CLOCK EXPIRED';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 30px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(title, FIELD.mapWidth / 2, y + 52);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(
    state.overReason === 'complete'
      ? 'All 8 targets of Halcyon Reach surveyed.'
      : state.overReason === 'hull'
        ? 'The hull gave out inside the Shatter Belt.'
        : 'The clock ran out with targets still unscanned.',
    FIELD.mapWidth / 2,
    y + 80,
  );

  const rows = [
    ['Targets surveyed', `${state.surveyedCount} / 8`],
    ['Credits banked', `${state.credits} cr`],
    ['Scans made', `${state.stats.scans}`],
    ['Refuels at Harborlight', `${state.stats.refuels}`],
    ['Distance flown', `${Math.round(state.stats.distanceFlown / 12)} km`],
    ['Hull remaining', `${Math.max(0, Math.round(state.hull))}%`],
    ['Fuel remaining', `${Math.round(state.fuel)} / ${state.fuelMax}`],
    ['Best credits (this browser)', `${Math.max(state.bestCredits, state.credits)} cr`],
  ];
  ctx.font = `16px ${FONT}`;
  let rowY = y + 128;
  for (const [label, value] of rows) {
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 60, rowY);
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 60, rowY);
    rowY += 34;
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('Press Space to fly again.', FIELD.mapWidth / 2, y + h - 24);
  ctx.textAlign = 'left';
}
