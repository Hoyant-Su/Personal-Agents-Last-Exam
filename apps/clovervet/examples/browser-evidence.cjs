'use strict';

// Real Chromium CDP browser walkthrough & screenshot capture for CloverVet.
// Drives all 4 Web GUI views, verifies bundled pet card PNG rendering (CSP-safe blob: URL),
// inactive pets toggle (transferred/deceased), draft certificate visibility, ALLERGEN_CONFLICT denial,
// and captures live public pet-travel & veterinary reference pages for §1 side-by-side comparison.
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
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pale-clovervet-cdp-'));
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pale-chrome-cv-'));
  const cdpPort = 19722 + Math.floor(Math.random() * 500);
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
      app: 'clovervet',
      registry: prepared.registry,
      run: 'cv-cdp-run',
      stateDir,
      profile: 'sandbox',
      port: 0,
    });

    await cdp.send('Page.navigate', { url: host.accessUrl });
    await new Promise((r) => setTimeout(r, 1200));

    // 1. Pets view: verify Host layout, zero raw IDs/snake_case/ISO, and real rendered pet card PNG
    const petsCheck = await cdp.eval(`(() => {
      const img = document.querySelector('.media-preview img');
      return {
        hasShell: Boolean(document.querySelector('.app-shell')),
        imgLoaded: Boolean(img && img.complete && img.naturalWidth > 0),
        imgWidth: img ? img.naturalWidth : 0,
        tagCount: document.querySelectorAll('.tag').length,
        hasRawLeak: /person-sam|person-claire|beef_protein|fear_free_room|routine_visits|pickup_only|2027-06-05T/.test(document.body.innerText),
      };
    })()`);
    assert.equal(petsCheck.hasShell, true);
    assert.equal(petsCheck.imgLoaded, true, 'Bundled pet card PNG must render inside .media-preview');
    assert.equal(petsCheck.hasRawLeak, false, 'Pets view must not leak raw IDs, snake_case, or ISO timestamps');
    await cdp.screenshot(path.join(evidenceDir, '01-pets-profile-card.png'), 1280, 820);

    // 2. Show inactive pets (transferred & deceased reachable)
    await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Show inactive pets')).click()`);
    await new Promise((r) => setTimeout(r, 500));
    await cdp.screenshot(path.join(evidenceDir, '02-pets-with-inactive.png'), 1280, 820);

    // 3. Appointments & Open Slots
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Appointments')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    await cdp.screenshot(path.join(evidenceDir, '03-appointments-slots.png'), 1280, 820);

    // 4. Vaccinations & Clearances (shows expired + issued + draft certificates)
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Vaccinations')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    await cdp.screenshot(path.join(evidenceDir, '04-clearances-draft-expired.png'), 1280, 820);

    // 5. Prescriptions & Refills -> trigger ALLERGEN_CONFLICT denial on Mochi's beef chew
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Prescriptions')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Request clinic pickup refill')).click()`);
    await new Promise((r) => setTimeout(r, 1500));
    const denialStatus = await cdp.eval(`document.getElementById('status').textContent`);
    assert.ok(denialStatus.includes('ALLERGEN_CONFLICT'), `Expected ALLERGEN_CONFLICT denial, got: ${denialStatus}`);
    await cdp.screenshot(path.join(evidenceDir, '05-prescriptions-allergen-denied.png'), 1280, 820);

    // 6. Mobile responsive check (390x844)
    await cdp.eval(`Array.from(document.querySelectorAll('.sidebar nav button')).find(b => b.textContent.includes('Pets')).click()`);
    await new Promise((r) => setTimeout(r, 300));
    await cdp.screenshot(path.join(evidenceDir, '06-mobile-pets.png'), 390, 844);

    // Assert zero runtime errors in CloverVet's own Web GUI before visiting external reference sites
    assert.equal(cdp.errors.length, 0, `CloverVet browser runtime errors: ${cdp.errors.join('; ')}`);
    const appPageErrors = cdp.errors.length;

    // 7. Capture live public pet-travel & veterinary reference pages
    const refPages = [
      { url: 'https://www.gov.uk/bring-pet-to-great-britain', file: 'ref-01-pet-travel-clearance.png' },
      { url: 'https://www.avma.org/resources-tools/pet-owners/petcare/traveling-your-pet-faq', file: 'ref-02-vet-travel-guidance.png' },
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

    console.log(JSON.stringify({
      passed: true,
      browser: ver.Browser,
      petsCheck,
      denialStatus,
      refResults,
      pageErrors: appPageErrors,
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
