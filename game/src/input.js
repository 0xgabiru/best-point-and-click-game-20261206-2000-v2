// input.js — mouse and keyboard. The canvas translates a click into a
// game action; the rules themselves live in world.js, dial.js and
// inventory.js, so the same clicks can be replayed in a test.

import { clickAt, hotspotAt, stepWalk } from './world.js';
import { dialClick, dialHit } from './dial.js';
import { selectAt } from './inventory.js';
import { playClick, playTake, playLamp, playDoor, playKey, startAmbient } from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function soundFor(result, state) {
  if (!result) return;
  if (result === 'take-oil' || result === 'dial-right') playTake(state);
  else if (result === 'light-lamp') playLamp(state);
  else if (result === 'open-door' || result === 'climb') playDoor(state);
  else if (result === 'dial-turn') playKey(state);
  else playClick(state);
}

export function bindInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.hover = hotspotAt(state, p.x, p.y);
    const over = state.hover || (state.dialOpen && dialHit(state, p.x, p.y) > 0 ? 'dial' : null);
    canvas.style.cursor = state.screen === 'play'
      ? (over === 'lamp' ? 'pointer' : over === 'door' ? 'pointer' : over ? 'pointer' : 'default')
      : 'pointer';
  });
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    startAmbient(state);
    if (state.screen !== 'play') {
      const result = clickAt(state, p.x, p.y);
      soundFor(result, state);
      return;
    }
    if (state.dialOpen) {
      const result = dialClick(state, p.x, p.y);
      soundFor(result === 'dial-close' ? 'click' : result, state);
      return;
    }
    const picked = selectAt(state, p.x, p.y);
    if (picked !== null) {
      playClick(state);
      return;
    }
    const result = clickAt(state, p.x, p.y);
    soundFor(result, state);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') state.muted = !state.muted;
    if (event.key === 'r' || event.key === 'R') {
      const keep = state.muted;
      const fresh = { ...state };
      Object.assign(state, {
        screen: 'title', oilTaken: false, keyTaken: false, lampLit: false,
        dialOpen: false, dialValue: 1, dialCorrect: false, doorOpen: false,
        selected: null, bramX: 220, bramTargetX: 220, say: 'intro', narration: '',
      });
      state.muted = keep;
      void fresh;
    }
  });
  return { stepWalk };
}
