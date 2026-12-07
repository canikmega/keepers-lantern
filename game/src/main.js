// Boot and game loop for The Keeper's Lantern.
// Sets up the canvas, applies a ?shot= preset (or the intro), runs the
// frame loop, and types dialogue out over time.

import { CANVAS_H, CANVAS_W, DIALOGUE_CHARS_PER_SECOND } from './config.js';
import { createInitialState } from './state.js';
import { attachInput, updateMovement } from './input.js';
import { drawGame } from './render.js';
import { LINES, currentLine, say } from './dialogue.js';
import { applyShot, runSelfTest, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createInitialState();

const params = new URLSearchParams(window.location.search);
const shot = shotFromUrl();
if (shot) {
  applyShot(state, shot);
} else {
  say(state, 'Mara', LINES.intro[0]);
}

attachInput(canvas, state);

let lastTime = performance.now();
function stepGame(dt) {
  state.time += dt;
  updateMovement(state, dt);
  const line = currentLine(state);
  if (line && state.dialogueShown < line.text.length) {
    state.dialogueShown = Math.min(
      line.text.length,
      state.dialogueShown + DIALOGUE_CHARS_PER_SECOND * dt,
    );
  }
  drawGame(ctx, state);
}
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  stepGame(dt);
  requestAnimationFrame(frame);
}
// One synchronous paint, so the scene exists even where animation
// frames are throttled (headless captures included).
stepGame(0.016);
requestAnimationFrame(frame);

if (params.get('selftest') === '1') {
  runSelfTest(canvas, state, stepGame);
}
