import { el } from '/shared/client.js';

// RecallWatch 4-view interactive Consumer Product Safety & Recalls Portal backed exclusively by Agent MCP tools via /api/call.
// Uses constructable CSSStyleSheet (document.adoptedStyleSheets, CSP style-src 'self' compliant) with zero inline styles/scripts.

function installRecallWatchStyles() {
  if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in document)) return;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :root {
      --rw-bg: #ffffff;
      --rw-bar: #f0f0f0;
      --rw-surface: #f7f8fa;
      --rw-border: #d5dce2;
      --rw-ink: #1b1b1b;
      --rw-muted: #525d68;
      --rw-blue: #005ea2;
      --rw-blue-dark: #1a4480;
      --rw-red: #b50909;
      --rw-red-bg: #fdf1f1;
      --rw-amber: #8a5300;
      --rw-amber-bg: #fff6e5;
      --rw-ok: #1b5e3c;
      --rw-ok-bg: #e9f5ee;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--rw-bg);
      color: var(--rw-ink);
      font-family: "Public Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 16px;
      line-height: 1.5;
    }
    .app-shell {
      display: block;
      min-height: 100vh;
      background: var(--rw-bg);
    }
    .rw-header {
      width: 100%;
      background: var(--rw-bar);
      border-bottom: 1px solid var(--rw-border);
    }
    .rw-utility {
      background: #e6e8eb;
      border-bottom: 1px solid var(--rw-border);
      height: 32px;
      display: flex;
      align-items: center;
      font-size: 13px;
      color: var(--rw-muted);
    }
    .rw-utility-inner,
    .rw-brand-inner,
    .rw-nav-inner,
    .rw-main,
    .rw-footer-inner {
      width: 100%;
      max-width: 1206px;
      margin: 0 auto;
      padding-left: 12px;
      padding-right: 12px;
      box-sizing: border-box;
    }
    .rw-utility-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .rw-brand-band {
      background: #ffffff;
      min-height: 118px;
      display: flex;
      align-items: center;
    }
    .rw-brand-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding-top: 14px;
      padding-bottom: 14px;
    }
    .rw-brand-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .rw-brand-mark {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      background: var(--rw-blue-dark);
      color: #ffffff;
      font-size: 24px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
    }
    .rw-brand-title {
      font-size: 24px;
      font-weight: 800;
      color: var(--rw-blue-dark);
      line-height: 1.15;
    }
    .rw-brand-sub {
      font-size: 14px;
      color: var(--rw-muted);
    }
    .rw-brand-right {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .rw-nav-band {
      background: var(--rw-bar);
      border-top: 1px solid var(--rw-border);
      min-height: 58px;
      display: flex;
      align-items: center;
    }
    .rw-nav-inner {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .rw-nav-inner button {
      background: transparent;
      border: 1px solid transparent;
      border-bottom: 3px solid transparent;
      border-radius: 4px 4px 0 0;
      padding: 12px 16px;
      font-size: 15px;
      font-weight: 700;
      color: var(--rw-ink);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .rw-nav-inner button[aria-current="page"] {
      color: var(--rw-blue-dark);
      border-bottom-color: var(--rw-blue);
      background: #ffffff;
    }
    .rw-nav-inner button small {
      background: #dce8f5;
      color: var(--rw-blue-dark);
      border-radius: 999px;
      padding: 1px 8px;
      font-size: 12px;
      font-weight: 700;
    }
    .rw-main {
      padding-top: 24px;
      padding-bottom: 48px;
    }
    .rw-page-head {
      margin-bottom: 16px;
    }
    .rw-page-head h1 {
      margin: 0 0 6px 0;
      font-size: 32px;
      line-height: 1.2;
      font-weight: 800;
      color: var(--rw-ink);
    }
    .rw-page-head p {
      margin: 0;
      color: var(--rw-muted);
      font-size: 16px;
    }
    .rw-search-bar {
      display: flex;
      align-items: stretch;
      gap: 8px;
      margin: 16px 0 18px 0;
      flex-wrap: wrap;
    }
    .rw-search-group {
      display: flex;
      flex: 1 1 460px;
      max-width: 720px;
    }
    .rw-search-group input[type="search"] {
      flex: 1 1 auto;
      padding: 10px 14px;
      border: 2px solid var(--rw-blue-dark);
      border-right: none;
      border-radius: 6px 0 0 6px;
      font-size: 15px;
      color: var(--rw-ink);
      background: #ffffff;
    }
    .rw-search-group button {
      border-radius: 0 6px 6px 0;
      padding: 10px 20px;
      background: var(--rw-blue);
      color: #ffffff;
      border: 2px solid var(--rw-blue-dark);
      font-weight: 700;
      font-size: 15px;
      cursor: pointer;
    }
    .rw-search-group button:hover {
      background: var(--rw-blue-dark);
    }
    #status {
      margin: 0 0 18px 0;
      padding: 10px 14px;
      border-radius: 6px;
      background: var(--rw-ok-bg);
      color: var(--rw-ok);
      border: 1px solid #bddfcf;
      font-size: 14px;
      font-weight: 600;
    }
    #status[data-error="true"] {
      background: var(--rw-red-bg);
      color: var(--rw-red);
      border-color: #f1b5b5;
    }
    button {
      font-family: inherit;
      font-size: 14px;
      padding: 8px 14px;
      border-radius: 6px;
      border: 1px solid var(--rw-border);
      background: #ffffff;
      color: var(--rw-ink);
      cursor: pointer;
    }
    button.primary {
      background: var(--rw-blue);
      color: #ffffff;
      border-color: var(--rw-blue-dark);
      font-weight: 700;
    }
    button.primary:hover {
      background: var(--rw-blue-dark);
    }
    .rw-cat-grid {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 22px;
    }
    .rw-cat-card {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      text-align: left;
      padding: 14px 14px;
      min-height: 102px;
      border: 1px solid var(--rw-border);
      border-top: 4px solid var(--rw-blue);
      border-radius: 6px;
      background: var(--rw-surface);
      gap: 4px;
    }
    .rw-cat-card[aria-pressed="true"] {
      background: #ebf3fa;
      border-color: var(--rw-blue);
      border-top-color: var(--rw-red);
    }
    .rw-cat-card strong {
      font-size: 14px;
      color: var(--rw-blue-dark);
      line-height: 1.25;
    }
    .rw-cat-card small {
      font-size: 12px;
      color: var(--rw-muted);
    }
    .rw-recall-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .rw-recall-card {
      display: grid;
      grid-template-columns: 124px minmax(0, 1fr);
      gap: 14px;
      text-align: left;
      padding: 14px;
      border: 1px solid var(--rw-border);
      border-radius: 8px;
      background: #ffffff;
      align-items: start;
    }
    .rw-recall-card[aria-pressed="true"] {
      border: 2px solid var(--rw-blue);
      background: #f5f9fd;
    }
    .rw-product-art {
      display: block;
      width: 124px;
      height: 102px;
      border-radius: 6px;
      border: 1px solid var(--rw-border);
      background: #f4f6f8;
    }
    .rw-recall-body {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }
    .rw-recall-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--rw-muted);
      font-weight: 600;
    }
    .rw-recall-title {
      font-size: 16px;
      font-weight: 800;
      color: var(--rw-ink);
      line-height: 1.3;
    }
    .rw-hazard-box {
      padding: 6px 10px;
      border-left: 4px solid var(--rw-red);
      background: var(--rw-red-bg);
      color: #7d0a0a;
      font-size: 13px;
      font-weight: 600;
      border-radius: 0 4px 4px 0;
    }
    .rw-hazard-box[data-severity="class_ii"] {
      border-left-color: var(--rw-amber);
      background: var(--rw-amber-bg);
      color: var(--rw-amber);
    }
    .rw-hazard-box[data-severity="class_iii"] {
      border-left-color: var(--rw-blue);
      background: #eef5fc;
      color: var(--rw-blue-dark);
    }
    .tags, .row-bottom {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-top: 4px;
    }
    .tag {
      display: inline-block;
      padding: 2px 9px;
      border-radius: 999px;
      background: #eef3f7;
      color: var(--rw-blue-dark);
      font-size: 12px;
      font-weight: 700;
    }
    .tag-danger {
      background: var(--rw-red-bg);
      color: var(--rw-red);
      border: 1px solid #f0b8b8;
    }
    .workspace {
      display: grid;
      grid-template-columns: 380px minmax(0, 1fr);
      gap: 20px;
      align-items: start;
    }
    .collection, .detail {
      border: 1px solid var(--rw-border);
      border-radius: 8px;
      background: #ffffff;
      padding: 18px 20px;
      margin-bottom: 20px;
    }
    .collection-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--rw-border);
    }
    .section-title {
      margin: 0;
      font-size: 18px;
    }
    .collection-count {
      background: #dce8f5;
      color: var(--rw-blue-dark);
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 13px;
      font-weight: 700;
    }
    .record {
      display: block;
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      margin-bottom: 8px;
      border-radius: 6px;
    }
    .record[aria-pressed="true"] {
      border-color: var(--rw-blue);
      background: #f0f6fc;
    }
    .row-top {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: var(--rw-muted);
      margin-bottom: 3px;
    }
    .record-title {
      display: block;
      font-weight: 700;
      font-size: 15px;
      color: var(--rw-ink);
    }
    .record-subtitle {
      display: block;
      font-size: 13px;
      color: var(--rw-muted);
    }
    .detail-actions {
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--rw-border);
    }
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .kicker {
      display: block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--rw-blue);
      margin-bottom: 4px;
    }
    .metadata-line {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #edf1f4;
      font-size: 14px;
    }
    .metadata-line span {
      color: var(--rw-muted);
    }
    .fields {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 12px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 14px;
      font-weight: 600;
      color: var(--rw-muted);
    }
    .field input, .field select, .field textarea {
      padding: 8px 10px;
      border: 1px solid var(--rw-border);
      border-radius: 6px;
      font-size: 14px;
      color: var(--rw-ink);
      background: #ffffff;
      max-width: 480px;
    }
    .rw-footer {
      background: var(--rw-bar);
      border-top: 1px solid var(--rw-border);
      padding: 20px 0;
      font-size: 13px;
      color: var(--rw-muted);
    }
    @media (max-width: 960px) {
      .rw-cat-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .rw-recall-grid, .workspace { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .rw-cat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .rw-recall-card { grid-template-columns: 1fr; }
    }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

installRecallWatchStyles();

const root = document.getElementById('app');
let csrfToken = '';

const PERSON_NAMES = {
  'person-priya': 'Priya Nair',
  'person-dev': 'Dev Nair',
  'person-anika': 'Anika Nair',
};

const TOKEN_LABELS = {
  class_i: 'Class I (High Risk)',
  class_ii: 'Class II (Moderate Risk)',
  class_iii: 'Class III (Low Risk)',
  active: 'Active',
  expanded: 'Expanded',
  closed: 'Closed',
  archived: 'Archived',
  matched_active: 'Active Recall Match',
  matched_archived: 'Archived Match',
  unaffected: 'No Active Recall',
  draft: 'Draft',
  submitted: 'Submitted',
  approved_refund: 'Refund Approved',
  approved_replacement: 'Replacement Approved',
  denied: 'Denied',
  withdrawn: 'Withdrawn',
  refund: 'Full Refund',
  replacement: 'Product Replacement',
  repair_kit: 'Repair Kit',
  receipt_ref: 'Purchase Receipt',
  file_ref: 'Document File',
  asset_ref: 'Photo / Attachment',
  immediate: 'Immediate Alert',
  daily_digest: 'Daily Digest',
  weekly_digest: 'Weekly Digest',
  original_payment: 'Original Payment Method',
  check: 'Mailed Check',
};

function labelOf(token) {
  if (!token) return 'None';
  const key = String(token).toLowerCase();
  if (TOKEN_LABELS[key]) return TOKEN_LABELS[key];
  return String(token)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function personName(ref) {
  return PERSON_NAMES[ref] || 'Household Member';
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function metaRow(label, value) {
  return el('div', { class: 'metadata-line' },
    el('span', {}, label),
    typeof value === 'string' ? el('strong', {}, value) : value
  );
}

async function initSession() {
  const hash = location.hash || '';
  const m = hash.match(/access=([^&]+)/);
  if (m) {
    const r = await fetch('/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: decodeURIComponent(m[1]) }),
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out.error || 'Session auth failed');
    csrfToken = out.csrf;
    history.replaceState(null, '', location.pathname + location.search);
  } else {
    const r = await fetch('/session');
    const out = await r.json();
    if (!r.ok) throw new Error(out.error || 'Session unavailable');
    csrfToken = out.csrf;
  }
}

const client = {
  async call(name, args = {}) {
    const r = await fetch('/api/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Pale-CSRF': csrfToken },
      body: JSON.stringify({ name, arguments: args }),
    });
    return r.json();
  },
};

const state = {
  tab: 'recalls',
  version: null,
  query: '',
  categoryFilter: 'all',
  selectedId: null,
  showNewClaimForm: false,
  recalls: [],
  inventory: [],
  exposures: [],
  watchlists: [],
  claims: [],
  statusMessage: '',
  isError: false,
  lastReceipt: null,
  claimForm: {
    recall_id: 'RW-2026-014',
    item_id: 'item-oat-daycare',
    remedy_type: 'refund',
    proof_kind: 'receipt_ref',
    proof_id: '',
    proof_version: '1',
    recipient_name: 'Priya Nair',
    recipient_person_ref: 'person-priya',
    shipping_address: '410 Maple Ave, Apt 3B, Exampleton, MA 02100',
    payout_method: 'original_payment',
    notes: 'Submitted through RecallWatch portal',
  },
};

let reqSeq = 1;
const nextReq = (tag) => `web-rw-${String(tag).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}-${reqSeq++}`;

async function callTool(name, args = {}) {
  const res = await client.call(name, args);
  if (res.version) state.version = res.version;
  return res;
}

function recallTitle(id) {
  const r = state.recalls.find((x) => x.id === id);
  return r ? `${r.brand} — ${r.product_name}` : id;
}

function itemLabel(id) {
  const it = state.inventory.find((x) => x.id === id);
  return it ? `${it.brand} ${it.product_name} (Lot ${it.lot_code})` : id;
}

async function refreshAll() {
  const [recalls, inv, watchlists, claims] = await Promise.all([
    callTool('recallwatch.recall.search', state.query ? { query: state.query } : {}),
    callTool('recallwatch.inventory.list', { include_archived: true }),
    callTool('recallwatch.watchlist.list', {}),
    callTool('recallwatch.claim.list', {}),
  ]);
  state.recalls = recalls.items || [];
  state.inventory = inv.items || [];
  state.exposures = inv.exposures || [];
  state.watchlists = watchlists.items || [];
  state.claims = claims.items || [];
  render();
}

async function runWrite(label, tool, args) {
  state.isError = false;
  try {
    const res = await callTool(tool, {
      ...args,
      expected_version: state.version,
      request_id: nextReq(label),
    });
    if (res.status === 'committed') {
      if (res.claim_receipt_id) {
        state.lastReceipt = res.claim_receipt_id;
        state.statusMessage = `Remedy claim submitted. Confirmation Receipt: ${res.claim_receipt_id}`;
      } else {
        state.statusMessage = `${label} completed.`;
      }
      state.isError = false;
    } else {
      const code = res.code || (res.error && res.error.code) || res.status;
      const msg = res.message || (res.error && res.error.message) || 'Request could not be completed.';
      state.statusMessage = `${label} blocked (${code}): ${msg}`;
      state.isError = true;
    }
    await refreshAll();
    return res;
  } catch (err) {
    state.statusMessage = `${label} failed: ${err.message}`;
    state.isError = true;
    render();
    return null;
  }
}

async function submitProofClaimFlow() {
  state.isError = false;
  const f = state.claimForm;
  const proofRef = f.proof_id.trim()
    ? { kind: f.proof_kind, id: f.proof_id.trim(), version: Number.parseInt(f.proof_version, 10) || 1 }
    : null;

  const preview = await callTool('recallwatch.claim.preview', {
    recall_id: f.recall_id,
    item_id: f.item_id,
    remedy_type: f.remedy_type,
    ...(proofRef ? { proof_ref: proofRef } : {}),
  });
  if (preview.status !== 'ok' || !preview.eligible) {
    const reasons = Array.isArray(preview.reasons) && preview.reasons.length ? preview.reasons.join(', ') : (preview.code || 'ineligible');
    state.statusMessage = `Claim cannot be submitted (${reasons}): please provide a valid proof-of-purchase reference before submitting.`;
    state.isError = true;
    render();
    return;
  }

  const draft = await runWrite('Create claim draft', 'recallwatch.claim.create_draft', {
    recall_id: f.recall_id,
    item_id: f.item_id,
    remedy_type: f.remedy_type,
    ...(proofRef ? { proof_ref: proofRef } : {}),
    recipient_person_ref: f.recipient_person_ref,
    recipient_name: f.recipient_name,
    shipping_address: f.shipping_address,
    payout_method: f.payout_method,
    notes: f.notes,
  });
  const draftId = draft && (draft.id || (draft.item && draft.item.id));
  if (!draft || draft.status !== 'committed' || !draftId) return;

  const submitted = await runWrite('Submit claim', 'recallwatch.claim.submit', { id: draftId });
  if (submitted && submitted.status === 'committed') {
    state.selectedId = draftId;
    state.showNewClaimForm = false;
    render();
  }
}

function makeProductSvg(recall) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 124 102');
  svg.setAttribute('class', 'rw-product-art');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${recall.brand} ${recall.product_name} illustration`);

  const sev = String(recall.severity || '').toLowerCase();
  const accent = sev === 'class_i' ? '#b50909' : sev === 'class_ii' ? '#9a5b00' : '#005ea2';
  const bgFill = sev === 'class_i' ? '#fdf2f2' : sev === 'class_ii' ? '#fff8ec' : '#eef5fc';

  const bg = document.createElementNS(ns, 'rect');
  bg.setAttribute('width', '124');
  bg.setAttribute('height', '102');
  bg.setAttribute('fill', bgFill);
  svg.appendChild(bg);

  const topBar = document.createElementNS(ns, 'rect');
  topBar.setAttribute('width', '124');
  topBar.setAttribute('height', '18');
  topBar.setAttribute('fill', accent);
  svg.appendChild(topBar);

  const sevText = document.createElementNS(ns, 'text');
  sevText.setAttribute('x', '8');
  sevText.setAttribute('y', '13');
  sevText.setAttribute('fill', '#ffffff');
  sevText.setAttribute('font-size', '10');
  sevText.setAttribute('font-weight', '700');
  sevText.textContent = sev === 'class_i' ? 'CLASS I ALERT' : sev === 'class_ii' ? 'CLASS II' : 'CLASS III';
  svg.appendChild(sevText);

  const textHint = `${recall.category || ''} ${recall.product_name || ''}`.toLowerCase();
  if (/food|oat|milk|snack|grocery|formula|beverage|tea|spice/.test(textHint)) {
    const box = document.createElementNS(ns, 'rect');
    box.setAttribute('x', '38'); box.setAttribute('y', '28'); box.setAttribute('width', '48'); box.setAttribute('height', '58');
    box.setAttribute('rx', '5'); box.setAttribute('fill', '#ffffff'); box.setAttribute('stroke', accent); box.setAttribute('stroke-width', '2');
    svg.appendChild(box);
    const band = document.createElementNS(ns, 'rect');
    band.setAttribute('x', '38'); band.setAttribute('y', '46'); band.setAttribute('width', '48'); band.setAttribute('height', '16');
    band.setAttribute('fill', accent); band.setAttribute('opacity', '0.18');
    svg.appendChild(band);
  } else if (/battery|charger|power|electronics|lamp|heater|kettle|appliance|fryer|blender/.test(textHint)) {
    const body = document.createElementNS(ns, 'rect');
    body.setAttribute('x', '32'); body.setAttribute('y', '30'); body.setAttribute('width', '60'); body.setAttribute('height', '52');
    body.setAttribute('rx', '8'); body.setAttribute('fill', '#ffffff'); body.setAttribute('stroke', '#1a4480'); body.setAttribute('stroke-width', '2');
    svg.appendChild(body);
    const dial = document.createElementNS(ns, 'circle');
    dial.setAttribute('cx', '62'); dial.setAttribute('cy', '56'); dial.setAttribute('r', '14');
    dial.setAttribute('fill', bgFill); dial.setAttribute('stroke', accent); dial.setAttribute('stroke-width', '2');
    svg.appendChild(dial);
  } else {
    const shield = document.createElementNS(ns, 'rect');
    shield.setAttribute('x', '36'); shield.setAttribute('y', '30'); shield.setAttribute('width', '52'); shield.setAttribute('height', '54');
    shield.setAttribute('rx', '10'); shield.setAttribute('fill', '#ffffff'); shield.setAttribute('stroke', accent); shield.setAttribute('stroke-width', '2');
    svg.appendChild(shield);
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', '62'); dot.setAttribute('cy', '57'); dot.setAttribute('r', '10');
    dot.setAttribute('fill', accent); dot.setAttribute('opacity', '0.25');
    svg.appendChild(dot);
  }

  const label = document.createElementNS(ns, 'text');
  label.setAttribute('x', '62');
  label.setAttribute('y', '95');
  label.setAttribute('text-anchor', 'middle');
  label.setAttribute('fill', '#3b4652');
  label.setAttribute('font-size', '9');
  label.setAttribute('font-weight', '600');
  label.textContent = String(recall.brand || 'Product').slice(0, 16);
  svg.appendChild(label);
  return svg;
}

function renderRecallsView(searchBarNode) {
  const matchedRecallIds = new Set();
  for (const e of state.exposures || []) {
    if (e.exposure_status === 'matched_active') {
      for (const rid of e.matched_recall_ids || []) matchedRecallIds.add(rid);
    }
  }

  const allItems = state.recalls;
  const categories = [
    { id: 'all', title: 'All Recalls', sub: `${allItems.length} advisories`, match: () => true },
    { id: 'class_i', title: 'Class I High Risk', sub: 'Urgent safety alerts', match: (r) => r.severity === 'class_i' },
    { id: 'matched', title: 'Household Matched', sub: `${matchedRecallIds.size} active matches`, match: (r) => matchedRecallIds.has(r.id) },
    { id: 'food', title: 'Food & Grocery', sub: 'Allergens & pantry', match: (r) => /food|grocery|oat|milk|snack|pantry|beverage/i.test(`${r.category || ''} ${r.product_name}`) },
    { id: 'appliances', title: 'Home & Appliances', sub: 'Kitchen & electronics', match: (r) => /appliance|kitchen|electronics|battery|heater|kettle|charger|fryer|blender/i.test(`${r.category || ''} ${r.product_name}`) },
    { id: 'nursery', title: 'Baby & Nursery', sub: 'Child & family gear', match: (r) => /baby|child|nursery|toy|stroller|crib/i.test(`${r.category || ''} ${r.product_name}`) },
  ];
  const activeCat = categories.find((c) => c.id === state.categoryFilter) || categories[0];
  const items = allItems.filter((r) => activeCat.match(r));
  const selected = items.find((r) => r.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const pageHead = el('div', { class: 'rw-page-head' },
    el('h1', {}, 'Recalls & Product Safety Warnings'),
    el('p', {}, 'Search official product recalls, inspect hazard severity, check household exposure matches, and file remedy claims.')
  );

  const catGrid = el('section', { class: 'rw-cat-grid', 'aria-label': 'Recall categories' },
    ...categories.map((c) => {
      const btn = el('button', {
        class: 'rw-cat-card',
        type: 'button',
        'aria-pressed': activeCat.id === c.id ? 'true' : 'false',
      },
        el('strong', {}, c.title),
        el('small', {}, c.sub)
      );
      btn.addEventListener('click', () => {
        state.categoryFilter = c.id;
        state.selectedId = null;
        render();
      });
      return btn;
    })
  );

  const resultsSection = el('section', { 'data-view': 'recalls', 'aria-label': 'Product safety recalls' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, `${activeCat.title} (${items.length})`),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records', class: items.length ? 'rw-recall-grid' : '' },
      items.length
        ? items.map((r) => {
            const active = selected && selected.id === r.id;
            const isMatched = matchedRecallIds.has(r.id);
            const btn = el('button', {
              class: 'record rw-recall-card',
              type: 'button',
              'data-record-id': r.id,
              'aria-pressed': active ? 'true' : 'false',
            },
              makeProductSvg(r),
              el('div', { class: 'rw-recall-body' },
                el('div', { class: 'rw-recall-meta' },
                  el('span', {}, `${r.brand} · ${r.id}`),
                  el('time', {}, `Remedy by ${formatDate(r.remedy_deadline_at)}`)
                ),
                el('span', { class: 'rw-recall-title' }, r.product_name),
                el('div', { class: 'rw-hazard-box', 'data-severity': String(r.severity || '').toLowerCase() },
                  `HAZARD: ${labelOf(r.hazard)}`
                ),
                el('div', { class: 'row-bottom' },
                  el('span', { class: r.severity === 'class_i' ? 'tag tag-danger' : 'tag' }, labelOf(r.severity)),
                  el('span', { class: 'tag' }, labelOf(r.status)),
                  isMatched ? el('span', { class: 'tag tag-danger' }, 'Household Matched') : null,
                  r.proof_required ? el('span', { class: 'tag' }, 'Proof Required') : null
                )
              )
            );
            btn.addEventListener('click', () => { state.selectedId = r.id; render(); });
            return btn;
          })
        : el('div', { class: 'empty', 'data-empty': 'recalls' },
            el('h3', {}, 'No matching recalls found'),
            el('p', {}, `No product safety advisories match "${state.query}". Clear the search box to browse all recalls.`)
          )
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' },
      el('div', { class: 'empty' }, el('h3', {}, 'No recall selected'), el('p', {}, 'Search or select a safety advisory from the list.'))
    );
  } else {
    const startClaimBtn = el('button', { type: 'button', class: 'primary', id: 'start-claim-from-recall-btn' }, 'Start Remedy Claim');
    startClaimBtn.addEventListener('click', () => {
      state.claimForm.recall_id = selected.id;
      const matchedExp = state.exposures.find((e) => (e.matched_recall_ids || []).includes(selected.id));
      if (matchedExp) state.claimForm.item_id = matchedExp.item_id;
      state.tab = 'claims';
      state.showNewClaimForm = true;
      render();
    });

    detailPane = el('section', { class: 'detail', 'aria-label': 'Recall details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, startClaimBtn)),
      el('article', {},
        el('span', { class: 'kicker' }, `${rNoticeKicker(selected)}`),
        el('h2', {}, `${selected.brand} — ${selected.product_name}`),
        el('div', { class: 'rw-hazard-box', 'data-severity': String(selected.severity || '').toLowerCase() },
          `HAZARD: ${labelOf(selected.hazard)}`
        ),
        el('div', { class: 'tags' },
          el('span', { class: selected.severity === 'class_i' ? 'tag tag-danger' : 'tag' }, labelOf(selected.severity)),
          el('span', { class: 'tag' }, labelOf(selected.status)),
          el('span', { class: 'tag' }, selected.proof_required ? 'Proof of Purchase Required' : 'No Proof Required')
        ),
        metaRow('Hazard Description', labelOf(selected.hazard)),
        metaRow('UPC / Barcode', selected.upc || '—'),
        metaRow('Affected Lot Codes', (selected.affected_lots || []).join(', ') || 'All lots'),
        metaRow('Remedy Deadline', formatDate(selected.remedy_deadline_at)),
        selected.published_at ? metaRow('Published Date', formatDate(selected.published_at)) : null,
        selected.summary ? el('p', { class: 'body-text' }, selected.summary) : null
      )
    );
  }
  return el('div', {}, pageHead, searchBarNode, catGrid, resultsSection, detailPane);
}

function rNoticeKicker(r) {
  return `Recall Notice ${r.id} · ${labelOf(r.category || 'consumer_product')}`;
}

function renderInventoryView() {
  const expById = new Map((state.exposures || []).map((e) => [e.item_id, e]));
  const items = state.inventory;
  const selected = items.find((it) => it.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'data-view': 'inventory', 'aria-label': 'Household inventory' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Household Inventory'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((it) => {
        const exp = expById.get(it.id);
        const active = selected && selected.id === it.id;
        const btn = el('button', {
          class: 'record',
          type: 'button',
          'data-record-id': it.id,
          'aria-pressed': active ? 'true' : 'false',
        },
          el('div', { class: 'row-top' },
            el('strong', {}, personName(it.holder_person_ref)),
            el('time', {}, `Lot ${it.lot_code}`)
          ),
          el('span', { class: 'record-title' }, `${it.brand} ${it.product_name}`),
          el('span', { class: 'record-subtitle' }, `UPC ${it.upc}`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(exp ? exp.exposure_status : 'unaffected')),
            el('span', { class: 'tag' }, labelOf(it.status))
          )
        );
        btn.addEventListener('click', () => { state.selectedId = it.id; render(); });
        return btn;
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select an inventory item')));
  } else {
    const exp = expById.get(selected.id);
    const matchedIds = (exp && exp.matched_recall_ids) || [];
    const actions = [];
    if (matchedIds.length) {
      const claimBtn = el('button', { type: 'button', class: 'primary' }, 'Start Remedy Claim');
      claimBtn.addEventListener('click', () => {
        state.claimForm.recall_id = matchedIds[0];
        state.claimForm.item_id = selected.id;
        state.tab = 'claims';
        state.showNewClaimForm = true;
        render();
      });
      actions.push(claimBtn);
    }
    if (selected.status !== 'archived') {
      const archBtn = el('button', { type: 'button', 'data-action': 'archive-item', 'data-id': selected.id }, 'Archive Item');
      archBtn.addEventListener('click', () =>
        runWrite('Archive item', 'recallwatch.inventory.archive', { id: selected.id, disposal_note: 'Disposed via RecallWatch portal' })
      );
      actions.push(archBtn);
    }

    detailPane = el('section', { class: 'detail', 'aria-label': 'Inventory item details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...actions)),
      el('article', {},
        el('span', { class: 'kicker' }, `${selected.brand} · Household Item`),
        el('h2', {}, selected.product_name),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(exp ? exp.exposure_status : 'unaffected')),
          el('span', { class: 'tag' }, labelOf(selected.status))
        ),
        metaRow('Household Member', personName(selected.holder_person_ref)),
        metaRow('Lot Code', selected.lot_code || '—'),
        metaRow('UPC / Barcode', selected.upc || '—'),
        metaRow('Matched Advisories', matchedIds.length ? matchedIds.map(recallTitle).join('; ') : 'None'),
        selected.purchased_at ? metaRow('Purchased On', formatDate(selected.purchased_at)) : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderWatchlistsView() {
  const items = state.watchlists;
  const selected = items.find((w) => w.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'data-view': 'watchlists', 'aria-label': 'Alert watchlists' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Alert Watchlists'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((w) => {
        const active = selected && selected.id === w.id;
        const btn = el('button', {
          class: 'record',
          type: 'button',
          'data-record-id': w.id,
          'aria-pressed': active ? 'true' : 'false',
        },
          el('div', { class: 'row-top' },
            el('strong', {}, labelOf(w.delivery_mode || 'immediate')),
            el('time', {}, labelOf(w.status || 'active'))
          ),
          el('span', { class: 'record-title' }, w.name || w.label || labelOf(w.category || 'watchlist')),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, `Min: ${labelOf(w.min_severity || 'class_iii')}`),
            el('span', { class: 'tag' }, labelOf(w.status || 'active'))
          )
        );
        btn.addEventListener('click', () => { state.selectedId = w.id; render(); });
        return btn;
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'No watchlists configured')));
  } else {
    const delBtn = el('button', { type: 'button', 'data-action': 'delete-watchlist', 'data-id': selected.id }, 'Remove Watchlist');
    delBtn.addEventListener('click', () => runWrite('Remove watchlist', 'recallwatch.watchlist.delete', { id: selected.id }));

    detailPane = el('section', { class: 'detail', 'aria-label': 'Watchlist details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, delBtn)),
      el('article', {},
        el('span', { class: 'kicker' }, 'Household Alert Rule'),
        el('h2', {}, selected.name || selected.label || labelOf(selected.category || 'watchlist')),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(selected.status || 'active')),
          el('span', { class: 'tag' }, labelOf(selected.delivery_mode || 'immediate'))
        ),
        metaRow('Minimum Severity', labelOf(selected.min_severity || 'class_iii')),
        metaRow('Delivery Cadence', labelOf(selected.delivery_mode || 'immediate')),
        selected.keywords && selected.keywords.length ? metaRow('Tracked Keywords', selected.keywords.join(', ')) : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderClaimsView() {
  const f = state.claimForm;
  const items = [...state.claims].reverse();
  const selected = !state.showNewClaimForm ? (items.find((c) => c.id === state.selectedId) || items[0] || null) : null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'data-view': 'claims', 'aria-label': 'Remedy claims' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Remedy Claims'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((c) => {
        const active = !state.showNewClaimForm && selected && selected.id === c.id;
        const btn = el('button', {
          class: 'record',
          type: 'button',
          'data-record-id': c.id,
          'aria-pressed': active ? 'true' : 'false',
        },
          el('div', { class: 'row-top' },
            el('strong', {}, labelOf(c.remedy_type)),
            el('time', {}, c.claim_receipt_id ? `Receipt ${c.claim_receipt_id}` : 'Draft')
          ),
          el('span', { class: 'record-title' }, recallTitle(c.recall_id)),
          el('span', { class: 'record-subtitle' }, itemLabel(c.item_id)),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(c.status)),
            c.claim_receipt_id ? el('span', { class: 'tag' }, c.claim_receipt_id) : null
          )
        );
        btn.addEventListener('click', () => { state.showNewClaimForm = false; state.selectedId = c.id; render(); });
        return btn;
      })
    )
  );

  const newClaimBtn = el('button', { type: 'button', class: 'primary', id: 'open-new-claim-btn' }, 'New Remedy Claim');
  newClaimBtn.addEventListener('click', () => { state.showNewClaimForm = true; render(); });

  let detailPane;
  if (state.showNewClaimForm || !selected) {
    const recallSelect = el('select', { id: 'claim-recall-id' },
      ...state.recalls.map((r) => el('option', { value: r.id }, `${r.brand} — ${r.product_name} (${r.id})`))
    );
    recallSelect.value = f.recall_id;
    recallSelect.addEventListener('change', () => { f.recall_id = recallSelect.value; });

    const itemSelect = el('select', { id: 'claim-item-id' },
      ...state.inventory.map((it) => el('option', { value: it.id }, `${it.brand} ${it.product_name} · Lot ${it.lot_code}`))
    );
    itemSelect.value = f.item_id;
    itemSelect.addEventListener('change', () => { f.item_id = itemSelect.value; });

    const proofKind = el('select', { id: 'claim-proof-kind' },
      el('option', { value: 'receipt_ref' }, 'Purchase Receipt'),
      el('option', { value: 'file_ref' }, 'Document File'),
      el('option', { value: 'asset_ref' }, 'Photo / Attachment')
    );
    proofKind.value = f.proof_kind;
    proofKind.addEventListener('change', () => { f.proof_kind = proofKind.value; });

    const proofIdInput = el('input', {
      type: 'text',
      id: 'claim-proof-id',
      placeholder: 'Enter receipt or document reference (e.g. rcpt-oat-daycare-2026)',
      value: f.proof_id,
    });
    proofIdInput.addEventListener('input', () => { f.proof_id = proofIdInput.value; });

    const submitBtn = el('button', { type: 'button', class: 'primary', id: 'claim-create-submit-btn' }, 'Submit Remedy Claim');
    submitBtn.addEventListener('click', () => { submitProofClaimFlow(); });

    const cancelBtn = el('button', { type: 'button' }, 'Back to Claims');
    cancelBtn.addEventListener('click', () => { state.showNewClaimForm = false; render(); });

    detailPane = el('section', { class: 'detail', id: 'new-claim-panel', 'aria-label': 'Submit remedy claim' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, cancelBtn)),
      el('article', {},
        el('span', { class: 'kicker' }, 'New Remedy Claim'),
        el('h2', {}, 'Submit Product Recall Claim'),
        el('div', { class: 'fields' },
          el('label', { class: 'field' }, el('span', {}, 'Recall Advisory'), recallSelect),
          el('label', { class: 'field' }, el('span', {}, 'Affected Household Item'), itemSelect),
          el('label', { class: 'field' }, el('span', {}, 'Proof of Purchase Type'), proofKind),
          el('label', { class: 'field' }, el('span', {}, 'Proof Reference Number'), proofIdInput)
        ),
        el('div', { class: 'reader-footer' }, submitBtn)
      )
    );
  } else {
    const actions = [newClaimBtn];
    if (selected.status === 'draft') {
      const subBtn = el('button', { type: 'button', 'data-action': 'submit-claim', 'data-id': selected.id }, 'Submit Claim');
      subBtn.addEventListener('click', () => runWrite('Submit claim', 'recallwatch.claim.submit', { id: selected.id }));
      actions.push(subBtn);
    }
    if (['draft', 'submitted'].includes(selected.status)) {
      const wdBtn = el('button', { type: 'button', 'data-action': 'withdraw-claim', 'data-id': selected.id }, 'Withdraw Claim');
      wdBtn.addEventListener('click', () => runWrite('Withdraw claim', 'recallwatch.claim.withdraw', { id: selected.id, reason: 'Withdrawn by household' }));
      actions.push(wdBtn);
    }

    detailPane = el('section', { class: 'detail', 'aria-label': 'Claim details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...actions)),
      el('article', {},
        el('span', { class: 'kicker' }, selected.claim_receipt_id ? `Confirmation Receipt ${selected.claim_receipt_id}` : 'Draft Remedy Claim'),
        el('h2', {}, recallTitle(selected.recall_id)),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(selected.status)),
          el('span', { class: 'tag' }, labelOf(selected.remedy_type)),
          selected.claim_receipt_id ? el('span', { class: 'tag' }, `Receipt: ${selected.claim_receipt_id}`) : null
        ),
        metaRow('Household Item', itemLabel(selected.item_id)),
        metaRow('Lot Code', selected.lot_code || '—'),
        metaRow('Remedy Type', labelOf(selected.remedy_type)),
        metaRow('Confirmation Receipt', selected.claim_receipt_id || 'Issued upon submission'),
        metaRow('Proof of Purchase', selected.proof_ref ? `${labelOf(selected.proof_ref.kind)} (${selected.proof_ref.id})` : 'None attached'),
        metaRow('Recipient', selected.recipient_name || personName(selected.recipient_person_ref)),
        selected.decision_note ? metaRow('Manufacturer Decision', selected.decision_note) : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function render() {
  root.textContent = '';
  const navItems = [
    { id: 'recalls', label: 'Safety Recalls', count: state.recalls.length },
    { id: 'inventory', label: 'Household Inventory', count: state.inventory.length },
    { id: 'watchlists', label: 'Alert Watchlists', count: state.watchlists.length },
    { id: 'claims', label: 'Remedy Claims', count: state.claims.length },
  ];

  const startClaimQuickBtn = el('button', { type: 'button', class: 'primary', id: 'sidebar-new-claim-btn' }, 'Start Remedy Claim');
  startClaimQuickBtn.addEventListener('click', () => {
    state.tab = 'claims';
    state.showNewClaimForm = true;
    render();
  });

  const searchInput = el('input', {
    type: 'search',
    id: 'recall-search',
    placeholder: 'Search recalls by brand, product, UPC, hazard, or lot…',
    value: state.query,
  });
  searchInput.addEventListener('input', () => { state.query = searchInput.value; });
  searchInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      state.tab = 'recalls';
      refreshAll();
    }
  });

  const searchBtn = el('button', { type: 'button', id: 'recall-search-btn' }, 'Search');
  searchBtn.addEventListener('click', () => {
    state.tab = 'recalls';
    refreshAll();
  });

  const refreshBtn = el('button', { type: 'button', id: 'refresh-btn' }, 'Refresh');
  refreshBtn.addEventListener('click', () => { refreshAll(); });

  const matchedCount = state.exposures.filter((e) => e.exposure_status === 'matched_active').length;
  const defaultStatus = `${state.recalls.length} safety recalls · ${matchedCount} household items matched${state.lastReceipt ? ` · Last receipt: ${state.lastReceipt}` : ''}`;

  const statusNode = el('div', {
    id: 'status',
    role: state.isError ? 'alert' : 'status',
    'data-error': state.isError ? 'true' : 'false',
  }, state.statusMessage || defaultStatus);

  const searchBarNode = el('div', { class: 'rw-search-bar' },
    el('div', { class: 'rw-search-group' }, searchInput, searchBtn),
    refreshBtn
  );

  let workspace;
  if (state.tab === 'recalls') workspace = renderRecallsView(searchBarNode);
  else if (state.tab === 'inventory') workspace = renderInventoryView();
  else if (state.tab === 'watchlists') workspace = renderWatchlistsView();
  else workspace = renderClaimsView();

  root.appendChild(
    el('div', { class: 'app-shell' },
      el('header', { class: 'rw-header' },
        el('div', { class: 'rw-utility' },
          el('div', { class: 'rw-utility-inner' },
            el('span', {}, 'RecallWatch Consumer Product Safety & Recall Portal'),
            el('span', {}, 'Household Account: Priya Nair (Nair Household)')
          )
        ),
        el('div', { class: 'rw-brand-band' },
          el('div', { class: 'rw-brand-inner' },
            el('div', { class: 'rw-brand-left' },
              el('span', { class: 'rw-brand-mark', 'aria-hidden': 'true' }, 'R'),
              el('div', {},
                el('div', { class: 'rw-brand-title' }, 'RecallWatch'),
                el('div', { class: 'rw-brand-sub' }, 'Product Safety Advisories, Household Exposure Matching & Remedy Claims')
              )
            ),
            el('div', { class: 'rw-brand-right' }, startClaimQuickBtn)
          )
        ),
        el('div', { class: 'rw-nav-band' },
          el('nav', { class: 'rw-nav-inner', 'aria-label': 'RecallWatch views' },
            ...navItems.map((n) => {
              const btn = el('button', {
                type: 'button',
                'data-tab': n.id,
                'aria-current': state.tab === n.id ? 'page' : null,
              }, el('span', {}, n.label), el('small', {}, String(n.count)));
              btn.addEventListener('click', () => {
                state.tab = n.id;
                state.showNewClaimForm = false;
                state.selectedId = null;
                render();
              });
              return btn;
            })
          )
        )
      ),
      el('main', { class: 'rw-main' },
        state.tab !== 'recalls' ? searchBarNode : null,
        statusNode,
        workspace
      ),
      el('footer', { class: 'rw-footer' },
        el('div', { class: 'rw-footer-inner' },
          'RecallWatch Product Safety Portal · Household Inventory Exposure Matching · Remedy Claims & Watchlist Alerts'
        )
      )
    )
  );
}

initSession()
  .then(() => refreshAll())
  .catch((err) => {
    state.statusMessage = `Unable to connect: ${err.message}`;
    state.isError = true;
    render();
  });
