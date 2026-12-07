// light.js — warm light rendering: lamp glow, hotspot rings and the
// ending light beam. All effects are drawn with canvas gradients only.

export function radialGlow(ctx, x, y, r, rgb, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Soft warm wash over the whole room while the lamp burns.
export function lampWash(ctx, w, h, time) {
  const flicker = 0.10 + 0.02 * Math.sin(time / 240) + 0.012 * Math.sin(time / 97);
  const g = ctx.createRadialGradient(640, 430, 40, 640, 430, 720);
  g.addColorStop(0, `rgba(255, 190, 90, ${flicker + 0.10})`);
  g.addColorStop(0.55, `rgba(255, 150, 60, ${flicker * 0.5})`);
  g.addColorStop(1, 'rgba(255, 140, 50, 0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// A pulsing amber ring plus a permanent label chip under a hotspot,
// so the hotspot reads as usable even in a still screenshot.
export function hotspotMark(ctx, x, y, r, label, time, lit, labelAbove) {
  const pulse = 0.55 + 0.25 * Math.sin(time / 380);
  ctx.save();
  ctx.strokeStyle = `rgba(255, 190, 90, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 220, 140, ${pulse * 0.6})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r + 7, 0, Math.PI * 2);
  ctx.stroke();
  if (label) {
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const bx = x - tw / 2 - 10;
    const by = labelAbove ? y - r - 36 : y + r + 10;
    ctx.fillStyle = 'rgba(20, 12, 8, 0.85)';
    ctx.strokeStyle = 'rgba(255, 190, 90, 0.9)';
    ctx.lineWidth = 1;
    roundRect(ctx, bx, by, tw + 20, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = lit ? '#ffe9b0' : '#ffd76a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, by + 13);
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The ending beam: a shaft of light from the open stair door up to the
// window, where the last ship turns for home.
export function lightBeam(ctx, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(1080, 620, 880, 120);
  g.addColorStop(0, 'rgba(255, 220, 140, 0.34)');
  g.addColorStop(1, 'rgba(255, 220, 140, 0.02)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(1060, 620);
  ctx.lineTo(1150, 620);
  ctx.lineTo(950, 110);
  ctx.lineTo(830, 110);
  ctx.closePath();
  ctx.fill();
  const shimmer = 0.10 + 0.04 * Math.sin(time / 300);
  ctx.fillStyle = `rgba(255, 240, 180, ${shimmer})`;
  ctx.beginPath();
  ctx.ellipse(880, 200, 150, 150, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
