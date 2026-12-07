// main.js — boot and the game loop. In normal play the loop walks Bram
// and repaints every frame; with ?shot=N the game renders one fixed
// frame for the screenshot driver instead.

import { W, H, freshState, stepWalk } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();
window.__keeper = { state, W, H };

bindInput(canvas, state);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  state.shotMode = true;
  state.time = 1200;
  applyShot(state, Number(shot));
  render(ctx, state);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.time = now;
    stepWalk(state, dt);
    render(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
