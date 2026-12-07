// render.js — every picture in the game, drawn on one canvas in 2D:
// a warm sandstone lighthouse room at dusk, Bram, the lamp, the iron
// door, the round window with the last ship. Deterministic: stone shades
// come from a hash of their row and column, never from Math.random.

// Chunk 1 of 2: the room itself (wall, window, workbench, lamp, door, Bram).

import { W, H, HOTSPOTS, ROMAN, CODE_VALUE } from './world.js';
import { lampWash, hotspotMark, lightBeam, radialGlow, roundRect } from './light.js';
import { drawDial } from './dial.js';
import { drawDialogue } from './dialogue.js';
import { drawInventory } from './inventory.js';

function hash(r, c) {
  const v = Math.sin(r * 127.1 + c * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 590);
  g.addColorStop(0, '#9a744a');
  g.addColorStop(0.6, '#8a6238');
  g.addColorStop(1, '#6e4a2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 590);
  // Stone courses: alternating rows with a visible mortar line.
  const rowH = 86;
  for (let r = 0; r < 7; r++) {
    const y = r * rowH;
    const off = r % 2 === 0 ? 0 : 110;
    for (let c = -1; c < 7; c++) {
      const x = c * 220 + off;
      const v = hash(r, c);
      ctx.fillStyle = `rgba(${120 + v * 60}, ${86 + v * 40}, ${52 + v * 26}, 0.55)`;
      ctx.fillRect(x + 3, y + 3, 214, rowH - 6);
    }
    ctx.strokeStyle = 'rgba(70, 46, 24, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Floor planks at the bottom of the scene.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, 540, W, 50);
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.9)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x, 590);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.lineTo(W, 540);
  ctx.stroke();
}

