// Dialogue: the queue the bottom bar reads, and the line catalog.
// Every line is original to this game. `say` appends lines; `advance`
// moves to the next line or clears the bar when the queue empties.

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
  if (state.dialogue.length === 1) state.dialogueShown = 0;
}

export function sayLines(state, speaker, lines) {
  for (const line of lines) say(state, speaker, line);
}

export function currentLine(state) {
  return state.dialogue.length > 0 ? state.dialogue[0] : null;
}

export function advanceDialogue(state) {
  const line = currentLine(state);
  if (!line) return false;
  if (state.dialogueShown < line.text.length) {
    state.dialogueShown = line.text.length;
    return true;
  }
  state.dialogue.shift();
  state.dialogueShown = 0;
  return true;
}

export function clearDialogue(state) {
  state.dialogue = [];
  state.dialogueShown = 0;
}

export const LINES = {
  intro: [
    'The storm is up, and the light is out. The Merrow will reach the rocks by nightfall unless I get the lantern burning.',
  ],
  cupboardFirst: [
    'The cupboard sticks... there. The oil can — full, thank goodness.',
    'One thing found. Now the brass key, where Father always hung it.',
  ],
  cupboardAgain: ['Nothing left but dust and old wicks.'],
  keyHook: [
    'The brass key. It opens the lantern\u2019s glass door — Father always hung it here.',
  ],
  lanternClosed: ['The glass door is shut fast. I need the brass key first.'],
  lanternOpenWithKey: [
    'The key turns... the glass door swings open. Now the oil.',
  ],
  lanternAlreadyOpen: ['Already open. The wick is waiting.'],
  lanternOiled: ['Careful... the reservoir fills. Now — the flint.'],
  lanternOilWhileClosed: [
    'The glass is shut — the oil would only spill. Open it first.',
  ],
  lanternLit: [
    'Strike! ... Yes! The light is lit!',
    'The beam is out over the water. The Merrow will see it. She will turn away.',
  ],
  catDefault: [
    'Miso has watched this cottage for nine winters. She is not impressed by storms.',
  ],
  catHint: ['Miso stares very hard at the cupboard. Cats know things.'],
  catOil: ['Miso sniffs the oil can and sneezes. Twice.'],
  catKey: ['Miso bats at the brass key, then pretends she never did.'],
  catLit: ['Miso curls up in the lantern\u2019s glow. The storm can wait outside.'],
  windowStorm: [
    'Rain like nails. Somewhere out there, the Merrow is making for the rocks.',
  ],
  windowLit: ['Through the glass: the Merrow turns away. She saw the light.'],
  oilOnCat: ['Miso wrinkles her nose and steps back.'],
  keyOnCupboard: ['The cupboard was never locked.'],
  oilOnHook: ['Nothing to oil here.'],
  keyOnCat: ['Miso is not a lock, whatever she thinks.'],
  oilOnLanternDone: ['The reservoir is full already.'],
  keyOnWindow: ['The window needs no key. It needs the storm to pass.'],
};
