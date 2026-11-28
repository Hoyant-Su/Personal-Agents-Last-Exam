'use strict';

// Real Chromium browser acceptance & screenshot capture for ShelfMark Public Library.
// Drives Chrome DevTools Protocol (CDP) over Node 22 native WebSocket with zero external packages.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

const pkgDir = path.resolve(__dirname, '..');
function resolveRuntimeDir() {
  if (process.env.PALE_RUNTIME_ROOT) return path.resolve(process.env.PALE_RUNTIME_ROOT);
  let cur = pkgDir;
  while (!fs.existsSync(path.join(cur, 'runtime/launch.cjs'))) {
    const parent = path.dirname(cur);
    if (parent === cur) throw new Error('Run in a PALE checkout or set PALE_RUNTIME_ROOT.');
    cur = parent;
  }
  return path.join(cur, 'runtime');
}

const runtimeDir = resolveRuntimeDir();
const { Client } = require(path.join(runtimeDir, 'client.cjs'));
const { prepare } = require(path.join(runtimeDir, 'prepare.cjs'));
const webHost = require(path.join(runtimeDir, 'web/server.cjs'));

const OUT_DIR = path.join(pkgDir, 'evidence/screenshots');

function findChromium() {
  const candidates = [process.env.CHROMIUM_BIN, '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('Set CHROMIUM_BIN to a local Chromium / chrome-headless-shell executable.');
}

async function launchChromium(bin) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sm-cdp-profile-'));
  const proc = spawn(
    bin,
    ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, '--window-size=1280,900'],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );
  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chromium startup timeout:\n${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', (code) => { clearTimeout(timer); reject(new Error(`Chromium exited (${code}):\n${stderr}`)); });
  });

  const baseHttp = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
  const versionInfo = await (await fetch(`${baseHttp}/json/version`)).json();
  const target = await (await fetch(`${baseHttp}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const pageErrors = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(msg.params.exceptionDetails.text || 'Runtime exception');
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Page.enable');
  await send('Runtime.enable');
  const setViewport = (width, height, mobile = false) =>
    send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await setViewport(1280, 900, false);

  const evalJs = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'JS eval error');
    return r.result ? r.result.value : undefined;
  };

  const waitFor = async (predicateExpr, timeoutMs = 10000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await evalJs(predicateExpr)) return;
      await new Promise((r) => setTimeout(r, 120));
    }
    throw new Error(`Timed out waiting for: ${predicateExpr}`);
  };

  const screenshot = async (filename) => {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    const dest = path.join(OUT_DIR, filename);
    fs.writeFileSync(dest, Buffer.from(data, 'base64'));
    fs.chmodSync(dest, 0o644);
    return dest;
  };

  const close = async () => {
    try { ws.close(); } catch {}
    if (proc.exitCode === null) {
      const exited = new Promise((r) => proc.once('exit', r));
      proc.kill('SIGKILL');
      await Promise.race([exited, new Promise((r) => setTimeout(r, 2000))]);
    }
    try { fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  };

  return { version: versionInfo.Browser, pageErrors, send, setViewport, evalJs, waitFor, screenshot, close };
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const bin = findChromium();
  const cdp = await launchChromium(bin);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pale-sm-browser-'));
  const prepared = prepare(pkgDir, []);
  let host = null;
  let infra = null;
  let agent = null;
  const refs = {};
  const captured = [];

  try {
    if (process.env.SKIP_REF !== '1') {
      for (const [key, url, file] of [
        ['bibliocommons', 'https://sfpl.bibliocommons.com/v2/search?query=ocean&searchType=smart', '01-ref-bibliocommons.png'],
        ['libcal', 'https://libcal.library.arizona.edu/reserve', '02-ref-libcal.png'],
      ]) {
        try {
          await cdp.send('Page.navigate', { url });
          await cdp.waitFor('document.readyState === "complete" && document.body && document.body.innerText.length > 120', 18000);
          await new Promise((r) => setTimeout(r, 1500));
          await cdp.screenshot(file);
          captured.push(file);
          refs[key] = 'captured_live';
        } catch (err) {
          refs[key] = `unavailable: ${err.message}`;
        }
      }
    }

    const stateDir = path.join(dir, 'state');
    host = await webHost.start({
      app: 'shelfmark-library',
      registry: prepared.registry,
      run: 'sm-browser-evidence',
      stateDir,
      profile: 'sandbox',
      port: 0,
    });
    infra = new Client('shelfmark-library', 'infra', 'sm-browser-evidence', stateDir, 'sm-browser-infra', { registry: prepared.registry });
    agent = new Client('shelfmark-library', 'agent', 'sm-browser-evidence', stateDir, 'sm-browser-agent', { registry: prepared.registry, profile: 'sandbox' });
    await Promise.all([infra.initialize(), agent.initialize()]);

    // 1. Open ShelfMark portal -> Catalog view with cover + branch map thumbnails
    await cdp.send('Page.navigate', { url: host.accessUrl });
    await cdp.waitFor('document.querySelectorAll("#records .record").length >= 20 && document.querySelectorAll(".attachment-card img").length >= 2');
    await cdp.screenshot('03-catalog-detail.png');
    captured.push('03-catalog-detail.png');

    // Verify search input width at mobile 390px
    await cdp.setViewport(390, 844, true);
    await new Promise((r) => setTimeout(r, 250));
    const mobileSearchWidth = await cdp.evalJs('Math.round(document.querySelector("#catalog-search").getBoundingClientRect().width)');
    assert.ok(mobileSearchWidth >= 160, `Expected wide mobile search box, got ${mobileSearchWidth}px`);
    await cdp.screenshot('09-mobile-390px.png');
    captured.push('09-mobile-390px.png');
    await cdp.setViewport(1280, 900, false);
    await new Promise((r) => setTimeout(r, 200));

    // 2. Place hold: denied on blocked Leo card, then succeed on Maya card (ttl-904)
    await cdp.evalJs('document.querySelector("[data-record-id=ttl-904]").click()');
    await cdp.waitFor('document.querySelector(".detail h2").innerText.includes("Middle School Robotics")');
    await cdp.evalJs('document.querySelector("#btn-place-hold").click()');
    await cdp.waitFor('!!document.querySelector("dialog#sm-dialog")');
    await cdp.evalJs('document.querySelector("#dlg-hold-card").value = "card-leo"; document.querySelector("#dialog-confirm-btn").click()');
    await cdp.waitFor('document.querySelector("dialog#sm-dialog .form-error").innerText.includes("blocked")');
    await cdp.screenshot('04-hold-blocked-and-place.png');
    captured.push('04-hold-blocked-and-place.png');

    // Switch to Maya's active card and confirm hold
    await cdp.evalJs('document.querySelector("#dlg-hold-card").value = "card-maya"; document.querySelector("#dialog-confirm-btn").click()');
    await cdp.waitFor('!document.querySelector("dialog#sm-dialog[open]") && document.querySelector("#status").innerText.includes("Hold placed")');

    // 3. Holds & Loans tab: change pickup branch on hld-402, verify exhausted renewal disabled on ln-304, verify blocked renewal on ln-303
    await cdp.evalJs('document.querySelector("button[data-tab=holds]").click()');
    await cdp.waitFor('!!document.querySelector("[data-record-id=hld-402]")');
    await cdp.evalJs('document.querySelector("[data-record-id=hld-402]").click()');
    await cdp.waitFor('!!document.querySelector("#btn-change-branch")');
    await cdp.evalJs('document.querySelector("#btn-change-branch").click()');
    await cdp.waitFor('!!document.querySelector("#dlg-new-branch")');
    await cdp.evalJs('document.querySelector("#dlg-new-branch").value = "br-oakridge"; document.querySelector("#dialog-confirm-btn").click()');
    await cdp.waitFor('document.querySelector("#status").innerText.includes("Oakridge")');

    // Check exhausted loan ln-304 has disabled Renew button
    await cdp.evalJs('document.querySelector("[data-record-id=ln-304]").click()');
    await cdp.waitFor('document.querySelector("#btn-renew-loan").disabled === true');
    // Check queue-blocked loan ln-303 returns friendly message
    await cdp.evalJs('document.querySelector("[data-record-id=ln-303]").click()');
    await cdp.waitFor('document.querySelector("#btn-renew-loan").disabled === false');
    await cdp.evalJs('document.querySelector("#btn-renew-loan").click()');
    await cdp.waitFor('document.querySelector("#status").innerText.includes("waiting in the hold queue")');
    await cdp.screenshot('05-holds-loans-renewal-blocked.png');
    captured.push('05-holds-loans-renewal-blocked.png');

    // 4. Cards & Fines tab: inspect Leo's blocked card, preview payment, confirm payment with receipt
    await cdp.evalJs('document.querySelector("button[data-tab=cards]").click()');
    await cdp.waitFor('!!document.querySelector("[data-record-id=card-leo]")');
    await cdp.evalJs('document.querySelector("[data-record-id=card-leo]").click()');
    await cdp.waitFor('!!document.querySelector("#btn-preview-pay-card")');
    await cdp.evalJs('document.querySelector("#btn-preview-pay-card").click()');
    await cdp.waitFor('!!document.querySelector("#dlg-unblock-impact")');
    await cdp.screenshot('06-fines-payment-preview.png');
    captured.push('06-fines-payment-preview.png');

    await cdp.evalJs('document.querySelector("#dialog-confirm-btn").click()');
    await cdp.waitFor('document.querySelector("#status").innerText.includes("Receipt rcpt-")');

    // 5. Study Rooms & Passes tab: book room with relative date + open cancel confirmation
    await cdp.evalJs('document.querySelector("button[data-tab=rooms]").click()');
    await cdp.waitFor('!!document.querySelector("[data-record-id=rm-central-a]")');
    await cdp.evalJs('document.querySelector("[data-record-id=rm-central-a]").click()');
    await cdp.waitFor('!!document.querySelector("#btn-book-room")');
    await cdp.evalJs('document.querySelector("#btn-book-room").click()');
    await cdp.waitFor('!!document.querySelector("#dlg-room-date")');
    const bookedDate = await cdp.evalJs('document.querySelector("#dlg-room-date").value');
    assert.equal(bookedDate, '2026-11-19', 'Default booking date must be tomorrow relative to virtual_now');
    await cdp.evalJs('document.querySelector("#dialog-confirm-btn").click()');
    await cdp.waitFor('document.querySelector("#status").innerText.includes("Confirmation SM-RM-")');
    await cdp.screenshot('07-rooms-booked.png');
    captured.push('07-rooms-booked.png');

    // 6. Stale-version conflict test: perform an independent MCP write, then trigger a write from stale browser state
    await cdp.evalJs('document.querySelector("button[data-tab=holds]").click()');
    await cdp.waitFor('!!document.querySelector("[data-record-id=ln-302]")');
    await cdp.evalJs('document.querySelector("[data-record-id=ln-302]").click()');
    await cdp.waitFor('!!document.querySelector("#btn-renew-loan")');
    const snap = await infra.call('env.snapshot', {});
    const ext = await agent.call('shelfmark-library.hold.suspend', {
      hold_id: 'hld-403',
      resume_at: '2026-11-28T09:00:00+00:00',
      expected_version: snap.version,
      request_id: 'ext-concurrent-suspend',
    });
    assert.equal(ext.status, 'committed');
    await cdp.evalJs('document.querySelector("#btn-renew-loan").click()');
    await cdp.waitFor('document.querySelector("#status").innerText.includes("out of date")');
    await cdp.screenshot('08-stale-version-conflict.png');
    captured.push('08-stale-version-conflict.png');

    // 7. Verify forbidden env.reset returns 403 from browser
    const forbiddenStatus = await cdp.evalJs(`(async () => {
      const s = await (await fetch('/session')).json();
      const r = await fetch('/api/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Pale-CSRF': s.csrf },
        body: JSON.stringify({ name: 'env.reset', arguments: {} })
      });
      return r.status;
    })()`);
    assert.equal(forbiddenStatus, 403);
    assert.equal(cdp.pageErrors.length, 0, `Page errors: ${cdp.pageErrors.join('; ')}`);

    return {
      passed: true,
      browser: cdp.version,
      node: process.version,
      reference_captures: refs,
      mobile_search_width_px: mobileSearchWidth,
      screenshots: captured,
      forbidden_env_reset_status: forbiddenStatus,
      page_errors: cdp.pageErrors.length,
    };
  } finally {
    await cdp.close();
    if (host) await host.close();
    if (infra) await infra.close();
    if (agent) await agent.close();
    prepared.cleanup();
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

if (require.main === module) {
  run()
    .then((r) => console.log(JSON.stringify(r, null, 2)))
    .catch((e) => { console.error(e); process.exitCode = 1; });
}
