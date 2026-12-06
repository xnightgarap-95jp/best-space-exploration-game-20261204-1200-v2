// Keyboard and mouse input. WASD/arrows thrust, Q scans, E surveys, R refuels
// at the station, P pauses, 1/2 answer the upgrade offer, and a mouse click
// plots a waypoint course on the map. Actions are consumed once per press.
export const ACTION_SCAN = 1;
export const ACTION_SURVEY = 2;
export const ACTION_REFUEL = 4;
export const ACTION_PAUSE = 8;
export const ACTION_CONFIRM = 16;
export const ACTION_UPGRADE_TANK = 32;
export const ACTION_UPGRADE_SCANNER = 64;

const KEY_ACTIONS = {
  KeyQ: ACTION_SCAN,
  KeyE: ACTION_SURVEY,
  KeyR: ACTION_REFUEL,
  KeyP: ACTION_PAUSE,
  Space: ACTION_CONFIRM,
  Enter: ACTION_CONFIRM,
  Digit1: ACTION_UPGRADE_TANK,
  Digit2: ACTION_UPGRADE_SCANNER,
};

export function createInput(canvas) {
  const held = { up: false, down: false, left: false, right: false };
  let queued = 0;
  let clickPoint = null;

  function keyDown(e) {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') held.up = true;
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') held.down = true;
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') held.left = true;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') held.right = true;
    const action = KEY_ACTIONS[e.code];
    if (action && !e.repeat) queued |= action;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  }

  function keyUp(e) {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') held.up = false;
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') held.down = false;
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') held.left = false;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') held.right = false;
  }

  function onClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1280;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    if (x < 976 && y > 56) clickPoint = { x, y };
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('click', onClick);

  return {
    /** Held thrust keys, read every frame. */
    direction() {
      return held;
    },
    /** Actions pressed since the last call; each is delivered once. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    /** A mouse-plotted waypoint since the last call, or null. */
    takeClick() {
      const point = clickPoint;
      clickPoint = null;
      return point;
    },
  };
}
