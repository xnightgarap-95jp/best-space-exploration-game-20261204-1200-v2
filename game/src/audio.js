// Tiny WebAudio bleeps, synthesised at run time: no sound files, no network.
// The audio context is created on the first key press, so autoplay rules are met.
let context = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

function beep(freq, dur, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Sound is garnish: a failure here must never stop the game.
  }
}

/** A rising ping when a scan answers. */
export function playScanSound() {
  beep(880, 0.18, 'sine', 0.12);
  setTimeout(() => beep(1320, 0.22, 'sine', 0.1), 90);
}

/** A two-note chime when a survey banks credits. */
export function playSurveySound() {
  beep(660, 0.15, 'triangle', 0.14);
  setTimeout(() => beep(990, 0.25, 'triangle', 0.14), 110);
}

/** A low warning buzz for hull damage in the belt. */
export function playAlarmSound() {
  beep(180, 0.3, 'sawtooth', 0.08);
}
