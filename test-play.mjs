// test-play.mjs — plays the whole puzzle in headless Chrome through the
// real canvas click path and soaks it with random clicks. Run from the
// repository root: node test-play.mjs (exits 1 on any failure).

import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameRoot = join(here, 'game');
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const CHROME_PROFILE = '/tmp/chrome-play-profile';
const PORT = 8124;
const DEBUG_PORT = 9223;

const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const path = (req.url ?? '/').split('?')[0] || '/';
  if (path === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  const file = join(gameRoot, path === '/' ? 'index.html' : path);
  if (!existsSync(file) || !file.startsWith(gameRoot)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.errors = [];
    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.pending.has(data.id)) {
        const { resolve, reject } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      } else if (data.method === 'Runtime.exceptionThrown') {
        this.errors.push(data.params.exceptionDetails.text + ' ' + (data.params.exceptionDetails.exception?.description || ''));
      } else if (data.method === 'Log.entryAdded' && data.params.entry.level === 'error') {
        this.errors.push(data.params.entry.text);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.exceptionDetails) throw new Error('eval failed: ' + JSON.stringify(r.exceptionDetails));
    return r.result.value;
  }
}

function clickAt(x, y) {
  return `(() => { const c = document.getElementById('game'); c.dispatchEvent(new MouseEvent('click', { clientX: ${x}, clientY: ${y}, bubbles: true })); return window.__keeper.state.screen; })()`;
}

async function main() {
  await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    `--user-data-dir=${CHROME_PROFILE}`,
    '--window-size=1280,720', `--remote-debugging-port=${DEBUG_PORT}`, 'about:blank',
  ], { stdio: 'ignore' });
  const failures = [];
  try {
    let targets = null;
    for (let i = 0; i < 40; i++) {
      try {
        targets = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)).json();
        break;
      } catch { await sleep(250); }
    }
    if (!targets) throw new Error('chrome devtools did not come up');
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    const cdp = new Cdp(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html` });
    await sleep(1200);
    const check = async (label, cond) => {
      const ok = await cdp.eval(cond);
      console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
      if (!ok) failures.push(label);
    };
    // Title -> play.
    await cdp.eval(clickAt(640, 360));
    await check('title to play', `window.__keeper.state.screen === 'play'`);
    // Take the oil can.
    await cdp.eval(clickAt(330, 498));
    await check('oil taken', `window.__keeper.state.oilTaken === true`);
    await check('oil selected', `window.__keeper.state.selected === 'oil'`);
    // Pour it into the lamp.
    await cdp.eval(clickAt(640, 430));
    await check('lamp lit', `window.__keeper.state.lampLit === true`);
    // Open the wick dial and set it to VII (cell 7 centre: 852, 392).
    await cdp.eval(clickAt(640, 430));
    await check('dial open', `window.__keeper.state.dialOpen === true`);
    await cdp.eval(clickAt(852, 392));
    await check('dial correct', `window.__keeper.state.dialCorrect === true`);
    await check('key given', `window.__keeper.state.keyTaken === true`);
    // Open the iron door, then climb.
    await cdp.eval(clickAt(1155, 500));
    await check('door open', `window.__keeper.state.doorOpen === true`);
    await cdp.eval(clickAt(1155, 500));
    await check('ending reached', `window.__keeper.state.screen === 'ending'`);
    // Play again from the ending.
    await cdp.eval(clickAt(640, 360));
    await check('play again', `window.__keeper.state.screen === 'play'`);
    // Soak: 200 random clicks, state must stay coherent, no exceptions.
    const soak = await cdp.eval(`(() => { const s = window.__keeper.state; for (let i = 0; i < 200; i++) { const c = document.getElementById('game'); c.dispatchEvent(new MouseEvent('click', { clientX: Math.floor(Math.random() * 1280), clientY: Math.floor(Math.random() * 720), bubbles: true })); } return s.screen; })()`);
    console.log(`soak done, screen=${soak}`);
    console.log(`console errors: ${cdp.errors.length}`);
    for (const e of cdp.errors) console.log('ERR ' + String(e).slice(0, 300));
    if (cdp.errors.length > 0) failures.push('console errors');
    ws.close();
  } finally {
    chrome.kill();
    server.close();
  }
  if (failures.length > 0) {
    console.log('FAILURES: ' + failures.join(', '));
    process.exitCode = 1;
  } else {
    console.log('ALL PLAY TESTS PASSED');
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
