// Rendering: every painted thing in the cottage, drawn with canvas paths.
// One draw call per frame; the scene, the character, the hotspots, the
// dialogue bar and the inventory strip. No images, no external assets.

import { CANVAS_H, CANVAS_W, INVENTORY_SLOTS, MARA_GROUND_Y, PALETTE, PANEL_Y, SCENE_H } from './config.js';
import { HOTSPOTS, hotspotCursorLabel } from './world.js';
import { currentLine } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

// A small deterministic hash so rain and embers look random but stable.
function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawWallAndFloor(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  // Wainscot line
  ctx.fillStyle = '#1a2b2d';
  ctx.fillRect(0, 386, CANVAS_W, 8);
  // Floor planks
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.floorA : PALETTE.floorB;
    const y = 520 + i * 19;
    ctx.fillRect(0, y, CANVAS_W, 19);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y, CANVAS_W, 2);
  }
  // Rug
  ctx.fillStyle = PALETTE.rug;
  ctx.fillRect(410, 552, 470, 78);
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 4;
  ctx.strokeRect(424, 562, 442, 58);
  ctx.strokeStyle = 'rgba(201,163,92,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(448, 572, 394, 38);
}

function drawWindow(ctx, state) {
  const flicker = Math.sin(state.time * 7) * 0.5 + 0.5;
  // Frame
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(322, 104, 244, 232);
  // Night sea
  const sky = ctx.createLinearGradient(0, 110, 0, 330);
  sky.addColorStop(0, '#0b1c2c');
  sky.addColorStop(1, '#274b5e');
  ctx.fillStyle = sky;
  ctx.fillRect(334, 116, 220, 208);
  // Moon glow
  ctx.fillStyle = 'rgba(220,235,245,0.85)';
  ellipse(ctx, 512, 148, 16, 16);
  // Sea
  ctx.fillStyle = '#16394d';
  ctx.fillRect(334, 236, 220, 88);
  ctx.strokeStyle = 'rgba(160,200,220,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 250 + i * 18 + Math.sin(state.time * 2 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(340, y);
    ctx.bezierCurveTo(400, y - 6, 470, y + 6, 548, y);
    ctx.stroke();
  }
  // The Merrow: a small ship silhouette, turning away once the light is lit
  ctx.fillStyle = '#05090d';
  const shipX = state.lanternLit ? 356 : 392;
  const shipY = 252;
  ctx.fillRect(shipX, shipY, 52, 10);
  ctx.fillRect(shipX + 18, shipY - 16, 6, 16);
  ctx.beginPath();
  ctx.moveTo(shipX + 24, shipY - 16);
  ctx.lineTo(shipX + 24, shipY - 2);
  ctx.lineTo(shipX + 44, shipY - 2);
  ctx.closePath();
  ctx.fill();
  // Rain streaks
  ctx.strokeStyle = 'rgba(180,210,230,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = 334 + hash01(i) * 220;
    const speed = 260 + hash01(i + 40) * 120;
    const ry = 116 + ((state.time * speed + hash01(i + 80) * 208) % 208);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 4, ry + 14);
    ctx.stroke();
  }
  // Mullions
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(440, 116, 8, 208);
  ctx.fillRect(334, 220, 220, 8);
  // Sill
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(312, 336, 264, 14);
  // Lightning flash, rare and brief
  if (Math.sin(state.time * 0.35) > 0.995) {
    ctx.fillStyle = `rgba(220,235,255,${0.12 + flicker * 0.08})`;
    ctx.fillRect(334, 116, 220, 208);
  }
}

