// Shot presets: ?shot= names a real game state, so screenshots are
// renders of the game itself, posed through the same state the player
// reaches by playing. ?selftest=1 plays the whole puzzle chain through
// the real click handlers, stepping the simulation itself so the result
// does not depend on animation-frame scheduling, and reports it in the page.

import { LINES, say, sayLines } from './dialogue.js';
import { HOTSPOTS } from './world.js';

function hotspotById(id) {
  return HOTSPOTS.find((hotspot) => hotspot.id === id) ?? null;
}

export const SHOTS = ['cover', 'dialogue', 'using', 'ending'];

function setDialogue(state, speaker, text) {
  state.dialogue = [{ speaker, text }];
  state.dialogueShown = text.length;
}

export function applyShot(state, name) {
  switch (name) {
    case 'cover': {
      // Both objects found, lantern still dark: the full game at a glance.
      state.hasOil = true;
      state.hasKey = true;
      state.cupboardOpen = true;
      state.inventory = ['oil', 'key'];
      state.selectedItem = null;
      state.maraX = 640;
      state.maraTargetX = 640;
      state.maraFacing = 1;
      state.hoveredHotspot = null;
      setDialogue(state, 'Mara', 'Oil in hand, key in hand. The lantern is waiting — open it, fill it, light it.');
      break;
    }
    case 'dialogue': {
      // At the cat: the NPC remembers what Mara has done.
      state.hasOil = true;
      state.cupboardOpen = true;
      state.inventory = ['oil'];
      state.maraX = 400;
      state.maraTargetX = 400;
      state.maraFacing = -1;
      state.hoveredHotspot = hotspotById('cat');
      setDialogue(state, 'Miso', LINES.catOil[0]);
      break;
    }
    case 'using': {
      // The oil can selected over the open lantern, mid-pour.
      state.hasOil = true;
      state.hasKey = true;
      state.cupboardOpen = true;
      state.lanternOpen = true;
      state.inventory = ['oil', 'key'];
      state.selectedItem = 'oil';
      state.maraX = 906;
      state.maraTargetX = 906;
      state.maraFacing = 1;
      state.hoveredHotspot = hotspotById('lantern');
      setDialogue(state, 'Mara', LINES.lanternOiled[0]);
      break;
    }
    case 'ending': {
      // The lantern lit: beam out, ship turning, ending banner up.
      state.hasOil = true;
      state.hasKey = true;
      state.cupboardOpen = true;
      state.lanternOpen = true;
      state.lanternOiled = true;
      state.lanternLit = true;
      state.endingShown = true;
      state.inventory = ['oil', 'key'];
      state.maraX = 820;
      state.maraTargetX = 820;
      state.maraFacing = 1;
      setDialogue(state, 'Mara', 'The beam is out over the water. The Merrow will see it. She will turn away.');
      break;
    }
    default:
      break;
  }
}

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

// Plays the full chain with synthetic pointer events on the canvas, the
// same path a player's clicks take, stepping the simulation in fixed
// slices. Writes PASS/FAIL into the DOM. Runs only with ?selftest=1.
export function runSelfTest(canvas, state, stepGame) {
  const results = [];
  const fire = (x, y) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = rect.left + (x / 1280) * rect.width;
    const clientY = rect.top + (y / 800) * rect.height;
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX, clientY, bubbles: true }));
  };
  const settle = () => {
    for (let i = 0; i < 600; i++) {
      stepGame(1 / 60);
      if (!state.maraWalking && !state.pending) return;
    }
  };
  const check = (name, ok) => results.push([name, ok]);
  try {
    fire(1135, 300); // cupboard
    settle();
    check('oil taken', state.hasOil === true);
    fire(664, 280); // key hook
    settle();
    check('key taken', state.hasKey === true);
    fire(360, 540); // cat remembers
    settle();
    check('cat spoke', state.dialogue.length > 0);
    fire(1075, 733); // select the brass key from its inventory slot
    settle();
    check('key selected', state.selectedItem === 'key');
    fire(906, 380); // key on lantern
    settle();
    check('lantern open', state.lanternOpen === true);
    fire(925, 733); // select the oil can from its inventory slot
    settle();
    check('oil selected', state.selectedItem === 'oil');
    fire(906, 380); // oil on lantern
    settle();
    check('lantern oiled', state.lanternOiled === true);
    fire(906, 380); // strike the flint
    settle();
    check('lantern lit', state.lanternLit === true);
    check('ending shown', state.endingShown === true);
    check('two inventory objects', state.inventory.length === 2);
  } catch (error) {
    check('no exception', false);
  }
  const failed = results.filter(([, ok]) => !ok);
  const verdict = failed.length === 0 ? 'SELFTEST PASS' : `SELFTEST FAIL: ${failed.map(([name]) => name).join(', ')}`;
  const element = document.createElement('div');
  element.id = 'selftest-result';
  element.textContent = `${verdict} | ${results.map(([name, ok]) => `${name}=${ok}`).join(' ')}`;
  document.body.appendChild(element);
  console.log(verdict);
  return failed.length === 0;
}
