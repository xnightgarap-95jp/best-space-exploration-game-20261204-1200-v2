// Ship flight: thrust in the direction the player holds, drag that leaves a
// visible drift, a fading trail, and a mouse-plotted waypoint the ship steers
// toward on its own when no thrust key is held.
import { FIELD, SHIP, STEP } from './config.js';
import { distance } from './planets.js';

/** Apply one fixed step of flight. `keys` holds the held direction keys. */
export function updateShip(state, keys, dt) {
  const ship = state.ship;
  let ax = 0;
  let ay = 0;
  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;

  // A plotted waypoint steers the ship when the player is not thrusting by hand.
  if (ax === 0 && ay === 0 && state.waypoint) {
    const d = distance(ship.x, ship.y, state.waypoint.x, state.waypoint.y);
    if (d < 14) {
      state.waypoint = null;
    } else {
      ax = (state.waypoint.x - ship.x) / d;
      ay = (state.waypoint.y - ship.y) / d;
    }
  }

  const mag = Math.hypot(ax, ay);
  ship.thrusting = false;
  if (mag > 0 && state.fuel > 0 && !state.over) {
    ax /= mag;
    ay /= mag;
    ship.vx += ax * SHIP.accel * dt;
    ship.vy += ay * SHIP.accel * dt;
    ship.angle = Math.atan2(ay, ax);
    ship.thrusting = true;
    state.fuel = Math.max(0, state.fuel - SHIP.thrustFuelPerSecond * dt);
  }

  // Drag: the ship keeps drifting after thrust stops, visibly slowing.
  const dragFactor = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  const px = ship.x;
  const py = ship.y;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  state.stats.distanceFlown += Math.hypot(ship.x - px, ship.y - py);

  // Keep the ship inside the map column, bouncing softly off its edges.
  const minX = 20;
  const maxX = FIELD.mapWidth - 20;
  const minY = 76;
  const maxY = FIELD.height - 20;
  if (ship.x < minX) { ship.x = minX; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > maxX) { ship.x = maxX; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < minY) { ship.y = minY; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > maxY) { ship.y = maxY; ship.vy = -Math.abs(ship.vy) * 0.4; }

  // Trail: the last 26 positions, drawn fading behind the ship.
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 26) ship.trail.shift();
}

/** Draw the ship: a recognisable dart silhouette, engine glow and thrust flame. */
export function drawShip(ctx, ship, time) {
  // Drift trail, oldest faintest.
  for (let i = 1; i < ship.trail.length; i += 1) {
    const p = ship.trail[i];
    const q = ship.trail[i - 1];
    ctx.strokeStyle = `rgba(56,189,248,${(i / ship.trail.length) * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(q.x, q.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // Engine glow.
  const glow = ctx.createRadialGradient(-12, 0, 2, -12, 0, 18);
  glow.addColorStop(0, 'rgba(56,189,248,0.8)');
  glow.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-12, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  // Thrust flame, flickering while the engine burns.
  if (ship.thrusting) {
    const flick = 14 + Math.sin(time * 42) * 4;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-10 - flick, 0);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.moveTo(-10, -3);
    ctx.lineTo(-10 - flick * 0.6, 0);
    ctx.lineTo(-10, 3);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: dart nose, swept wings, cockpit dot.
  ctx.fillStyle = '#e8f0ff';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -9);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(14, -7);
  ctx.lineTo(-12, -13);
  ctx.lineTo(-8, -4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, 7);
  ctx.lineTo(-12, 13);
  ctx.lineTo(-8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0b1526';
  ctx.beginPath();
  ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
