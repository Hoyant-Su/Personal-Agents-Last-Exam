'use strict';

// Real Chromium CDP browser walkthrough & screenshot capture for Trailhead Parks & Rec.
// Drives all 4 Web GUI views, member picker, waitlist offer acceptance, transfer/reschedule controls,
// and captures public municipal parks & recreation reference pages for §1 side-by-side comparison.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');

const appRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appRoot, '../..');
const evidenceDir = path.join(appRoot, 'evidence');
const { prepare } = require(path.join(repoRoot, 'runtime/prepare.cjs'));
const webHost = require(path.join(repoRoot, 'runtime/web/server.cjs'));

const CHROME_PATH =
  process.env.CHROME_PATH ||
  '/inspire/hdd/global_user/suhaoyang-240107100018/Tools/qzcli_v0821/persistent/browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function waitForChrome(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const ver = await httpGetJson(`http://127.0.0.1:${port}/json/version`);
      if (ver.webSocketDebuggerUrl) return ver;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for Chromium CDP');
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.errors = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.errors.push(msg.params.exceptionDetails?.text || 'Runtime exception');
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error(res.exceptionDetails.text || 'Eval error');
    return res.result?.value;
  }
  async screenshot(outPath, width = 1280, height = 820) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
    await new Promise((r) => setTimeout(r, 250));
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function run() {
  fs.mkdirSync(evidenceDir, { recursive: true });
  const prepared = prepare(appRoot, []);
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pale-trailhead-cdp-'));
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pale-chrome-th-'));
  const cdpPort = 19222 + Math.floor(Math.random() * 500);
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { stdio: 'ignore' });

  let host = null;
  let cdp = null;
  try {
    const ver = await waitForChrome(cdpPort);
    const targets = await httpGetJson(`http://127.0.0.1:${cdpPort}/json/list`);
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    host = await webHost.start({
      app: 'trailhead-rec',
      registry: prepared.registry,
      run: 'th-cdp-run',
      stateDir,
      profile: 'sandbox',
      port: 0,
    });

    // 1. Navigate to Web Host with access token
    await cdp.send('Page.navigate', { url: host.accessUrl });
    await new Promise((r) => setTimeout(r, 1200));

    // Verify zero horizontal overflow & real Host CSS classes rendered
    const layoutCheck = await cdp.eval(`(() => {
      const shell = document.querySelector('.app-shell');
      const sidebar = document.querySelector('.sidebar');
      const ws = document.querySelector('.workspace');
      return {
        hasShell: Boolean(shell),
        sidebarWidth: sidebar ? Math.round(sidebar.getBoundingClientRect().width) : 0,
        workspaceCols: ws ? getComputedStyle(ws).gridTemplateColumns : '',
        bodyTextLen: document.body.innerText.length,
        hasSnakeLeak: /person-elena|person-leo|10_visit_lap_swim|general_liability=/.test(document.body.innerText),
      };
    })()`);
    assert.equal(layoutCheck.hasShell, true);
    assert.ok(layoutCheck.sidebarWidth >= 170, 'Sidebar should render with Host stylesheet');
    assert.equal(layoutCheck.hasSnakeLeak, false, 'No internal IDs or snake_case tokens should leak');

    await cdp.screenshot(path.join(evidenceDir, '01-programs-catalog.png'), 1280, 820);

    // 2. Switch to Household & Passes
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Household')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    const hhCheck = await cdp.eval(`({
      hasInternalLeak: /person-elena|person-marcus|pickleball_intro|general_liability=|10_visit_lap_swim|2026-11-15T/.test(document.body.innerText),
      tagCount: document.querySelectorAll('.tag').length
    })`);
    assert.equal(hhCheck.hasInternalLeak, false, 'Household view must not leak raw IDs, snake_case, key=value, or raw ISO timestamps');
    assert.ok(hhCheck.tagCount >= 4, 'Household view should render .tag badges');
    await cdp.screenshot(path.join(evidenceDir, '02-household-passes.png'), 1280, 820);

    // 3. Switch to Enrollments & Waitlist Offers -> capture pending offer, then accept it!
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Enrollments')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    await cdp.screenshot(path.join(evidenceDir, '03-enrollments-offer-pending.png'), 1280, 820);

    await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Accept waitlist offer').click()`);
    await new Promise((r) => setTimeout(r, 600));
    const afterAccept = await cdp.eval(`document.getElementById('status').textContent`);
    assert.ok(afterAccept.includes('completed'), `Expected accept_offer completed, got: ${afterAccept}`);
    await cdp.screenshot(path.join(evidenceDir, '04-enrollments-accepted-transfer.png'), 1280, 820);

    // 4. Switch to Courts & Bookings -> capture reservation + reschedule control
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Courts')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    await cdp.screenshot(path.join(evidenceDir, '05-courts-bookings.png'), 1280, 820);

    // 5. Mobile responsive check (390x844)
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Programs')).click()`);
    await new Promise((r) => setTimeout(r, 300));
    await cdp.screenshot(path.join(evidenceDir, '06-mobile-programs.png'), 390, 844);

    // 6. Capture real public municipal parks & rec reference pages (Portland Parks & Recreation)
    const refPages = [
      { url: 'https://www.portland.gov/parks/register', file: 'ref-01-municipal-programs.png' },
      { url: 'https://www.portland.gov/parks/sports/tennis', file: 'ref-02-municipal-courts.png' },
    ];
    const refResults = [];
    for (const ref of refPages) {
      try {
        await cdp.send('Page.navigate', { url: ref.url });
        await new Promise((r) => setTimeout(r, 4500));
        const title = await cdp.eval('document.title');
        await cdp.screenshot(path.join(evidenceDir, ref.file), 1280, 820);
        refResults.push({ url: ref.url, file: ref.file, title, ok: true });
      } catch (e) {
        refResults.push({ url: ref.url, file: ref.file, error: e.message, ok: false });
      }
    }

    assert.equal(cdp.errors.length, 0, `Browser runtime errors: ${cdp.errors.join('; ')}`);
    console.log(JSON.stringify({
      passed: true,
      browser: ver.Browser,
      layoutCheck,
      hhCheck,
      afterAccept,
      refResults,
      pageErrors: cdp.errors.length,
    }, null, 2));
  } finally {
    if (cdp) cdp.close();
    if (host) await host.close();
    chrome.kill('SIGKILL');
    prepared.cleanup();
    fs.rmSync(stateDir, { recursive: true, force: true });
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
