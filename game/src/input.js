// Input: mouse and keyboard, the cursor, and click-to-walk.
// A click on a hotspot starts Mara walking at once and runs the
// interaction the moment she arrives; a click on empty floor just walks.
// Keyboard: Tab cycles hotspots, Enter activates, 1/2 pick inventory,
// R restarts after the ending, M toggles sound.

import { CANVAS_H, CANVAS_W, INVENTORY_SLOTS } from './config.js';
import { HOTSPOTS, hotspotAt, interact } from './world.js';
import { advanceDialogue, currentLine } from './dialogue.js';
import { playStep, unlockAudio } from './sound.js';
import { resetState } from './state.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

export function startWalking(state, standX) {
  state.maraTargetX = standX;
  state.maraWalking = true;
  state.maraFacing = standX >= state.maraX ? 1 : -1;
}

export function activateHotspot(state, hotspot) {
  if (!hotspot) return;
  state.pending = { standX: hotspot.standX, run: () => interact(state, hotspot) };
  startWalking(state, hotspot.standX);
}

export function clickAt(state, x, y) {
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    activateHotspot(state, hotspot);
    return;
  }
  // An inventory slot toggles that object's selection.
  for (let slot = 0; slot < INVENTORY_SLOTS.length; slot++) {
    const rect = INVENTORY_SLOTS[slot];
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
      const id = state.inventory[slot];
      if (id) state.selectedItem = state.selectedItem === id ? null : id;
      return;
    }
  }
  // Clicking the dialogue bar advances the line; elsewhere Mara walks.
  if (y >= 648) {
    advanceDialogue(state);
    return;
  }
  state.pending = null;
  startWalking(state, Math.min(Math.max(x, 90), CANVAS_W - 90));
}

export function attachInput(canvas, state) {
  canvas.addEventListener('pointermove', (event) => {
    const point = canvasPoint(canvas, event);
    state.mouseX = point.x;
    state.mouseY = point.y;
    const hotspot = hotspotAt(point.x, point.y);
    state.hoveredHotspot = hotspot;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.hoveredHotspot = null;
    state.mouseX = -100;
    state.mouseY = -100;
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio(state);
    state.focusUsed = false;
    const point = canvasPoint(canvas, event);
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot) {
      // A hotspot click always starts walking at once, even mid-line.
      clickAt(state, point.x, point.y);
      return;
    }
    const inSlot = INVENTORY_SLOTS.some(
      (rect) => point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h,
    );
    if (inSlot) {
      clickAt(state, point.x, point.y);
      return;
    }
    if (currentLine(state)) {
      advanceDialogue(state);
      return;
    }
    clickAt(state, point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.endingShown) {
      resetState(state);
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const id = state.inventory[Number(event.key) - 1];
      if (id) state.selectedItem = state.selectedItem === id ? null : id;
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      state.focusUsed = true;
      const step = event.shiftKey ? -1 : 1;
      state.focusedHotspotIndex = (state.focusedHotspotIndex + step + HOTSPOTS.length) % HOTSPOTS.length;
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      state.focusUsed = true;
      const step = event.key === 'ArrowRight' ? 1 : -1;
      state.focusedHotspotIndex = (state.focusedHotspotIndex + step + HOTSPOTS.length) % HOTSPOTS.length;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      unlockAudio(state);
      activateHotspot(state, HOTSPOTS[state.focusedHotspotIndex]);
    }
  });
}

// Called every frame: move Mara, fire a pending interaction on arrival.
export function updateMovement(state, dt) {
  if (!state.maraWalking) return;
  const speed = 520;
  const distance = state.maraTargetX - state.maraX;
  const step = speed * dt;
  if (Math.abs(distance) <= step) {
    state.maraX = state.maraTargetX;
    state.maraWalking = false;
    if (state.pending) {
      const pending = state.pending;
      state.pending = null;
      pending.run();
    }
    return;
  }
  state.maraX += Math.sign(distance) * step;
  state.maraBob += dt * 11;
  const parity = Math.floor(state.maraBob / Math.PI) % 2;
  if (parity !== state.stepParity) {
    state.stepParity = parity;
    playStep(state);
  }
}
