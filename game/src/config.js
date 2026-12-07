// Shared constants for The Keeper's Lantern: canvas size, palette, pacing.
// Nothing here is game logic; every value is a tuning knob in one place.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const SCENE_H = 648; // play area; the dialogue + inventory panel sits below it
export const PANEL_Y = 648;

export const WALK_SPEED = 520; // pixels per second; brisk, never leaves the player waiting
export const MARA_GROUND_Y = 606; // the floor line Mara's feet stand on

export const PALETTE = {
  wallTop: '#2e4a4d',
  wallBottom: '#22373a',
  floorA: '#6b4a2f',
  floorB: '#5d3e28',
  rug: '#7a2e2e',
  rugTrim: '#c9a35c',
  wood: '#8a5a33',
  woodDark: '#5f3c20',
  brass: '#d9a441',
  brassDark: '#9c7023',
  glass: '#9fc4d4',
  fireCore: '#ffd76a',
  fireEdge: '#e8641e',
  coat: '#e8b81c',
  coatDark: '#b98f12',
  ink: '#f4ead2',
  panel: '#14100c',
  panelEdge: '#c9a35c',
};

export const DIALOGUE_CHARS_PER_SECOND = 60;

// Inventory slot rectangles in canvas coordinates, shared by the panel
// renderer and the click handler so a slot click always hits its slot.
export const INVENTORY_SLOTS = [
  { x: 860, y: PANEL_Y + 48, w: 130, h: 74 },
  { x: 1010, y: PANEL_Y + 48, w: 130, h: 74 },
];
