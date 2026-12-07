// dialogue.js — Bram's lines. He remembers what the player has done:
// every line is chosen from the puzzle progress, never at random.

export const LINES = {
  intro: 'The lamp’s been dark three nights. The last ship passes at dusk — help me light it.',
  oil: 'Oil in hand. Pour it into the lamp, slow and steady.',
  needOil: 'The lamp is dry, friend. It drinks oil, not wishes.',
  lit: 'She burns again! The wall code shows now — read it, then turn the wick.',
  dial: 'Turn the dial to the wall’s number. A steady wick makes a steady light.',
  key: 'You lit it true. Take the key — the lamp room is yours.',
  done: 'The lamp burns true and steady. The door waits for its key.',
  locked: 'Locked fast. The keyhole is brass — the key is brass too.',
  door: 'The iron door opens with the brass key. Up the stairs, the light goes out to sea.',
  ending: 'The light is lit. The ship turns home.',
  talkIntro: 'Three nights dark. The sailors count on that light, same as I do.',
  talkOil: 'Aye, the can’s half full — enough, if you pour it true.',
  talkLit: 'Look at her burn. Now the wall code — turn the wick to match it.',
  talkKey: 'Go on up. Mind the third step; it creaks like a gull.',
};

export function lineFor(state) {
  if (state.screen === 'title') return LINES.intro;
  if (state.screen === 'ending') return LINES.ending;
  return LINES[state.say] || LINES.intro;
}

// Draw the dialogue bar: speaker name in amber, one readable line.
export function drawDialogue(ctx, state) {
  const x = 16;
  const y = 588;
  const w = 1248;
  const h = 62;
  ctx.save();
  ctx.fillStyle = 'rgba(18, 12, 8, 0.90)';
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('BRAM', x + 16, y + 22);
  ctx.fillStyle = '#f5e8d0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(lineFor(state), x + 16, y + 47);
  if (state.narration) {
    ctx.fillStyle = 'rgba(245, 232, 208, 0.85)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(state.narration, 1264, y - 10);
  }
  ctx.restore();
}
