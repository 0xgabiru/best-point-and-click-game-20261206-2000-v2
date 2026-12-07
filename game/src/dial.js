// dial.js — the wick dial puzzle. After the lamp is lit the wall code
// shows a Roman numeral; the dial must be turned to that same number
// before Bram hands over the brass key. Part of the lamp interaction,
// not a fourth hotspot.

import { CODE_VALUE, ROMAN } from './world.js';

export const DIAL = { x: 640, y: 330, w: 560, h: 210 };

// The seven numerals in a row; each is a click target.
export function dialCell(i) {
  const cellW = 72;
  const startX = DIAL.x - (7 * cellW) / 2;
  return { x: startX + i * cellW, y: DIAL.y + 30, w: 64, h: 64 };
}

export function dialHit(state, x, y) {
  if (!state.dialOpen) return -1;
  for (let i = 0; i < 7; i++) {
    const c = dialCell(i);
    if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) return i + 1;
  }
  return -1;
}

// Click inside the open dial: turn it, or close it by clicking outside.
export function dialClick(state, x, y) {
  const value = dialHit(state, x, y);
  if (value > 0) {
    state.dialValue = value;
    if (value === CODE_VALUE) {
      state.dialCorrect = true;
      state.dialOpen = false;
      state.keyTaken = true;
      state.selected = 'key';
      state.say = 'key';
      state.narration = 'The wick is true. Bram presses the brass key into your hand.';
      return 'dial-right';
    }
    state.say = 'dial';
    state.narration = `The dial clicks to ${ROMAN[value - 1]}. Not the wall's number.`;
    return 'dial-turn';
  }
  if (x < DIAL.x - DIAL.w / 2 || x > DIAL.x + DIAL.w / 2 || y < DIAL.y - DIAL.h / 2 || y > DIAL.y + DIAL.h / 2) {
    state.dialOpen = false;
    return 'dial-close';
  }
  return 'dial-none';
}

export function drawDial(ctx, state, time) {
  if (!state.dialOpen) return;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 6, 4, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(24, 15, 9, 0.96)';
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  const { x, y, w, h } = DIAL;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WICK DIAL — set it to the number on the wall', x, y - h / 2 + 30);
  for (let i = 0; i < 7; i++) {
    const c = dialCell(i);
    const current = state.dialValue === i + 1;
    ctx.fillStyle = current ? '#c9973f' : 'rgba(255, 215, 106, 0.12)';
    ctx.strokeStyle = current ? '#ffe9b0' : 'rgba(255, 215, 106, 0.5)';
    ctx.lineWidth = current ? 3 : 1;
    ctx.beginPath();
    ctx.roundRect(c.x, c.y, c.w, c.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = current ? '#241708' : '#ffd76a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(ROMAN[i], c.x + c.w / 2, c.y + c.h / 2 + 1);
  }
  ctx.fillStyle = '#c9a06a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Click a numeral to turn the dial. Click outside to step back.', x, y + h / 2 - 22);
  ctx.restore();
}
