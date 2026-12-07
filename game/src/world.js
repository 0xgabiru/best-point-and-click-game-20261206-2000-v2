// world.js — game state, hotspots and the pure puzzle rules for
// "The Keeper's Last Light II": one lighthouse room, Bram the keeper,
// light the lamp before the last ship passes at dusk.

export const W = 1280;
export const H = 720;
export const CODE_VALUE = 7;
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

// Hotspot geometry (canvas coordinates). Labels are drawn on the canvas
// at all times, so a screenshot alone shows what can be used.
export const HOTSPOTS = {
  lamp: { x: 640, y: 430, r: 100, label: 'OIL LAMP' },
  oilCan: { x: 330, y: 498, r: 58, label: 'OIL CAN' },
  door: { x: 1155, y: 500, w: 150, h: 250, label: 'IRON DOOR' },
  bram: { x: 220, y: 520, r: 95, label: '' },
};

export function freshState() {
  return {
    screen: 'title', // title | play | ending
    oilTaken: false,
    keyTaken: false,
    lampLit: false,
    dialOpen: false,
    dialValue: 1,
    dialCorrect: false,
    doorOpen: false,
    selected: null, // 'oil' | 'key' | null
    bramX: 220,
    bramTargetX: 220,
    say: 'intro',
    narration: '',
    hover: null,
    time: 0,
    muted: false,
    shotMode: false,
  };
}

function dist(x1, y1, x2, y2) {
  return Math.hypot(x1 - x2, y1 - y2);
}

// Which hotspot (if any) sits under a canvas point. Bram counts as a
// dialogue target; the oil can stops being a hotspot once it is taken.
export function hotspotAt(state, x, y) {
  if (state.screen !== 'play') return null;
  if (!state.oilTaken && dist(x, y, HOTSPOTS.oilCan.x, HOTSPOTS.oilCan.y) < HOTSPOTS.oilCan.r) return 'oilCan';
  if (dist(x, y, HOTSPOTS.lamp.x, HOTSPOTS.lamp.y) < HOTSPOTS.lamp.r) return 'lamp';
  const d = HOTSPOTS.door;
  if (x > d.x - d.w / 2 && x < d.x + d.w / 2 && y > d.y - d.h / 2 && y < d.y + d.h / 2) return 'door';
  if (dist(x, y, HOTSPOTS.bram.x, HOTSPOTS.bram.y) < HOTSPOTS.bram.r) return 'bram';
  return null;
}

// The story puzzle, step by step. Bram walks toward the clicked hotspot
// as a visual answer; the action itself answers at once.
export function clickAt(state, x, y) {
  if (state.screen === 'title') {
    state.screen = 'play';
    return 'begin';
  }
  if (state.screen === 'ending') {
    const keep = freshState();
    keep.screen = 'play';
    Object.assign(state, keep);
    return 'again';
  }
  const hit = hotspotAt(state, x, y);
  if (!hit) return null;
  state.bramTargetX = Math.max(120, Math.min(1180, HOTSPOTS[hit].x - 140));
  if (hit === 'oilCan') {
    state.oilTaken = true;
    state.selected = 'oil';
    state.say = 'oil';
    state.narration = 'You take the oil can. It sloshes, half full.';
    return 'take-oil';
  }
  if (hit === 'lamp') {
    if (!state.lampLit) {
      if (state.selected === 'oil' && state.oilTaken) {
        state.lampLit = true;
        state.selected = null;
        state.say = 'lit';
        state.narration = 'Oil pours in — the wick catches! Light floods the room.';
        return 'light-lamp';
      }
      state.say = 'needOil';
      state.narration = 'The lamp is dry. It needs oil.';
      return 'lamp-dry';
    }
    if (!state.dialCorrect) {
      state.dialOpen = true;
      state.say = 'dial';
      state.narration = 'The wick dial turns. Set it to the number on the wall.';
      return 'open-dial';
    }
    state.say = 'done';
    state.narration = 'The lamp burns true and steady.';
    return 'lamp-done';
  }
  if (hit === 'door') {
    if (!state.doorOpen) {
      if (state.selected === 'key' && state.keyTaken) {
        state.doorOpen = true;
        state.selected = null;
        state.say = 'door';
        state.narration = 'The iron door swings open — stairs climb into the light.';
        return 'open-door';
      }
      state.say = 'locked';
      state.narration = 'Locked. The keyhole is brass, and empty.';
      return 'door-locked';
    }
    state.screen = 'ending';
    state.say = 'ending';
    state.narration = '';
    return 'climb';
  }
  // Bram: he remembers what has been done, and says so.
  state.say = state.lampLit ? (state.dialCorrect ? 'talkKey' : 'talkLit') : (state.oilTaken ? 'talkOil' : 'talkIntro');
  state.narration = 'Bram nods, slow as the tide.';
  return 'talk';
}

// Walk Bram toward his target a little each frame (visual only).
export function stepWalk(state, dt) {
  const dx = state.bramTargetX - state.bramX;
  if (Math.abs(dx) < 2) {
    state.bramX = state.bramTargetX;
    return;
  }
  state.bramX += Math.sign(dx) * Math.min(Math.abs(dx), dt * 0.55);
}