function drawWindow(ctx, time) {
  const cx = 880;
  const cy = 200;
  const r = 150;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#4a2a6e');
  sky.addColorStop(0.45, '#c65a5a');
  sky.addColorStop(0.72, '#ff8a3c');
  sky.addColorStop(1, '#2a5a7a');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Sun low over the sea.
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(940, 235, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffedb0';
  ctx.beginPath();
  ctx.arc(940, 235, 20, 0, Math.PI * 2);
  ctx.fill();
  // Sea with slow wave lines.
  ctx.fillStyle = '#2a5a7a';
  ctx.fillRect(cx - r, 265, r * 2, 85);
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = 280 + i * 16;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 12) {
      const yy = wy + Math.sin((x + time / 300 + i * 40) / 34) * 2.5;
      if (x === cx - r) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The last ship, small and dark against the sunset.
  ctx.fillStyle = '#1c2433';
  ctx.beginPath();
  ctx.moveTo(800, 268);
  ctx.lineTo(872, 268);
  ctx.lineTo(862, 282);
  ctx.lineTo(810, 282);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(830, 238, 5, 30);
  ctx.beginPath();
  ctx.moveTo(835, 238);
  ctx.lineTo(858, 248);
  ctx.lineTo(835, 258);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#6b4e2e';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#5d4128';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function drawWorkbench(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(110, 512, 320, 16);
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(130, 528, 18, 58);
  ctx.fillRect(392, 528, 18, 58);
  ctx.fillStyle = '#6b4e2e';
  ctx.fillRect(150, 530, 120, 40);
  ctx.strokeStyle = '#3a2716';
  ctx.lineWidth = 2;
  ctx.strokeRect(150, 530, 120, 40);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(210, 550, 5, 0, Math.PI * 2);
  ctx.fill();
  // A hammer and a folded rag, set dressing.
  ctx.strokeStyle = '#8a6a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(300, 512);
  ctx.lineTo(330, 500);
  ctx.stroke();
  ctx.fillStyle = '#7a8a9a';
  ctx.fillRect(322, 490, 18, 12);
  if (!state.oilTaken) {
    // The oil can, big enough to see: brass body, spout, handle.
    ctx.fillStyle = '#c9973f';
    ctx.strokeStyle = '#7a5a22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(300, 462, 62, 50, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(362, 472);
    ctx.lineTo(392, 452);
    ctx.lineTo(392, 462);
    ctx.lineTo(362, 482);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(296, 480, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(331, 472, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWallCode(ctx, state) {
  if (!state.lampLit) return;
  ctx.save();
  ctx.shadowColor = '#ffb52e';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('· ' + ROMAN[CODE_VALUE - 1] + ' ·', 792, 392);
  ctx.restore();
}

function drawLamp(ctx, state, time) {
  const cx = 640;
  ctx.save();
  // Stand and pole.
  ctx.fillStyle = '#7a5a22';
  ctx.fillRect(620, 548, 40, 10);
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(634, 470, 12, 80);
  // Brass dome body.
  const brass = ctx.createLinearGradient(cx - 62, 0, cx + 62, 0);
  brass.addColorStop(0, '#8a6a2e');
  brass.addColorStop(0.5, '#e8b95a');
  brass.addColorStop(1, '#8a6a2e');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(cx - 62, 470);
  ctx.quadraticCurveTo(cx - 62, 392, cx, 386);
  ctx.quadraticCurveTo(cx + 62, 392, cx + 62, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b4e22';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Glass chimney and flame.
  ctx.fillStyle = state.lampLit ? 'rgba(216, 232, 232, 0.75)' : 'rgba(150, 160, 160, 0.5)';
  ctx.beginPath();
  ctx.roundRect(cx - 20, 330, 40, 62, 8);
  ctx.fill();
  if (state.lampLit) {
    const flick = Math.sin(time / 130) * 3 + Math.sin(time / 71) * 2;
    const fg = ctx.createRadialGradient(cx, 366, 2, cx, 366, 30);
    fg.addColorStop(0, '#fff3b0');
    fg.addColorStop(0.5, '#ffb52e');
    fg.addColorStop(1, 'rgba(255, 120, 20, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(cx, 366 + flick * 0.3, 16, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDoor(ctx, state, time) {
  const x = 1080;
  const y = 375;
  const w = 150;
  const h = 215;
  ctx.save();
  if (!state.doorOpen) {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#23262e';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    // Iron bands, rivets, keyhole and handle.
    ctx.fillStyle = '#2c3038';
    ctx.fillRect(x, y + 34, w, 14);
    ctx.fillRect(x, y + 130, w, 14);
    ctx.fillStyle = '#565d6e';
    for (const ry of [y + 12, y + 58, y + 108, y + 158, y + 198]) {
      ctx.beginPath();
      ctx.arc(x + 10, ry, 4, 0, Math.PI * 2);
      ctx.arc(x + w - 10, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c9973f';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 108, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 3, y + 108, 6, 16);
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w - 26, y + 108, 13, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Open: a dark stairwell with light pouring up the spiral stairs.
    ctx.fillStyle = '#120c08';
    ctx.fillRect(x, y, w, h);
    const sg = ctx.createLinearGradient(0, y + h, 0, y);
    sg.addColorStop(0, 'rgba(255, 200, 100, 0.55)');
    sg.addColorStop(1, 'rgba(255, 200, 100, 0.05)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255, 220, 140, 0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const sy = y + h - 18 - i * 30;
      ctx.beginPath();
      ctx.moveTo(x + 12, sy);
      ctx.lineTo(x + w - 12 - i * 8, sy);
      ctx.stroke();
    }
    ctx.strokeStyle = '#23262e';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}

// Chunk 2 of 2: Bram, hotspot marks, overlays and the main render.

function drawBram(ctx, state, time) {
  const bx = state.bramX;
  const feet = 585;
  const bob = Math.abs(state.bramX - state.bramTargetX) > 2 ? Math.sin(time / 90) * 2 : 0;
  ctx.save();
  // Robe: wide shoulders to the floor, deep green with fold lines.
  ctx.fillStyle = '#2e4a33';
  ctx.beginPath();
  ctx.moveTo(bx - 34, feet - 168);
  ctx.quadraticCurveTo(bx - 52, feet - 80, bx - 48, feet);
  ctx.lineTo(bx + 48, feet);
  ctx.quadraticCurveTo(bx + 52, feet - 80, bx + 34, feet - 168);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20, 34, 22, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(bx - 14, feet - 160);
  ctx.lineTo(bx - 18, feet - 6);
  ctx.moveTo(bx + 12, feet - 160);
  ctx.lineTo(bx + 16, feet - 6);
  ctx.stroke();
  // Belt and clasp.
  ctx.fillStyle = '#6b4e2e';
  ctx.fillRect(bx - 40, feet - 92, 80, 10);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.arc(bx, feet - 87, 7, 0, Math.PI * 2);
  ctx.fill();
  // Head, white beard, wide-brim hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(bx, feet - 186, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(bx - 22, feet - 172);
  ctx.quadraticCurveTo(bx - 20, feet - 138, bx, feet - 132);
  ctx.quadraticCurveTo(bx + 20, feet - 138, bx + 22, feet - 172);
  ctx.quadraticCurveTo(bx, feet - 162, bx - 22, feet - 172);
  ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.beginPath();
  ctx.arc(bx - 9, feet - 190, 2.5, 0, Math.PI * 2);
  ctx.arc(bx + 9, feet - 190, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3423';
  ctx.beginPath();
  ctx.ellipse(bx, feet - 206, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx - 24, feet - 206);
  ctx.quadraticCurveTo(bx, feet - 246, bx + 24, feet - 206);
  ctx.closePath();
  ctx.fill();
  // A small lantern glowing in his hand.
  const lx = bx + 52;
  const ly = feet - 108 + bob;
  radialGlow(ctx, lx, ly, 42, '255, 190, 90', 0.55);
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.roundRect(lx - 9, ly - 14, 18, 28, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(lx, ly, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHotspotMarks(ctx, state) {
  if (state.screen !== 'play' || state.dialOpen) return;
  const t = state.time;
  if (!state.oilTaken) hotspotMark(ctx, HOTSPOTS.oilCan.x, HOTSPOTS.oilCan.y, 58, 'OIL CAN', t, false, true);
  hotspotMark(ctx, HOTSPOTS.lamp.x, HOTSPOTS.lamp.y, 100, 'OIL LAMP', t, state.lampLit, false);
  hotspotMark(ctx, HOTSPOTS.door.x, HOTSPOTS.door.y, 96, 'IRON DOOR', t, state.doorOpen, true);
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 7, 4, 0.62)';
  ctx.fillRect(0, 0, W, 720);
  ctx.fillStyle = 'rgba(24, 15, 9, 0.95)';
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(290, 190, 700, 300, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE KEEPER’S LAST LIGHT', 640, 280);
  ctx.fillStyle = '#f5e8d0';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('A lighthouse at dusk. A lamp three nights dark.', 640, 330);
  ctx.fillText('Help Bram the keeper light it before the last ship passes.', 640, 362);
  ctx.fillStyle = '#c9973f';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('CLICK TO BEGIN', 640, 430);
  ctx.fillStyle = '#c9a06a';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click things to use them · M mutes the sound · R starts over', 640, 466);
  ctx.restore();
}

function drawEnding(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 15, 9, 0.82)';
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(290, 210, 700, 270, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS LIT', 640, 290);
  ctx.fillStyle = '#f5e8d0';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Bram climbs the spiral stairs. The beam sweeps out to sea,', 640, 340);
  ctx.fillText('and the last ship turns for home.', 640, 372);
  ctx.fillStyle = '#c9973f';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('You lit the lamp in one room, with two objects and three hotspots.', 640, 412);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('CLICK TO PLAY AGAIN', 640, 452);
  ctx.restore();
}

export function render(ctx, state) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  drawWall(ctx);
  drawWindow(ctx, state.time);
  drawWorkbench(ctx, state);
  drawWallCode(ctx, state);
  drawLamp(ctx, state, state.time);
  drawDoor(ctx, state, state.time);
  drawBram(ctx, state, state.time);
  if (state.lampLit) lampWash(ctx, W, H, state.time);
  if (state.screen === 'ending') lightBeam(ctx, state.time);
  drawHotspotMarks(ctx, state);
  drawDial(ctx, state, state.time);
  if (state.screen !== 'title') {
    drawInventory(ctx, state);
    if (state.screen === 'play') drawDialogue(ctx, state);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'ending') drawEnding(ctx, state);
  ctx.restore();
}