function drawFireplace(ctx, state) {
  // Stone surround
  ctx.fillStyle = '#5a5a52';
  ctx.fillRect(58, 168, 208, 392);
  ctx.fillStyle = '#4a4a44';
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillRect(66 + col * 66, 176 + row * 62, 58, 54);
    }
  }
  // Mantel
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(48, 150, 228, 22);
  // Candle on the mantel
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(226, 122, 10, 28);
  ctx.fillStyle = '#ffca4d';
  ellipse(ctx, 231, 118, 4, 6);
  // Firebox
  ctx.fillStyle = '#160f0a';
  ctx.fillRect(96, 400, 132, 160);
  // Fire glow
  const flicker = 0.75 + Math.sin(state.time * 9) * 0.12 + Math.sin(state.time * 23) * 0.08;
  const glow = ctx.createRadialGradient(162, 500, 10, 162, 500, 130);
  glow.addColorStop(0, `rgba(255,170,60,${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(60, 380, 210, 180);
  // Flames
  ctx.fillStyle = PALETTE.fireEdge;
  ctx.beginPath();
  ctx.moveTo(112, 552);
  ctx.quadraticCurveTo(118, 470 + Math.sin(state.time * 11) * 8, 150, 452);
  ctx.quadraticCurveTo(176, 480, 188, 522);
  ctx.quadraticCurveTo(196, 552, 212, 552);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(128, 552);
  ctx.quadraticCurveTo(134, 496, 158, 484);
  ctx.quadraticCurveTo(178, 500, 184, 552);
  ctx.closePath();
  ctx.fill();
  // Logs
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(116, 540, 92, 12);
  ctx.fillRect(126, 530, 84, 10);
}

function drawCat(ctx, state) {
  const x = 300;
  const y = 586;
  const tailSway = Math.sin(state.time * 2.2) * 6;
  ctx.fillStyle = '#1c1c22';
  // Tail
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 34, y - 18);
  ctx.quadraticCurveTo(x + 56, y - 34 + tailSway, x + 52, y - 58 + tailSway);
  ctx.stroke();
  // Body: sitting silhouette
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x - 40, y - 52, x - 12, y - 58);
  ctx.quadraticCurveTo(x + 22, y - 62, x + 34, y - 8);
  ctx.quadraticCurveTo(x + 36, y, x - 34, y);
  ctx.closePath();
  ctx.fill();
  // Head with ears
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 52);
  ctx.lineTo(x - 20, y - 74);
  ctx.lineTo(x - 6, y - 60);
  ctx.lineTo(x + 8, y - 74);
  ctx.lineTo(x + 12, y - 58);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x - 2, y - 50, 17, 15);
  // Eyes: two amber slits, brighter when the lantern is lit
  ctx.fillStyle = state.lanternLit ? '#ffd76a' : '#c9a35c';
  ellipse(ctx, x - 8, y - 52, 2.5, 3.5);
  ellipse(ctx, x + 5, y - 52, 2.5, 3.5);
}

function drawDoorAndHook(ctx, state) {
  // Door
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(586, 168, 142, 392);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(598, 180, 118, 368);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(614, 200, 86, 150);
  ctx.strokeRect(614, 368, 86, 150);
  // Knob
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 692, 372, 7, 7);
  // Hook + key
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(664, 240);
  ctx.lineTo(664, 258);
  ctx.arc(664, 264, 6, Math.PI, 0, true);
  ctx.stroke();
  if (!state.hasKey) {
    drawKeyIcon(ctx, 664, 292, 1);
  }
}

function drawKeyIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -12, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(0, 26);
  ctx.moveTo(0, 16);
  ctx.lineTo(10, 16);
  ctx.moveTo(0, 26);
  ctx.lineTo(10, 26);
  ctx.stroke();
  ctx.restore();
}

function drawOilCanIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7d8a94';
  roundRect(ctx, -16, -8, 34, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#5d6a74';
  ctx.fillRect(-16, -16, 34, 8);
  ctx.strokeStyle = '#5d6a74';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(16, 2);
  ctx.lineTo(30, -14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, -8, -20, 5, 5);
  ctx.restore();
}

function drawTableAndLantern(ctx, state) {
  // Shelves with jars
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(748, 128, 260, 10);
  ctx.fillRect(748, 190, 260, 10);
  const jarColors = ['#7fae8e', '#a98ec4', '#c48e6a'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = jarColors[i];
    roundRect(ctx, 772 + i * 74, 96, 30, 32, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(778 + i * 74, 100, 6, 22);
  }
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = jarColors[(i + 1) % 3];
    roundRect(ctx, 800 + i * 84, 158, 30, 32, 6);
    ctx.fill();
  }
  // Wall plaque
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 1062, 58, 170, 34, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText("KEEPER'S COTTAGE", 1147, 80);
  // Table
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(768, 452, 300, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(784, 470, 14, 90);
  ctx.fillRect(1038, 470, 14, 90);
  // Cloth edge
  ctx.fillStyle = '#31474b';
  ctx.fillRect(768, 452, 300, 8);
  // Lantern
  const lx = 906;
  const ly = 452;
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(lx, ly - 60, 8, lx, ly - 60, 190);
    glow.addColorStop(0, 'rgba(255,210,90,0.55)');
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 190, ly - 250, 380, 380);
  }
  // Base + cap
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(lx - 34, ly - 14, 68, 14);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 26, ly - 128, 52, 12);
  ellipse(ctx, lx, ly - 130, 10, 6);
  // Glass chamber
  ctx.fillStyle = state.lanternOpen ? 'rgba(159,196,212,0.35)' : 'rgba(159,196,212,0.55)';
  ctx.fillRect(lx - 26, ly - 116, 52, 102);
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 4;
  ctx.strokeRect(lx - 26, ly - 116, 52, 102);
  ctx.beginPath();
  ctx.moveTo(lx, ly - 116);
  ctx.lineTo(lx, ly - 14);
  ctx.stroke();
  // Flame
  if (state.lanternLit) {
    const wobble = Math.sin(state.time * 10) * 3;
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly - 40);
    ctx.quadraticCurveTo(lx - 10 + wobble, ly - 84, lx, ly - 96);
    ctx.quadraticCurveTo(lx + 10 + wobble, ly - 80, lx + 12, ly - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ellipse(ctx, lx, ly - 48, 7, 12);
  } else if (state.lanternOiled) {
    // Wick, ready
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(lx - 3, ly - 52, 6, 14);
  }
  // Oil sheen when filled but unlit
  if (state.lanternOiled && !state.lanternLit) {
    ctx.fillStyle = 'rgba(90,70,30,0.8)';
    ctx.fillRect(lx - 20, ly - 26, 40, 8);
  }
  // Beam through the window once lit
  if (state.lanternLit) {
    ctx.fillStyle = 'rgba(255,215,110,0.16)';
    ctx.beginPath();
    ctx.moveTo(lx - 20, ly - 80);
    ctx.lineTo(334, 150);
    ctx.lineTo(334, 300);
    ctx.lineTo(lx - 20, ly - 40);
    ctx.closePath();
    ctx.fill();
  }
}

function drawCupboard(ctx, state) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1042, 142, 186, 418);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1052, 152, 166, 398);
  // Doors
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1062, 164, 72, 200);
  ctx.strokeRect(1140, 164, 68, 200);
  ctx.strokeRect(1062, 376, 72, 162);
  ctx.strokeRect(1140, 376, 68, 162);
  // Knobs
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 1128, 266, 5, 5);
  ellipse(ctx, 1144, 266, 5, 5);
  // Open doors reveal the oil can until it is taken
  if (state.cupboardOpen && !state.hasOil) {
    ctx.fillStyle = '#241a10';
    ctx.fillRect(1062, 164, 146, 200);
    drawOilCanIcon(ctx, 1135, 280, 1.6);
  }
  if (state.cupboardOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(1052, 152, 166, 398);
  }
  // Top: a small plant and a book
  ctx.fillStyle = '#4e7a4e';
  ellipse(ctx, 1085, 128, 14, 12);
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(1160, 118, 26, 24);
}

function drawMara(ctx, state) {
  const bob = state.maraWalking ? Math.abs(Math.sin(state.maraBob)) * 5 : Math.sin(state.time * 2) * 1.5;
  const x = state.maraX;
  const y = MARA_GROUND_Y - bob;
  const facing = state.maraFacing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 34, 8);
  // Boots
  ctx.fillStyle = '#2b1d12';
  const step = state.maraWalking ? Math.sin(state.maraBob) * 10 : 0;
  ctx.fillRect(-20 + step, -18, 16, 18);
  ctx.fillRect(6 - step, -18, 16, 18);
  // Coat: bright yellow, the silhouette that reads at a glance
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.quadraticCurveTo(-36, -84, -18, -104);
  ctx.lineTo(18, -104);
  ctx.quadraticCurveTo(36, -84, 30, 0);
  ctx.closePath();
  ctx.fill();
  // Coat shading + belt
  ctx.fillStyle = PALETTE.coatDark;
  ctx.fillRect(-30, -34, 60, 6);
  ctx.beginPath();
  ctx.moveTo(18, -104);
  ctx.quadraticCurveTo(36, -84, 30, 0);
  ctx.lineTo(18, 0);
  ctx.quadraticCurveTo(24, -60, 18, -104);
  ctx.closePath();
  ctx.fill();
  // Arms
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  const swing = state.maraWalking ? Math.sin(state.maraBob) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-22, -88);
  ctx.lineTo(-30, -44 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -88);
  ctx.lineTo(30, -44 - swing);
  ctx.stroke();
  // Hood + face
  ctx.fillStyle = PALETTE.coatDark;
  ellipse(ctx, 0, -118, 24, 24);
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, 6, -116, 15, 16);
  // Eyes, looking the way Mara faces
  ctx.fillStyle = '#2b1d12';
  ellipse(ctx, 3, -118, 1.8, 2.4);
  ellipse(ctx, 11, -118, 1.8, 2.4);
  // Hood point
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-20, -128);
  ctx.quadraticCurveTo(-6, -150, 10, -134);
  ctx.quadraticCurveTo(-2, -128, -20, -128);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHotspotHints(ctx, state) {
  for (const hotspot of HOTSPOTS) {
    const focused = state.focusUsed && HOTSPOTS[state.focusedHotspotIndex] === hotspot;
    const active = state.hoveredHotspot === hotspot || focused;
    if (!active) continue;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,215,110,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, hotspot.x - 6, hotspot.y - 6, hotspot.w + 12, hotspot.h + 12, 10);
    ctx.stroke();
    ctx.restore();
    // Label above the hotspot
    const label = hotspotCursorLabel(state, hotspot);
    ctx.font = '600 16px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(Math.max(hotspot.x + hotspot.w / 2 - w / 2, 8), CANVAS_W - w - 8);
    const ly = Math.max(hotspot.y - 36, 8);
    ctx.fillStyle = 'rgba(10,8,6,0.85)';
    roundRect(ctx, lx, ly, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 18);
  }
}

function drawInventoryIcon(ctx, id, x, y) {
  if (id === 'oil') drawOilCanIcon(ctx, x, y, 1.1);
  else drawKeyIcon(ctx, x, y, 1.1);
}

function drawPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, PANEL_Y, CANVAS_W, CANVAS_H - PANEL_Y);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, PANEL_Y, CANVAS_W, 3);
  // Dialogue box
  ctx.fillStyle = '#1d1712';
  roundRect(ctx, 20, PANEL_Y + 14, 800, 124, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, 20, PANEL_Y + 14, 800, 124, 10);
  ctx.stroke();
  const line = currentLine(state);
  if (line) {
    ctx.fillStyle = PALETTE.brass;
    ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.speaker, 40, PANEL_Y + 42);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '19px Georgia, serif';
    const shown = line.text.slice(0, Math.floor(state.dialogueShown));
    const lines = wrapText(ctx, shown, 760);
    lines.slice(0, 3).forEach((text, i) => ctx.fillText(text, 40, PANEL_Y + 72 + i * 24));
    if (state.dialogueShown >= line.text.length) {
      ctx.fillStyle = PALETTE.brass;
      ctx.font = '16px Georgia, serif';
      ctx.fillText('▼', 790, PANEL_Y + 126);
    }
  } else {
    ctx.fillStyle = 'rgba(244,234,210,0.6)';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click a hotspot — or press Tab and Enter. The storm will not wait.', 40, PANEL_Y + 78);
  }
  // Inventory strip
  ctx.fillStyle = '#1d1712';
  roundRect(ctx, 840, PANEL_Y + 14, 420, 124, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.5)';
  roundRect(ctx, 840, PANEL_Y + 14, 420, 124, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 860, PANEL_Y + 36);
  const names = { oil: 'Oil can', key: 'Brass key' };
  for (let slot = 0; slot < 2; slot++) {
    const { x: sx, y: sy } = INVENTORY_SLOTS[slot];
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(ctx, sx, sy, 130, 74, 8);
    ctx.fill();
    const id = state.inventory[slot];
    if (id) {
      if (state.selectedItem === id) {
        ctx.strokeStyle = '#ffd76a';
        ctx.lineWidth = 3;
        roundRect(ctx, sx, sy, 130, 74, 8);
        ctx.stroke();
      }
      drawInventoryIcon(ctx, id, sx + 34, sy + 34);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(names[id], sx + 58, sy + 40);
      ctx.fillStyle = 'rgba(244,234,210,0.55)';
      ctx.font = '13px Georgia, serif';
      ctx.fillText(`[${slot + 1}]`, sx + 58, sy + 60);
    } else {
      ctx.fillStyle = 'rgba(244,234,210,0.35)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText('empty', sx + 18, sy + 44);
    }
  }
  // Mute corner
  ctx.fillStyle = 'rgba(244,234,210,0.6)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? 'Sound: off (M)' : 'Sound: on (M)', 1240, PANEL_Y + 36);
}

function drawEndingBanner(ctx, state) {
  if (!state.endingShown) return;
  ctx.fillStyle = 'rgba(8,6,4,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '700 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS LIT', CANVAS_W / 2, 240);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The Merrow turns away from the rocks. The keeper\u2019s work is done.', CANVAS_W / 2, 282);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = 'rgba(244,234,210,0.8)';
  ctx.fillText('Press R to play again', CANVAS_W / 2, 320);
}

function drawVignette(ctx) {
  const vignette = ctx.createRadialGradient(CANVAS_W / 2, SCENE_H / 2, SCENE_H * 0.42, CANVAS_W / 2, SCENE_H / 2, SCENE_H * 0.95);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, CANVAS_W, SCENE_H);
}

export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawWallAndFloor(ctx, state);
  drawWindow(ctx, state);
  drawFireplace(ctx, state);
  drawCat(ctx, state);
  drawDoorAndHook(ctx, state);
  drawTableAndLantern(ctx, state);
  drawCupboard(ctx, state);
  drawMara(ctx, state);
  drawHotspotHints(ctx, state);
  drawVignette(ctx);
  drawPanel(ctx, state);
  drawEndingBanner(ctx, state);
}
