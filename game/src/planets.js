// The eight survey targets of the Halcyon Reach system. Each one is a place with
// its own look, its own hidden resource and its own survey value; nothing here
// copies a commercial game. Positions are in the 1280x720 logical field, inside
// the map column (x < 976, y > 56) so no target ever hides behind the log panel.
export const TARGET_DEFS = [
  {
    id: 'harborlight', name: 'Harborlight Station', kind: 'station', x: 120, y: 150, r: 30,
    resource: 'Dock & refuel', value: 0, blurb: 'Home station. Fuel refills only here.',
  },
  {
    id: 'aurelia', name: 'Aurelia', kind: 'gas-giant', x: 800, y: 150, r: 58,
    resource: 'Helium-3 clouds', value: 55, blurb: 'Banded gas giant with a long-lived storm.',
  },
  {
    id: 'emberfall', name: 'Emberfall', kind: 'volcanic', x: 300, y: 330, r: 38,
    resource: 'Obsidian glass', value: 45, blurb: 'Volcanic world, lava flows still glowing.',
  },
  {
    id: 'tideglass', name: 'Tideglass', kind: 'ice', x: 880, y: 420, r: 40,
    resource: 'Subsurface brine', value: 40, blurb: 'Ice world with a liquid sea below the crust.',
  },
  {
    id: 'cinder', name: 'Cinder', kind: 'cratered', x: 470, y: 560, r: 30,
    resource: 'Nickel-iron ore', value: 35, blurb: 'Cratered moon, rich in heavy metals.',
  },
  {
    id: 'halcyon-ring', name: 'Halcyon Ring', kind: 'ringed', x: 210, y: 600, r: 34,
    resource: 'Ring ice shards', value: 40, blurb: 'Ringed world, its rings mined for water ice.',
  },
  {
    id: 'anselm', name: 'Anselm Derelict', kind: 'derelict', x: 620, y: 620, r: 30,
    resource: 'Salvage cache', value: 60, blurb: 'A wrecked survey hauler, drifting cold.',
  },
  {
    id: 'kite', name: 'Kite Comet', kind: 'comet', x: 920, y: 640, r: 20,
    resource: 'Comet volatiles', value: 50, blurb: 'A fast comet with a bright dust tail.',
  },
];

/** Fresh per-game copies of the targets, with scan/survey state attached. */
export function createTargets() {
  return TARGET_DEFS.map((t) => ({ ...t, revealed: false, surveyed: false }));
}

/** Distance between two points. */
export function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

/** The nearest target to (x, y) that satisfies `test`, or null. */
export function nearestTarget(targets, x, y, test) {
  let best = null;
  let bestD = Infinity;
  for (const t of targets) {
    if (!test(t)) continue;
    const d = distance(x, y, t.x, t.y);
    if (d < bestD) {
      bestD = d;
      best = t;
    }
  }
  return best === null ? null : { target: best, dist: bestD };
}

