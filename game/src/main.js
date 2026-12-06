// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game runs straight
// into play — no title modal covers the map — and ends on the debrief panel
// when the clock expires, the hull fails, or all 8 targets are surveyed.
//
// ?seed=N fixes the starfield and the staged scenes. ?shot=cover|survey|refuel|end
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createSurveyState } from './state.js';
import { updateShip } from './ship.js';
import { applyUpgrade, tryScan } from './scan.js';
import { tryRefuel, trySurvey } from './survey.js';
import { addLog } from './log.js';
import { playAlarmSound, playScanSound, playSurveySound } from './audio.js';
import {
  ACTION_CONFIRM, ACTION_PAUSE, ACTION_REFUEL, ACTION_SCAN, ACTION_SURVEY,
  ACTION_UPGRADE_SCANNER, ACTION_UPGRADE_TANK, createInput,
} from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY } from './render.js';
import { advanceClockAndBelt, makeStarfield, stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createSurveyState();
const renderer = createRenderer(canvas);
renderer.buildBackground(makeStarfield(createRandom(seed)));

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best total then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, state);
  state.bestCredits = readBest();
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen, state.elapsed);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  // Test hook: lets a play-test read the live state without touching the game.
  window.__halcyonState = state;
  window.__halcyonScreen = () => screen;
  let screen = SCREEN_PLAY;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let alarmAt = 0;

  function announce(message) {
    status.textContent = message;
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (state.credits > best) {
      best = state.credits;
      saveBest(best);
    }
    state.bestCredits = best;
    announce(`Mission over. ${state.surveyedCount} of 8 surveyed, ${state.credits} credits.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    const click = input.takeClick();
    if (click) state.waypoint = click;
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_OVER) {
      const fresh = createSurveyState();
      Object.assign(state, fresh);
      renderer.buildBackground(makeStarfield(createRandom(seed)));
      screen = SCREEN_PLAY;
      announce('New mission. Fly to a target and press Q to scan.');
    }
    if (screen !== SCREEN_PLAY || state.over) return;
    if (actions & ACTION_SCAN) {
      const result = tryScan(state);
      if (result === 'found') playScanSound();
    }
    if (actions & ACTION_SURVEY) {
      const surveyed = trySurvey(state);
      if (surveyed) playSurveySound();
    }
    if (actions & ACTION_REFUEL) tryRefuel(state);
    if (actions & ACTION_UPGRADE_TANK) applyUpgrade(state, 'tank');
    if (actions & ACTION_UPGRADE_SCANNER) applyUpgrade(state, 'scanner');
  }

  function step() {
    updateShip(state, input.direction(), STEP);
    advanceClockAndBelt(state, STEP);
    if (state.beltInside && state.elapsed - alarmAt > 2) {
      alarmAt = state.elapsed;
      playAlarmSound();
      addLog(state, 'Warning: hull damage inside the Shatter Belt!');
    }
    if (state.over && screen !== SCREEN_OVER) endGame();
    if (state.fuel <= 0 && !state.over) {
      addLog(state, 'Fuel empty — drift only. Reach Harborlight or the mission ends with the clock.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY && !state.over) {
        step();
        accumulator -= STEP;
      }
      if (state.over) endGame();
    } else {
      accumulator = 0;
    }
    renderer.draw(state, screen, state.elapsed);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  state.bestCredits = best;
  addLog(state, 'Mission start: survey 8 targets in Halcyon Reach before the clock runs out.');
  addLog(state, 'Fuel refills only at Harborlight Station. Mind the Shatter Belt.');
  announce('Halcyon Survey. Fly to a target and press Q to scan.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
