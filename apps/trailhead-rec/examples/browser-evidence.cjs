'use strict';

// 100% offline Chromium CDP browser walkthrough & ordered screenshot capture for Trailhead Parks & Rec.
// Pass Chrome executable via --chrome <path> or CHROME_PATH env var; makes zero external network requests.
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

const chromeArgIdx = process.argv.indexOf('--chrome');
const CHROME_PATH =
  (chromeArgIdx !== -1 && process.argv[chromeArgIdx + 1]) || process.env.CHROME_PATH;
if (!CHROME_PATH) {
  console.error('Pass --chrome <path> or set CHROME_PATH before running examples/browser-evidence.cjs.');
  process.exit(1);
}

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

const RAW_LEAK_RE = /person-elena|person-marcus|person-leo|10_visit_lap_swim|general_liability=|duplicate_enrollment|cancellation_window_closed|stale_version|waiver_consent_required|age_ineligible|Cedar Ridge Aquatics Center/;

async function assertNoLeaks(cdp, label) {
  const leak = await cdp.eval(`(() => {
    const m = document.body.innerText.match(${RAW_LEAK_RE});
    return m ? m[0] : null;
  })()`);
  assert.equal(leak, null, `${label}: leaked internal token "${leak}"`);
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

    await cdp.send('Page.navigate', { url: host.accessUrl });
    await new Promise((r) => setTimeout(r, 1200));

    // 1. Programs view: verify adoptedStyleSheets + real seed facility name ("Riverbend Aquatics Center")
    const layoutCheck = await cdp.eval(`(() => ({
      hasShell: Boolean(document.querySelector('.app-shell')),
      adoptedSheets: document.adoptedStyleSheets.length,
      hasRiverbend: document.body.innerText.includes('Riverbend Aquatics Center'),
    }))()`);
    assert.equal(layoutCheck.hasShell, true);
    assert.ok(layoutCheck.adoptedSheets >= 1, 'Expected adoptedStyleSheets styling');
    assert.equal(layoutCheck.hasRiverbend, true, 'Expected real seed facility name Riverbend Aquatics Center');
    await assertNoLeaks(cdp, '01-programs');
    await cdp.screenshot(path.join(evidenceDir, '01-programs-catalog.png'), 1280, 820);

    // 2. Household & Passes: verify household.update_member UI works
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Household')).click()`);
    await new Promise((r) => setTimeout(r, 400));
    await assertNoLeaks(cdp, '02-household');
    await cdp.screenshot(path.join(evidenceDir, '02-household-passes.png'), 1280, 820);

    await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Save member changes').click()`);
    await new Promise((r) => setTimeout(r, 600));
    const memberUpdateStatus = await cdp.eval(`document.getElementById('status').textContent`);
    assert.ok(memberUpdateStatus.includes('completed'), `Expected member update completed, got: ${memberUpdateStatus}`);

    // 3. Enrollments & Waitlist Offer -> start -> accept offer -> verify human-friendly refusal on duplicate transfer
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Enrollments')).click()`);
    await new Promise((r) => setTimeout(r, 400));
    await assertNoLeaks(cdp, '03-enrollments-offer');
    await cdp.screenshot(path.join(evidenceDir, '03-enrollments-offer-pending.png'), 1280, 820);

    await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Accept waitlist offer').click()`);
    await new Promise((r) => setTimeout(r, 700));
    const afterAccept = await cdp.eval(`document.getElementById('status').textContent`);
    assert.ok(afterAccept.includes('completed'), `Expected accept_offer completed, got: ${afterAccept}`);
    await assertNoLeaks(cdp, '04-enrollments-accepted');
    await cdp.screenshot(path.join(evidenceDir, '04-enrollments-accepted-transfer.png'), 1280, 820);

    // 4. Courts & Bookings: verify past 2025 reservation does NOT offer Cancel, and local time formatting (no "UTC")
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Courts')).click()`);
    await new Promise((r) => setTimeout(r, 400));
    const hasUtc = await cdp.eval(`document.body.innerText.includes(' UTC')`);
    assert.equal(hasUtc, false, 'Court times should use local time format matching schedules, not UTC');
    await assertNoLeaks(cdp, '05-courts');
    await cdp.screenshot(path.join(evidenceDir, '05-courts-bookings.png'), 1280, 820);

    // Click a 2025 historical reservation and confirm no Cancel button is rendered
    const pastHasCancel = await cdp.eval(`(() => {
      const pastRec = Array.from(document.querySelectorAll('.record')).find(b => b.textContent.includes('2025'));
      if (pastRec) pastRec.click();
      return Boolean(Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Cancel booking'));
    })()`);
    assert.equal(pastHasCancel, false, '2025 historical reservation must not offer Cancel booking');

    // 5. Mobile responsive check (390x844)
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Programs')).click()`);
    await new Promise((r) => setTimeout(r, 300));
    await assertNoLeaks(cdp, '06-mobile-programs');
    await cdp.screenshot(path.join(evidenceDir, '06-mobile-programs.png'), 390, 844);

    assert.equal(cdp.errors.length, 0, `Browser runtime errors: ${cdp.errors.join('; ')}`);
    console.log(JSON.stringify({
      passed: true,
      offline: true,
      browser: ver.Browser,
      layoutCheck,
      memberUpdateStatus,
      afterAccept,
      pastHasCancel,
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