// ---- drawing: each kind reads as a place, not a flat circle ----

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawGasGiant(ctx, t, time) {
  circle(ctx, t.x, t.y, t.r, '#c98f4e');
  const bands = ['#e8b96a', '#a86f3c', '#f0d090', '#8f5a30', '#e0aa5e', '#b57a42'];
  ctx.save();
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.clip();
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    const y = t.y - t.r + (i * 2 * t.r) / bands.length;
    ctx.fillRect(t.x - t.r, y, t.r * 2, (2 * t.r) / bands.length + 1);
  });
  // The long-lived storm spot, drifting slowly around the equator.
  const sx = t.x + Math.sin(time * 0.25) * t.r * 0.35;
  ctx.fillStyle = '#d96a4a';
  ctx.beginPath();
  ctx.ellipse(sx, t.y + t.r * 0.18, t.r * 0.3, t.r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,180,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(sx, t.y + t.r * 0.18, t.r * 0.3, t.r * 0.16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(240,208,144,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawVolcanic(ctx, t) {
  circle(ctx, t.x, t.y, t.r, '#3a1a12');
  ctx.save();
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = '#ff7a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(t.x - t.r * 0.7, t.y - t.r * 0.2);
  ctx.lineTo(t.x - t.r * 0.1, t.y + t.r * 0.1);
  ctx.lineTo(t.x + t.r * 0.4, t.y - t.r * 0.35);
  ctx.moveTo(t.x - t.r * 0.3, t.y + t.r * 0.6);
  ctx.lineTo(t.x + t.r * 0.2, t.y + t.r * 0.3);
  ctx.lineTo(t.x + t.r * 0.7, t.y + t.r * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#ffcf5e';
  circle(ctx, t.x - t.r * 0.1, t.y + t.r * 0.1, 5, '#ffcf5e');
  circle(ctx, t.x + t.r * 0.2, t.y + t.r * 0.3, 4, '#ffcf5e');
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,122,47,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawIce(ctx, t) {
  circle(ctx, t.x, t.y, t.r, '#bcd9ea');
  ctx.save();
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath();
  ctx.ellipse(t.x, t.y - t.r * 0.72, t.r * 0.9, t.r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5f8fb0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(t.x - t.r * 0.8, t.y + t.r * 0.1);
  ctx.lineTo(t.x - t.r * 0.2, t.y + t.r * 0.4);
  ctx.lineTo(t.x + t.r * 0.3, t.y + t.r * 0.05);
  ctx.moveTo(t.x + t.r * 0.1, t.y - t.r * 0.4);
  ctx.lineTo(t.x + t.r * 0.6, t.y - t.r * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#2f6f8f';
  ctx.beginPath();
  ctx.ellipse(t.x - t.r * 0.25, t.y + t.r * 0.45, t.r * 0.35, t.r * 0.14, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(220,240,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCratered(ctx, t) {
  circle(ctx, t.x, t.y, t.r, '#8d8d94');
  ctx.save();
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.clip();
  const craters = [
    [-0.35, -0.25, 0.28], [0.3, -0.4, 0.2], [0.1, 0.25, 0.32], [-0.15, 0.45, 0.18], [0.5, 0.3, 0.16],
  ];
  for (const [dx, dy, dr] of craters) {
    ctx.fillStyle = '#6f6f77';
    circle(ctx, t.x + dx * t.r, t.y + dy * t.r, dr * t.r, '#6f6f77');
    ctx.strokeStyle = '#b9b9c0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(t.x + dx * t.r, t.y + dy * t.r, dr * t.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(185,185,192,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawRinged(ctx, t) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(-0.42);
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, t.r * 1.9, t.r * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#a8894f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, t.r * 1.55, t.r * 0.32, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  circle(ctx, t.x, t.y, t.r, '#7fa8c9');
  ctx.save();
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#a8c8de';
  ctx.fillRect(t.x - t.r, t.y - t.r * 0.25, t.r * 2, t.r * 0.3);
  ctx.fillStyle = '#5d86a8';
  ctx.fillRect(t.x - t.r, t.y + t.r * 0.35, t.r * 2, t.r * 0.3);
  ctx.restore();
}

function drawStation(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(Math.sin(time * 0.1) * 0.05);
  ctx.strokeStyle = '#e8f0ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, t.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, t.r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * t.r * 0.55, Math.sin(a) * t.r * 0.55);
    ctx.lineTo(Math.cos(a) * t.r, Math.sin(a) * t.r);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2c94c';
  circle(ctx, 0, 0, 5, '#f2c94c');
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-t.r - 16, -4, 12, 8);
  ctx.fillRect(t.r + 4, -4, 12, 8);
  ctx.restore();
}

function drawDerelict(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.rotate(0.5 + Math.sin(time * 0.08) * 0.03);
  ctx.fillStyle = '#7d7468';
  ctx.fillRect(-t.r, -7, t.r * 1.5, 14);
  ctx.fillStyle = '#5c554b';
  ctx.fillRect(t.r * 0.3, 4, t.r * 0.7, 10);
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-t.r, -7, t.r * 1.5, 14);
  ctx.fillStyle = '#ef4444';
  const blink = Math.sin(time * 2.4) > 0 ? 1 : 0.25;
  ctx.globalAlpha = blink;
  circle(ctx, -t.r * 0.6, 0, 3, '#ef4444');
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.fillStyle = '#8d8578';
  circle(ctx, t.x + t.r + 12, t.y - 14, 3, '#8d8578');
  circle(ctx, t.x - t.r - 10, t.y + 16, 2, '#8d8578');
  circle(ctx, t.x + t.r * 0.4, t.y + t.r + 10, 2, '#8d8578');
}

function drawComet(ctx, t, time) {
  const grad = ctx.createLinearGradient(t.x, t.y, t.x - 90, t.y + 34);
  grad.addColorStop(0, 'rgba(180,220,255,0.9)');
  grad.addColorStop(1, 'rgba(180,220,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(t.x, t.y - 8);
  ctx.lineTo(t.x - 90, t.y + 26);
  ctx.lineTo(t.x - 84, t.y + 40);
  ctx.lineTo(t.x, t.y + 8);
  ctx.closePath();
  ctx.fill();
  circle(ctx, t.x, t.y, t.r, '#dcefff');
  ctx.fillStyle = '#7fb8dd';
  circle(ctx, t.x - 4, t.y - 3, 5, '#7fb8dd');
  ctx.fillStyle = '#ffffff';
  circle(ctx, t.x + Math.sin(time * 3) * 2, t.y, 4, '#ffffff');
}

/** Draw one target in its own place, with its name and survey state beside it. */
export function drawTarget(ctx, t, time) {
  if (t.kind === 'gas-giant') drawGasGiant(ctx, t, time);
  else if (t.kind === 'volcanic') drawVolcanic(ctx, t);
  else if (t.kind === 'ice') drawIce(ctx, t);
  else if (t.kind === 'cratered') drawCratered(ctx, t);
  else if (t.kind === 'ringed') drawRinged(ctx, t);
  else if (t.kind === 'station') drawStation(ctx, t, time);
  else if (t.kind === 'derelict') drawDerelict(ctx, t, time);
  else drawComet(ctx, t, time);

  // Surveyed targets carry a green tick; scanned ones show their resource value.
  // Every label is clamped so its text ends inside the map column (x < 976).
  const mapEdge = 976 - 8;
  function fitText(text, x, y) {
    const w = ctx.measureText(text).width;
    ctx.fillText(text, Math.max(8, Math.min(x, mapEdge - w)), y);
  }
  if (t.surveyed) {
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 15px ' + 'system-ui, sans-serif';
    ctx.textAlign = 'left';
    fitText('✓ SURVEYED', t.x + t.r + 8, t.y - t.r - 4);
  }
  ctx.fillStyle = '#eef2fb';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  // Name sits a full line below the sprite: 28px from the sprite's bottom edge
  // to the baseline, so the cap-top clears the lowest sprite extent (rings,
  // derelict hull, comet tail) and no background star touches the first letter.
  // (Was 18px: a seeded star sat on the "T" of Tideglass and read as a period.)
  const labelY = t.y + t.r + 28;
  fitText(t.name, t.x - t.r, labelY);
  if (t.id === 'harborlight') {
    ctx.fillStyle = '#93a1bd';
    ctx.font = '12px system-ui, sans-serif';
    fitText('Dock here — press R to refuel', t.x - t.r, labelY + 15);
  } else if (t.revealed && !t.surveyed && t.value > 0) {
    ctx.fillStyle = '#f2c94c';
    ctx.font = '12px system-ui, sans-serif';
    fitText(`${t.resource} · ${t.value} cr`, t.x - t.r, labelY + 15);
  } else if (!t.revealed) {
    // Short wording: the line must end clear of neighbouring sprites — the full
    // "press Q in range" ran under the Anselm hull from Cinder and lost its "e".
    ctx.fillStyle = '#93a1bd';
    ctx.font = '12px system-ui, sans-serif';
    fitText('unscanned — Q in range', t.x - t.r, labelY + 15);
  }
}
