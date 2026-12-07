// shots-driver.mjs — takes the four screenshots with headless Chrome over
// the DevTools protocol. Serves game/ on a local port, navigates to
// ?shot=1..4, captures each as a JPEG into screenshots/. Run from the
// repository root: node shots-driver.mjs

import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameRoot = join(here, 'game');
const shotsDir = join(here, 'screenshots');
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const CHROME_PROFILE = '/tmp/chrome-shots-profile';
const PORT = 8123;
const DEBUG_PORT = 9222;

const SHOTS = [
  { n: 1, file: '1-harbor-dusk.jpg' },
  { n: 2, file: '2-lamp-lit.jpg' },
  { n: 3, file: '3-door-open.jpg' },
  { n: 4, file: '4-light-returns.jpg' },
];

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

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
    this.events = [];
    ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.pending.has(data.id)) {
        const { resolve, reject } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) reject(new Error(JSON.stringify(data.error)));
        else resolve(data.result);
      } else if (data.method) {
        this.events.push(data);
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
}

async function main() {
  await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve));
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    `--user-data-dir=${CHROME_PROFILE}`,
    `--window-size=1280,720`, `--remote-debugging-port=${DEBUG_PORT}`, 'about:blank',
  ], { stdio: 'ignore' });
  try {
    let targets = null;
    for (let i = 0; i < 40; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
        targets = await res.json();
        break;
      } catch { await sleep(250); }
    }
    if (!targets) throw new Error('chrome devtools did not come up');
    const page = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
    const cdp = new Cdp(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    mkdirSync(shotsDir, { recursive: true });
    for (const shot of SHOTS) {
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/index.html?shot=${shot.n}` });
      await sleep(1500);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
      const buf = Buffer.from(data, 'base64');
      writeFileSync(join(shotsDir, shot.file), buf);
      console.log(`${shot.file}: ${buf.length} bytes`);
    }
    const errors = cdp.events.filter((e) =>
      (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') ||
      (e.method === 'Runtime.exceptionThrown'));
    console.log(`console errors: ${errors.length}`);
    for (const e of errors) console.log(JSON.stringify(e.params).slice(0, 300));
    ws.close();
  } finally {
    chrome.kill();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
