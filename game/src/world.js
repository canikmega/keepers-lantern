// The world: hotspot definitions and what happens when Mara reaches one.
// The puzzle chain, in story order: cupboard gives the oil can, the hook
// gives the brass key, the key opens the lantern, the oil fills it, and
// striking the flint lights it. The cat and the window remember progress.

import { LINES, clearDialogue, say, sayLines } from './dialogue.js';
import { playChime, playClunk, playPour, playStrike } from './sound.js';

// Each hotspot: where it is on the canvas, what Mara stands at to use it,
// and the label the cursor shows.
export const HOTSPOTS = [
  {
    id: 'cat',
    label: 'Miso the cat',
    x: 262, y: 492, w: 150, h: 128,
    standX: 400, standY: 606,
  },
  {
    id: 'window',
    label: 'Storm window',
    x: 322, y: 104, w: 244, h: 232,
    standX: 445, standY: 606,
  },
  {
    id: 'keyhook',
    label: 'Brass key on its hook',
    x: 618, y: 228, w: 92, h: 92,
    standX: 664, standY: 606,
  },
  {
    id: 'lantern',
    label: 'The great lantern',
    x: 842, y: 322, w: 128, h: 132,
    standX: 906, standY: 606,
  },
  {
    id: 'cupboard',
    label: 'Cupboard',
    x: 1042, y: 142, w: 186, h: 420,
    standX: 1050, standY: 606,
  },
];

export function hotspotAt(x, y) {
  for (const hotspot of HOTSPOTS) {
    if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) {
      return hotspot;
    }
  }
  return null;
}

function takeItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  // Deliberately not auto-selected: the player chooses an object by
  // clicking its inventory slot or pressing its number key.
}

// The interaction itself: runs when Mara arrives at the hotspot.
export function interact(state, hotspot) {
  clearDialogue(state);
  const used = state.selectedItem;
  state.selectedItem = null;
  switch (hotspot.id) {
    case 'cupboard': {
      if (used === 'key') { say(state, 'Mara', LINES.keyOnCupboard[0]); break; }
      if (!state.hasOil) {
        state.hasOil = true;
        state.cupboardOpen = true;
        takeItem(state, 'oil');
        playChime(state);
        sayLines(state, 'Mara', LINES.cupboardFirst);
      } else {
        say(state, 'Mara', LINES.cupboardAgain[0]);
      }
      break;
    }
    case 'keyhook': {
      if (used === 'oil') { say(state, 'Mara', LINES.oilOnHook[0]); break; }
      if (!state.hasKey) {
        state.hasKey = true;
        takeItem(state, 'key');
        playChime(state);
        say(state, 'Mara', LINES.keyHook[0]);
      } else {
        say(state, 'Mara', 'The hook is bare now. The key is with me.');
      }
      break;
    }
    case 'lantern': {
      if (state.lanternLit) { say(state, 'Mara', 'It burns steady. That is the whole of the job.'); break; }
      if (used === 'oil') {
        if (!state.lanternOpen) { say(state, 'Mara', LINES.lanternOilWhileClosed[0]); break; }
        if (state.lanternOiled) { say(state, 'Mara', LINES.oilOnLanternDone[0]); break; }
        state.lanternOiled = true;
        playPour(state);
        say(state, 'Mara', LINES.lanternOiled[0]);
        break;
      }
      if (used === 'key') {
        if (state.lanternOpen) { say(state, 'Mara', LINES.lanternAlreadyOpen[0]); break; }
        state.lanternOpen = true;
        playClunk(state);
        say(state, 'Mara', LINES.lanternOpenWithKey[0]);
        break;
      }
      if (!state.lanternOpen) { say(state, 'Mara', LINES.lanternClosed[0]); break; }
      if (!state.lanternOiled) { say(state, 'Mara', 'Open, and dry as a bone. It needs oil before any flame.'); break; }
      state.lanternLit = true;
      state.endingShown = true;
      playStrike(state);
      sayLines(state, 'Mara', LINES.lanternLit);
      break;
    }
    case 'cat': {
      if (used === 'oil') { say(state, 'Mara', LINES.oilOnCat[0]); break; }
      if (used === 'key') { say(state, 'Mara', LINES.keyOnCat[0]); break; }
      if (state.lanternLit) say(state, 'Miso', LINES.catLit[0]);
      else if (state.hasKey) say(state, 'Miso', LINES.catKey[0]);
      else if (state.hasOil) say(state, 'Miso', LINES.catOil[0]);
      else if (!state.hasOil && !state.hasKey) say(state, 'Miso', LINES.catHint[0]);
      else say(state, 'Miso', LINES.catDefault[0]);
      break;
    }
    case 'window': {
      if (used === 'key') { say(state, 'Mara', LINES.keyOnWindow[0]); break; }
      say(state, 'Mara', state.lanternLit ? LINES.windowLit[0] : LINES.windowStorm[0]);
      break;
    }
    default:
      break;
  }
}

// What the cursor label says over a hotspot, given the selected item.
export function hotspotCursorLabel(state, hotspot) {
  if (state.selectedItem === 'oil' && hotspot.id === 'lantern') return 'Use oil can on lantern';
  if (state.selectedItem === 'key' && hotspot.id === 'lantern') return 'Use brass key on lantern';
  if (state.selectedItem) return `Use ${state.selectedItem === 'oil' ? 'oil can' : 'brass key'} on ${hotspot.label}`;
  return hotspot.label;
}
