// shots.js — deterministic staging for the four screenshots. Each shot
// sets the puzzle state outright and renders one fixed frame, so the
// image is the game's own code at a chosen moment, never edited.

export function applyShot(state, n) {
  state.screen = 'play';
  state.dialOpen = false;
  state.narration = '';
  if (n === 1) {
    // Cover: the room fresh but both objects already gathered, so the
    // inventory shows Oil Can and Brass Key while the lamp is still dark.
    state.oilTaken = true;
    state.keyTaken = true;
    state.selected = 'oil';
    state.say = 'oil';
    state.narration = 'You take the oil can. It sloshes, half full.';
    state.bramX = 220;
    state.bramTargetX = 220;
  } else if (n === 2) {
    // The lamp lit: warm light, the big wall code readable, new dialogue.
    state.oilTaken = true;
    state.lampLit = true;
    state.selected = null;
    state.say = 'lit';
    state.narration = 'Oil pours in — the wick catches! Light floods the room.';
    state.bramX = 220;
    state.bramTargetX = 220;
  } else if (n === 3) {
    // The iron door open: stairs and rising light, Bram at the door,
    // the brass key selected in the pack.
    state.oilTaken = true;
    state.lampLit = true;
    state.dialCorrect = true;
    state.dialValue = 7;
    state.keyTaken = true;
    state.doorOpen = true;
    state.selected = 'key';
    state.say = 'door';
    state.narration = 'The iron door swings open — stairs climb into the light.';
    state.bramX = 1000;
    state.bramTargetX = 1000;
  } else if (n === 4) {
    // Ending over the scene: the beam sweeps out to the ship.
    state.oilTaken = true;
    state.lampLit = true;
    state.dialCorrect = true;
    state.dialValue = 7;
    state.keyTaken = true;
    state.doorOpen = true;
    state.screen = 'ending';
    state.say = 'ending';
    state.bramX = 1000;
    state.bramTargetX = 1000;
  }
}
