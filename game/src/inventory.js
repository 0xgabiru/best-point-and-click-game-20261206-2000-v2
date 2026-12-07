// inventory.js — the pack strip at the bottom of the screen. Two slots,
// Oil Can and Brass Key, always visible; an empty slot is a dashed
// outline, the selected item has a thick amber frame.

export const SLOTS = [
  { id: 'oil', x: 90, y: 658, w: 260, h: 52, label: 'Oil Can' },
  { id: 'key', x: 370, y: 658, w: 260, h: 52, label: 'Brass Key' },
];

export function hasItem(state, id) {
  if (id === 'oil') return state.oilTaken && !state.lampLit;
  if (id === 'key') return state.keyTaken;
  return false;
}

export function slotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  for (const s of SLOTS) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.id;
  }
  return null;
}

// Click a filled slot to select it (click again to put it down).
export function selectAt(state, x, y) {
  const id = slotAt(state, x, y);
  if (!id || !hasItem(state, id)) return null;
  state.selected = state.selected === id ? null : id;
  state.narration = id === 'oil'
    ? 'The oil can is selected — pour it into the lamp.'
    : 'The brass key is selected — the iron door waits.';
  return state.selected;
}

function drawOilCanIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c9973f';
  ctx.strokeStyle = '#7a5a22';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-12, -8, 24, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(24, -14);
  ctx.lineTo(24, -8);
  ctx.lineTo(12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 2, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKeyIcon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#ffd76a';
  ctx.fillStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-8, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 7);
  ctx.moveTo(15, 0);
  ctx.lineTo(15, 7);
  ctx.stroke();
  ctx.restore();
}

export function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 9, 6, 0.92)';
  ctx.fillRect(0, 652, 1280, 68);
  ctx.fillStyle = '#c9a06a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 16, 684);
  for (const s of SLOTS) {
    const filled = hasItem(state, s.id);
    const selected = state.selected === s.id;
    ctx.strokeStyle = selected ? '#ffd76a' : (filled ? '#c9973f' : 'rgba(201, 160, 106, 0.45)');
    ctx.lineWidth = selected ? 3 : 1.5;
    if (!filled) ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 8);
    ctx.stroke();
    ctx.setLineDash([]);
    if (filled) {
      ctx.fillStyle = 'rgba(201, 151, 63, 0.14)';
      ctx.beginPath();
      ctx.roundRect(s.x, s.y, s.w, s.h, 8);
      ctx.fill();
      if (s.id === 'oil') drawOilCanIcon(ctx, s.x + 30, s.y + 26);
      else drawKeyIcon(ctx, s.x + 30, s.y + 26);
    }
    ctx.fillStyle = filled ? '#f5e8d0' : 'rgba(245, 232, 208, 0.45)';
    ctx.font = '18px Georgia, serif';
    ctx.fillText(s.label, s.x + 56, s.y + 27);
  }
  ctx.fillStyle = 'rgba(201, 160, 106, 0.8)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? 'M — sound off' : 'M — sound on', 1264, 684);
  ctx.restore();
}
