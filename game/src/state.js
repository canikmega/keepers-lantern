// The game's mutable state: one plain object, created fresh per run.
// Flags record what the player has done so the cat (and the window) can
// remember it. Nothing here touches the canvas or the network.

import { MARA_GROUND_Y } from './config.js';

export function createInitialState() {
  return {
    // Mara, the keeper
    maraX: 640,
    maraTargetX: 640,
    maraFacing: -1, // -1 left, 1 right
    maraWalking: false,
    maraBob: 0,
    // Puzzle flags, in story order
    hasOil: false,
    hasKey: false,
    cupboardOpen: false,
    lanternOpen: false,
    lanternOiled: false,
    lanternLit: false,
    endingShown: false,
    // Inventory: ids in the order taken; the strip shows them all
    inventory: [],
    selectedItem: null, // inventory id, or null
    // Dialogue: queue of { speaker, text }; the bar shows the first
    dialogue: [],
    dialogueShown: 0, // characters revealed of the current line
    // Hover / keyboard focus
    hoveredHotspot: null,
    focusedHotspotIndex: 0,
    focusUsed: false, // the dashed focus ring shows only after Tab/arrows
    mouseX: -100,
    mouseY: -100,
    // Pending interaction: Mara walks here, then this runs
    pending: null, // { standX, run() }
    // Storm ambience clock (seconds); drives rain and fire flicker only
    time: 0,
    stepParity: 0,
    muted: false,
    groundY: MARA_GROUND_Y,
  };
}

export function resetState(state) {
  const fresh = createInitialState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
