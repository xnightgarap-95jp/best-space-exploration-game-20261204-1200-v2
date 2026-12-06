// The renderer: starfield and nebula, the Shatter Belt, the eight targets, the
// ship with its trail and flame, the scan pulse, then HUD, log, banner and the
// debrief panel. Every layer stays inside its own box.
import { BELT, FIELD, PALETTE } from './config.js';
import { drawTarget } from './planets.js';
import { drawShip } from './ship.js';
import { drawScanPulse } from './scan.js';
import { drawBanner, drawEndPanel, drawHud, drawLogPanel, drawPauseStrip } from './hud.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let stars = null;
  let beltRocks = null;

  function buildBackground(seedStars) {
    stars = seedStars.map((s) => ({ x: s.x, y: s.y, r: s.r, tw: s.tw }));
    beltRocks = [];
    for (let i = 0; i < 90; i += 1) {
      const a = (i / 90) * Math.PI * 2;
      const wob = Math.sin(i * 2.7) * 0.5 + Math.cos(i * 1.3) * 0.5;
      beltRocks.push({
        x: BELT.cx + Math.cos(a) * (BELT.rx + wob * BELT.thickness * 0.4),
        y: BELT.cy + Math.sin(a) * (BELT.ry + wob * BELT.thickness * 0.4),
        r: 2 + ((i * 7) % 5),
      });
    }
  }

  function drawBackground(time) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Two soft nebulae behind the map, never over the log column.
    const nebA = ctx.createRadialGradient(260, 220, 20, 260, 220, 320);
    nebA.addColorStop(0, 'rgba(27,42,85,0.55)');
    nebA.addColorStop(1, 'rgba(27,42,85,0)');
    ctx.fillStyle = nebA;
    ctx.fillRect(0, FIELD.hudHeight, FIELD.mapWidth, FIELD.height - FIELD.hudHeight);
    const nebB = ctx.createRadialGradient(760, 560, 20, 760, 560, 300);
    nebB.addColorStop(0, 'rgba(58,31,77,0.5)');
    nebB.addColorStop(1, 'rgba(58,31,77,0)');
    ctx.fillStyle = nebB;
    ctx.fillRect(0, FIELD.hudHeight, FIELD.mapWidth, FIELD.height - FIELD.hudHeight);
    for (const s of stars) {
      const alpha = 0.45 + 0.55 * Math.abs(Math.sin(time * s.tw + s.x));
      ctx.fillStyle = `rgba(223,232,255,${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBelt(time) {
    ctx.save();
    ctx.translate(BELT.cx, BELT.cy);
    ctx.strokeStyle = 'rgba(147,161,189,0.35)';
    ctx.lineWidth = BELT.thickness;
    ctx.beginPath();
    ctx.ellipse(0, 0, BELT.rx, BELT.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    for (const rock of beltRocks) {
      ctx.fillStyle = '#8d8578';
      ctx.beginPath();
      ctx.arc(rock.x, rock.y, rock.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(239,68,68,0.9)';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ SHATTER BELT — hull damage inside', BELT.cx, BELT.cy - BELT.ry - 34);
    ctx.textAlign = 'left';
  }

  function drawWaypoint(state) {
    if (!state.waypoint) return;
    const w = state.waypoint;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w.x, w.y, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w.x - 16, w.y);
    ctx.lineTo(w.x + 16, w.y);
    ctx.moveTo(w.x, w.y - 16);
    ctx.lineTo(w.x, w.y + 16);
    ctx.stroke();
  }

  /** Paint one frame of `state` on the given screen. */
  function draw(state, screen, time) {
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
    drawBackground(time);
    drawBelt(time);
    for (const t of state.targets) drawTarget(ctx, t, time);
    drawWaypoint(state);
    drawShip(ctx, state.ship, time);
    drawScanPulse(ctx, state.scanPulse);
    drawHud(ctx, state);
    drawLogPanel(ctx, state);
    drawBanner(ctx, state);
    if (screen === SCREEN_PAUSED) drawPauseStrip(ctx);
    if (screen === SCREEN_OVER) drawEndPanel(ctx, state);
  }

  return { buildBackground, draw };
}
