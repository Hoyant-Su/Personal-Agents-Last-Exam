// ShelfMark Public Library interactive Web GUI (BiblioCommons & LibCal structural parity).
// Uses constructable CSSStyleSheet (document.adoptedStyleSheets, CSP style-src 'self' compliant) and hash routing
// (#/catalog, #/borrowing, #/fines, #/rooms) with zero inline styles/scripts and zero Infra controls.

function installShelfMarkStyles() {
  if (typeof CSSStyleSheet === 'undefined' || !('adoptedStyleSheets' in document)) return;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :root {
      --sm-bg: #f6f4ee;
      --sm-card: #ffffff;
      --sm-bar: #3d382e;
      --sm-border: #dcd6c8;
      --sm-ink: #2e2a27;
      --sm-muted: #615b52;
      --sm-primary: #1d4e78;
      --sm-primary-dark: #143857;
      --sm-accent: #e9f1f7;
      --sm-danger: #9b1c1c;
      --sm-danger-bg: #fde8e8;
      --sm-ok: #1b5e3c;
      --sm-ok-bg: #e9f5ee;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--sm-bg);
      color: var(--sm-ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Georgia, sans-serif;
      font-size: 16px;
      line-height: 1.5;
    }
    .app-shell {
      display: block;
      min-height: 100vh;
      background: var(--sm-bg);
    }
    .sm-header {
      width: 100%;
      height: 44px;
      background: var(--sm-bar);
      color: #f6f4ee;
      display: flex;
      align-items: center;
    }
    .sm-header-inner,
    .sm-main,
    .sm-footer-inner {
      width: 100%;
      max-width: 1180px;
      margin: 0 auto;
      padding-left: 16px;
      padding-right: 16px;
      box-sizing: border-box;
    }
    .sm-header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .sm-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 800;
      font-size: 16px;
      color: #ffffff;
      white-space: nowrap;
    }
    .sm-brand-mark {
      width: 24px;
      height: 24px;
      border-radius: 5px;
      background: #dfba69;
      color: #2e2a27;
      font-weight: 800;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .sm-nav {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .sm-nav button {
      background: transparent;
      border: none;
      color: #e8e3d8;
      padding: 8px 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border-radius: 4px;
    }
    .sm-nav button[aria-current="page"] {
      background: rgba(255,255,255,0.16);
      color: #ffffff;
    }
    .sm-nav button small {
      background: rgba(223, 186, 105, 0.25);
      color: #f9e6b3;
      border-radius: 999px;
      padding: 1px 7px;
      font-size: 11px;
    }
    .sm-main {
      padding-top: 20px;
      padding-bottom: 44px;
    }
    .sm-search-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
      padding: 14px 16px;
      background: var(--sm-card);
      border: 1px solid var(--sm-border);
      border-radius: 8px;
    }
    .sm-search-left {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1 1 420px;
    }
    .sm-search-left input[type="search"] {
      flex: 1 1 auto;
      padding: 9px 12px;
      border: 1px solid #bfb7a6;
      border-radius: 6px;
      font-size: 15px;
      color: var(--sm-ink);
      background: #ffffff;
    }
    .sm-search-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .sm-search-right select {
      padding: 8px 10px;
      border: 1px solid #bfb7a6;
      border-radius: 6px;
      font-size: 14px;
      background: #ffffff;
      color: var(--sm-ink);
    }
    #status {
      margin: 0 0 16px 0;
      padding: 10px 14px;
      border-radius: 6px;
      background: var(--sm-ok-bg);
      color: var(--sm-ok);
      border: 1px solid #bddfcf;
      font-size: 14px;
      font-weight: 600;
    }
    #status[data-error="true"] {
      background: var(--sm-danger-bg);
      color: var(--sm-danger);
      border-color: #f1b5b5;
    }
    button {
      font-family: inherit;
      font-size: 14px;
      padding: 8px 13px;
      border-radius: 6px;
      border: 1px solid #bfb7a6;
      background: #ffffff;
      color: var(--sm-ink);
      cursor: pointer;
    }
    button.primary {
      background: var(--sm-primary);
      color: #ffffff;
      border-color: var(--sm-primary-dark);
      font-weight: 600;
    }
    button.primary:hover {
      background: var(--sm-primary-dark);
    }
    .sm-branch-cards {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }
    .sm-branch-card {
      display: flex;
      flex-direction: column;
      text-align: left;
      padding: 0;
      border: 1px solid var(--sm-border);
      border-radius: 8px;
      background: var(--sm-card);
      overflow: hidden;
      min-height: 150px;
    }
    .sm-branch-card svg {
      display: block;
      width: 100%;
      height: 82px;
      border-bottom: 1px solid var(--sm-border);
    }
    .sm-branch-card-body {
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .sm-branch-card-body strong {
      font-size: 14px;
      color: var(--sm-primary-dark);
    }
    .sm-branch-card-body small {
      font-size: 12px;
      color: var(--sm-muted);
    }
    .workspace {
      display: grid;
      grid-template-columns: minmax(0, 760px) minmax(300px, 1fr);
      gap: 20px;
      align-items: start;
    }
    .collection, .detail {
      background: var(--sm-card);
      border: 1px solid var(--sm-border);
      border-radius: 8px;
      padding: 16px 18px;
    }
    .collection-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid var(--sm-border);
    }
    .section-title {
      margin: 0;
      font-size: 20px;
      color: var(--sm-ink);
    }
    .collection-count {
      background: var(--sm-accent);
      color: var(--sm-primary-dark);
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 13px;
      font-weight: 700;
    }
    .record {
      display: flex;
      gap: 14px;
      align-items: flex-start;
      width: 100%;
      text-align: left;
      padding: 12px 14px;
      margin-bottom: 10px;
      border: 1px solid #e6e0d4;
      border-radius: 6px;
      background: #ffffff;
    }
    .record[aria-pressed="true"] {
      border-color: var(--sm-primary);
      background: #f2f7fb;
    }
    .record img {
      width: 84px;
      height: 116px;
      object-fit: cover;
      border-radius: 4px;
      flex: 0 0 auto;
      border: 1px solid var(--sm-border);
    }
    .record-body {
      flex: 1 1 auto;
      min-width: 0;
    }
    .row-top {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
      color: var(--sm-muted);
      margin-bottom: 4px;
    }
    .record-title {
      display: block;
      font-size: 16px;
      font-weight: 700;
      color: var(--sm-ink);
      margin-bottom: 3px;
    }
    .record-subtitle {
      display: block;
      font-size: 13px;
      color: var(--sm-muted);
      margin-bottom: 6px;
    }
    .tags, .row-bottom, .actions {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      align-items: center;
    }
    .tag {
      display: inline-block;
      padding: 2px 9px;
      border-radius: 999px;
      background: var(--sm-accent);
      color: var(--sm-primary-dark);
      font-size: 12px;
      font-weight: 600;
    }
    .detail-actions {
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--sm-border);
    }
    .kicker {
      display: block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--sm-primary);
      margin-bottom: 4px;
    }
    .metadata-line {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 7px 0;
      border-bottom: 1px solid #efece4;
      font-size: 14px;
    }
    .metadata-line span {
      color: var(--sm-muted);
    }
    .fields {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 10px;
      margin-bottom: 12px;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      font-weight: 600;
      color: var(--sm-muted);
    }
    .field input, .field select {
      padding: 7px 10px;
      border: 1px solid #bfb7a6;
      border-radius: 6px;
      font-size: 14px;
      color: var(--sm-ink);
      background: #ffffff;
    }
    dialog.active-modal {
      border: 1px solid var(--sm-border);
      border-radius: 10px;
      padding: 20px 24px;
      max-width: 460px;
      width: 90%;
      box-shadow: 0 12px 32px rgba(0,0,0,0.2);
    }
    .sm-footer {
      background: #ebe6db;
      border-top: 1px solid var(--sm-border);
      padding: 18px 0;
      font-size: 13px;
      color: var(--sm-muted);
    }
    @media (max-width: 900px) {
      .workspace { grid-template-columns: 1fr; }
      .sm-branch-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

installShelfMarkStyles();

const VALID_TABS = ['catalog', 'borrowing', 'fines', 'rooms'];
function tabFromHash() {
  const h = (location.hash || '').replace(/^#\/?/, '').split(/[?&/]/)[0].toLowerCase();
  return VALID_TABS.includes(h) ? h : null;
}
function navigateTab(tab) {
  if (!VALID_TABS.includes(tab)) return;
  state.tab = tab;
  state.selectedId = null;
  const targetHash = `#/${tab}`;
  if (location.hash !== targetHash) location.hash = targetHash;
  render();
}
window.addEventListener('hashchange', () => {
  const t = tabFromHash();
  if (t && t !== state.tab) {
    state.tab = t;
    state.selectedId = null;
    render();
  }
});

let csrfToken = '';
const pendingWrites = new Map(); // preserves request_id & expected_version across lost-response retries

const BRANCH_NAMES = {
  'br-central': 'Central Downtown Library',
  'br-westside': 'Westside Neighborhood Branch',
  'br-oakridge': 'Oakridge Tech & Study Annex',
  'br-harbor': 'Harborview Reading Room',
};

const FORMAT_LABELS = {
  print: 'Book (Print)',
  large_print: 'Large Print',
  audiobook: 'Audiobook',
  ebook: 'eBook',
  museum_pass: 'Museum Pass',
  library_of_things: 'Library of Things',
};

const STATUS_LABELS = {
  active: 'Checked Out',
  overdue: 'Overdue',
  returned: 'Returned',
  queued: 'In Queue',
  suspended: 'Paused',
  ready_for_pickup: 'Ready for Pickup',
  checked_out: 'Checked Out',
  expired: 'Expired',
  cancelled: 'Cancelled',
  open: 'Unpaid',
  disputed: 'Appeal Pending',
  paid: 'Paid',
  waived: 'Waived',
  confirmed: 'Confirmed',
  no_show: 'No Show',
  available: 'Available',
  on_hold_shelf: 'On Hold Shelf',
  in_transit: 'In Transit',
  blocked_fines: 'Blocked (Fines)',
};

const COVER_PALETTES = [
  ['#1d3b5c', '#dfba69'],
  ['#2f4a3c', '#e6c280'],
  ['#4e2a45', '#e4b3c8'],
  ['#5b321e', '#f0c987'],
  ['#253d5b', '#9ad1d4'],
  ['#3c315b', '#d4c1ec'],
  ['#1b5258', '#f2d388'],
  ['#5c2626', '#f2c6a0'],
];

const coverUrlCache = new Map();
function titleCoverUrl(t) {
  if (!t || !t.id) return '';
  if (coverUrlCache.has(t.id)) return coverUrlCache.get(t.id);
  const hash = Array.from(String(t.id)).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const [bg, accent] = COVER_PALETTES[hash % COVER_PALETTES.length];
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Cover background & spine shadow
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 160, 220);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 0, 14, 220);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 12, 128, 196);

  // Format badge
  ctx.fillStyle = accent;
  ctx.fillRect(28, 22, 112, 20);
  ctx.fillStyle = '#151b24';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText((FORMAT_LABELS[t.format] || t.format || 'BOOK').toUpperCase().slice(0, 16), 34, 36);

  // Wrapped title text
  ctx.fillStyle = '#fafaf8';
  ctx.font = 'bold 15px Georgia, serif';
  const words = String(t.title || '').split(/\s+/);
  let line = '';
  let y = 70;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 110 && line) {
      ctx.fillText(line, 28, y);
      line = w;
      y += 20;
      if (y > 140) break;
    } else {
      line = test;
    }
  }
  if (line && y <= 145) ctx.fillText(line, 28, y);

  // Divider & author
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(28, 166);
  ctx.lineTo(138, 166);
  ctx.stroke();
  ctx.fillStyle = '#dce5ef';
  ctx.font = '11px sans-serif';
  ctx.fillText(String(t.author || '').slice(0, 19), 28, 186);

  // Convert synchronously via data-to-blob for CSP img-src 'self' blob:
  const dataUrl = canvas.toDataURL('image/png');
  const bin = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  coverUrlCache.set(t.id, url);
  return url;
}

function callNumberOf(t) {
  const authorLast = String(t.author || 'LIB').trim().split(/\s+/).pop().slice(0, 3).toUpperCase();
  const subj = (t.subjects && t.subjects[0]) || '';
  if (/fiction|novel|mystery|fantasy/i.test(subj)) return `FIC ${authorLast}`;
  if (/science|tech|coding|biology/i.test(subj)) return `500.${(t.id.charCodeAt(t.id.length - 1) % 9) + 1} ${authorLast}`;
  if (/history|biography|maritime/i.test(subj)) return `909.${(t.id.charCodeAt(t.id.length - 1) % 9) + 1} ${authorLast}`;
  if (t.format === 'museum_pass') return 'PASS MUSEUM';
  if (t.format === 'library_of_things') return 'LOT KIT';
  return `025.${(t.id.charCodeAt(t.id.length - 1) % 9) + 1} ${authorLast}`;
}

function pubYearOf(t) {
  const num = Number(String(t.id || '0').replace(/\D/g, '')) || 1;
  return 2018 + (num % 8);
}

const state = {
  tab: 'catalog',
  version: null,
  virtualNow: '2026-11-18T09:00:00+00:00',
  query: '',
  formatFilter: '',
  branchFilter: '',
  availableOnly: false,
  cardFilter: '', // '' = All Family Cards
  roomDate: '2026-11-19',
  roomBranchFilter: '',
  roomKindFilter: '',
  selectedId: null,
  selectedDetail: null,
  borrowingSubtab: 'current', // 'current' | 'history'
  finesSubtab: 'open', // 'open' | 'history'
  roomsSubtab: 'availability', // 'availability' | 'bookings'
  titles: [],
  allTitlesUnfiltered: [],
  cards: [],
  holds: [],
  loans: [],
  fines: [],
  rooms: [],
  bookings: [],
  notice: '',
  noticeError: false,
  lastReceipt: null,
};

function labelOf(token) {
  if (!token) return '—';
  const k = String(token).toLowerCase();
  if (STATUS_LABELS[k]) return STATUS_LABELS[k];
  if (FORMAT_LABELS[k]) return FORMAT_LABELS[k];
  return String(token)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function branchName(id) {
  return BRANCH_NAMES[id] || labelOf(id);
}

function cardName(id) {
  const c = state.cards.find((x) => x.id === id);
  return c ? `${c.holder_name} (${c.role === 'parent' ? 'Parent' : 'Child'})` : 'Library Card';
}

function money(cents) {
  return `$${(Number(cents || 0) / 100).toFixed(2)}`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC',
  }) + ' UTC';
}

function formatTimeShort(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'value') node.value = v;
    else if (k === 'checked') node.checked = Boolean(v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const ch of children.flat()) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(typeof ch === 'string' ? document.createTextNode(ch) : ch);
  }
  return node;
}

function metaRow(label, value) {
  return el('div', { class: 'metadata-line' },
    el('span', {}, label),
    typeof value === 'string' ? el('strong', {}, value) : value
  );
}

async function authenticate() {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const token = hash.get('access');
  if (token) {
    const r = await fetch('/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    if (!r.ok) throw new Error('Session authentication failed');
    csrfToken = (await r.json()).csrf;
    history.replaceState(null, '', '/');
    return;
  }
  const r = await fetch('/session');
  if (!r.ok) throw new Error('Open the access URL printed by runtime/web/server.cjs');
  csrfToken = (await r.json()).csrf;
}

async function apiCall(name, args = {}) {
  const r = await fetch('/api/call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-pale-csrf': csrfToken },
    body: JSON.stringify({ name, arguments: args }),
  });
  const data = await r.json();
  if (data.version) state.version = data.version;
  if (data.virtual_now) state.virtualNow = data.virtual_now;
  return data;
}

async function performWrite(opKey, toolName, args, successMsgFn) {
  let meta = pendingWrites.get(opKey);
  if (!meta) {
    meta = {
      request_id: `gui-${opKey.replace(/[^a-z0-9_-]+/gi, '-')}-${Date.now()}`,
      expected_version: state.version,
    };
    pendingWrites.set(opKey, meta);
  }
  try {
    const res = await apiCall(toolName, {
      ...args,
      expected_version: meta.expected_version,
      request_id: meta.request_id,
    });
    if (res.status === 'committed' || res.duplicate) {
      pendingWrites.delete(opKey);
      state.notice = successMsgFn ? successMsgFn(res) : 'Action completed.';
      state.noticeError = false;
      if (res.payment_receipt_id) state.lastReceipt = res.payment_receipt_id;
    } else {
      pendingWrites.delete(opKey);
      state.notice = `${res.message || res.code || res.status}`;
      state.noticeError = true;
    }
    await refreshAll();
    return res;
  } catch (err) {
    // Keep pendingWrites entry so retrying reuses the exact request_id and expected_version
    state.notice = `Network interruption (${err.message}). Click again to safely retry with the same request ID.`;
    state.noticeError = true;
    render();
    return null;
  }
}

async function refreshAll() {
  const catArgs = {};
  if (state.query.trim()) catArgs.query = state.query.trim();
  if (state.formatFilter) catArgs.format = state.formatFilter;
  if (state.branchFilter) catArgs.branch_id = state.branchFilter;
  if (state.availableOnly) catArgs.available_only = true;

  const roomArgs = {};
  if (state.roomBranchFilter) roomArgs.branch_id = state.roomBranchFilter;
  if (state.roomKindFilter) roomArgs.kind = state.roomKindFilter;

  const [allCat, cat, cards, holds, loans, fines, rooms, bookings] = await Promise.all([
    apiCall('shelfmark-library.catalog.search', {}),
    apiCall('shelfmark-library.catalog.search', catArgs),
    apiCall('shelfmark-library.card.list', {}),
    apiCall('shelfmark-library.hold.list', {}),
    apiCall('shelfmark-library.loan.list', {}),
    apiCall('shelfmark-library.fine.list', {}),
    apiCall('shelfmark-library.room.search', roomArgs),
    apiCall('shelfmark-library.room.list_bookings', {}),
  ]);

  state.allTitlesUnfiltered = allCat.titles || allCat.items || [];
  state.titles = cat.titles || cat.items || [];
  state.cards = cards.cards || cards.items || [];
  state.holds = holds.holds || holds.items || [];
  state.loans = loans.loans || loans.items || [];
  state.fines = fines.fines || fines.items || [];
  state.rooms = rooms.rooms || rooms.items || [];
  state.bookings = bookings.bookings || bookings.items || [];

  // Keep roomDate anchored to virtualNow + 1 day on initial load
  if (!state._dateInit && state.virtualNow) {
    const d = new Date(Date.parse(state.virtualNow) + 86400000);
    if (!Number.isNaN(d.getTime())) state.roomDate = d.toISOString().slice(0, 10);
    state._dateInit = true;
  }

  render();
}

function openDialog(title, contentNodes, onSubmitLabel, onSubmit) {
  const existing = document.querySelector('dialog.active-modal');
  if (existing) existing.remove();
  const dlg = el('dialog', { class: 'active-modal' },
    el('h2', {}, title),
    el('div', { class: 'fields' }, ...contentNodes),
    el('div', { class: 'form-actions' },
      el('button', { type: 'button', onClick: () => dlg.close() }, 'Cancel'),
      onSubmit
        ? el('button', {
            type: 'button',
            class: 'primary',
            id: 'dialog-confirm-btn',
            onClick: async () => {
              await onSubmit(dlg);
              dlg.close();
            },
          }, onSubmitLabel)
        : null
    )
  );
  dlg.addEventListener('close', () => dlg.remove());
  document.body.appendChild(dlg);
  dlg.showModal();
  return dlg;
}

function openPlaceHoldDialog(title) {
  let chosenCard = state.cardFilter || (state.cards[0] ? state.cards[0].id : 'card-maya');
  let chosenBranch = 'br-westside';
  openDialog(
    `Place Hold: ${title.title}`,
    [
      el('label', { class: 'field' },
        el('span', {}, 'Library Card'),
        el('select', { id: 'hold-card-select', value: chosenCard, onChange: (e) => { chosenCard = e.target.value; } },
          ...state.cards.map((c) => el('option', { value: c.id }, `${c.holder_name} (${c.card_status === 'blocked_fines' ? 'Blocked — Fines' : 'Active'})`))
        )
      ),
      el('label', { class: 'field' },
        el('span', {}, 'Pickup Branch'),
        el('select', { id: 'hold-branch-select', value: chosenBranch, onChange: (e) => { chosenBranch = e.target.value; } },
          ...Object.entries(BRANCH_NAMES).map(([id, name]) => el('option', { value: id }, name))
        )
      ),
    ],
    'Confirm Hold',
    async () => {
      await performWrite(
        `hold-place-${title.id}-${chosenCard}`,
        'shelfmark-library.hold.place',
        { title_id: title.id, card_id: chosenCard, pickup_branch_id: chosenBranch },
        (res) => `Hold placed on "${title.title}" for pickup at ${branchName(chosenBranch)} (Position #${res.queue_position || 1}).`
      );
    }
  );
}

function openPauseHoldDialog(hold) {
  const defaultResume = new Date(Date.parse(state.virtualNow) + 14 * 86400000).toISOString().slice(0, 10);
  let resumeDate = defaultResume;
  openDialog(
    `Pause Hold: ${hold.title_name || hold.title_id}`,
    [
      el('label', { class: 'field' },
        el('span', {}, 'Automatically Resume On'),
        el('input', { type: 'date', id: 'pause-resume-date', value: resumeDate, onInput: (e) => { resumeDate = e.target.value; } })
      ),
    ],
    'Pause Hold',
    async () => {
      await performWrite(
        `hold-suspend-${hold.id}`,
        'shelfmark-library.hold.suspend',
        { hold_id: hold.id, resume_at: `${resumeDate}T09:00:00+00:00` },
        () => `Hold on "${hold.title_name || hold.title_id}" paused until ${formatDate(resumeDate)}.`
      );
    }
  );
}

function openChangeBranchDialog(hold) {
  let nextBranch = hold.pickup_branch_id === 'br-central' ? 'br-westside' : 'br-central';
  openDialog(
    `Change Pickup Branch`,
    [
      el('label', { class: 'field' },
        el('span', {}, 'New Pickup Branch'),
        el('select', { id: 'change-branch-select', value: nextBranch, onChange: (e) => { nextBranch = e.target.value; } },
          ...Object.entries(BRANCH_NAMES).map(([id, name]) => el('option', { value: id }, name))
        )
      ),
    ],
    'Update Branch',
    async () => {
      await performWrite(
        `hold-branch-${hold.id}`,
        'shelfmark-library.hold.change_branch',
        { hold_id: hold.id, pickup_branch_id: nextBranch },
        () => `Pickup branch updated to ${branchName(nextBranch)}.`
      );
    }
  );
}

function openCancelHoldDialog(hold) {
  openDialog(
    `Cancel Hold?`,
    [el('p', {}, `Cancel the hold on "${hold.title_name || hold.title_id}" at ${branchName(hold.pickup_branch_id)}? You will lose your place in the queue.`)],
    'Cancel Hold',
    async () => {
      await performWrite(
        `hold-cancel-${hold.id}`,
        'shelfmark-library.hold.cancel',
        { hold_id: hold.id },
        () => `Hold on "${hold.title_name || hold.title_id}" cancelled.`
      );
    }
  );
}

async function openPayFineDialog(fine) {
  const preview = await apiCall('shelfmark-library.fine.preview_payment', {
    card_id: fine.card_id,
    fine_ids: [fine.id],
  });
  openDialog(
    'Confirm Fine Payment',
    [
      metaRow('Cardholder', cardName(fine.card_id)),
      metaRow('Reason', labelOf(fine.reason)),
      metaRow('Amount Due', money(preview.total_cents || fine.amount_cents)),
      metaRow('Card Status After Payment', preview.will_unblock_card ? 'Card will be unblocked immediately' : 'Remains active / check remaining balance'),
    ],
    `Pay ${money(preview.total_cents || fine.amount_cents)}`,
    async () => {
      await performWrite(
        `fine-pay-${fine.id}`,
        'shelfmark-library.fine.pay',
        { card_id: fine.card_id, fine_ids: [fine.id], payment_method: 'card_on_file' },
        (res) => `Payment confirmed (${money(res.paid_cents || fine.amount_cents)}). Receipt: ${res.payment_receipt_id || 'issued'}.`
      );
    }
  );
}

function openAppealFineDialog(fine) {
  let reason = 'returned_in_drop_box';
  let note = 'Returned book to exterior drop box before closing time.';
  openDialog(
    'Appeal / Dispute Fine',
    [
      el('label', { class: 'field' },
        el('span', {}, 'Appeal Reason'),
        el('select', { id: 'appeal-reason-select', value: reason, onChange: (e) => { reason = e.target.value; } },
          el('option', { value: 'returned_in_drop_box' }, 'Returned in Exterior Drop Box'),
          el('option', { value: 'branch_closed' }, 'Branch Closed on Due Date'),
          el('option', { value: 'item_already_returned' }, 'Already Returned on Shelf')
        )
      ),
      el('label', { class: 'field' },
        el('span', {}, 'Explanation'),
        el('textarea', { id: 'appeal-note-input', value: note, onInput: (e) => { note = e.target.value; } }, note)
      ),
    ],
    'Submit Appeal',
    async () => {
      await performWrite(
        `fine-dispute-${fine.id}`,
        'shelfmark-library.fine.dispute',
        { fine_id: fine.id, reason, note },
        () => `Appeal submitted for ${money(fine.amount_cents)} fine. Payment is paused pending staff review.`
      );
    }
  );
}

function openBookSlotDialog(room, dateStr, startHour, endHour) {
  let chosenCard = state.cardFilter || 'card-maya';
  let purpose = room.kind === 'museum_pass' ? 'Family museum visit' : 'Quiet study session';
  const startIso = `${dateStr}T${String(startHour).padStart(2, '0')}:00:00+00:00`;
  const endIso = `${dateStr}T${String(endHour).padStart(2, '0')}:00:00+00:00`;

  openDialog(
    `Reserve ${room.name}`,
    [
      metaRow('Branch', branchName(room.branch_id)),
      metaRow('Date & Time', `${formatDate(startIso)} · ${formatTimeShort(startIso)}–${formatTimeShort(endIso)} UTC`),
      el('label', { class: 'field' },
        el('span', {}, 'Reserve Under Card'),
        el('select', { id: 'room-card-select', value: chosenCard, onChange: (e) => { chosenCard = e.target.value; } },
          ...state.cards.map((c) => el('option', { value: c.id }, c.holder_name))
        )
      ),
      el('label', { class: 'field' },
        el('span', {}, 'Purpose'),
        el('input', { type: 'text', id: 'room-purpose-input', value: purpose, onInput: (e) => { purpose = e.target.value; } })
      ),
    ],
    'Confirm Reservation',
    async () => {
      await performWrite(
        `room-book-${room.id}-${startIso}`,
        'shelfmark-library.room.book',
        { room_id: room.id, card_id: chosenCard, start_at: startIso, end_at: endIso, purpose },
        (res) => `Reserved ${room.name} (${formatDate(startIso)}). Confirmation: ${(res.booking && res.booking.confirmation_code) || res.confirmation_code || res.booking_id || 'confirmed'}.`
      );
    }
  );
}

function openCancelBookingDialog(bkg) {
  const isLate = Date.parse(state.virtualNow) > Date.parse(bkg.free_cancel_cutoff_at);
  openDialog(
    'Cancel Reservation?',
    [
      el('p', {}, `Cancel reservation ${bkg.confirmation_code} at ${branchName(bkg.branch_id)} (${formatDateTime(bkg.start_at)})?`),
      isLate ? el('p', { class: 'form-error' }, 'Note: Free cancellation window has passed; this will be recorded as a late cancellation.') : null,
    ],
    'Cancel Reservation',
    async () => {
      await performWrite(
        `room-cancel-${bkg.id}`,
        'shelfmark-library.room.cancel',
        { booking_id: bkg.id },
        () => `Reservation ${bkg.confirmation_code} cancelled.`
      );
    }
  );
}

function filterByCard(list) {
  if (!state.cardFilter) return list;
  return list.filter((x) => x.card_id === state.cardFilter);
}

function renderCatalogView() {
  const items = state.titles;
  const selected = items.find((t) => t.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  // Facets with live counts from unfiltered catalog
  const formatCounts = {};
  const branchCounts = {};
  for (const t of state.allTitlesUnfiltered) {
    formatCounts[t.format] = (formatCounts[t.format] || 0) + 1;
    const branches = new Set((t.copies || []).map((c) => c.branch_id));
    for (const b of branches) branchCounts[b] = (branchCounts[b] || 0) + 1;
  }

  const listPane = el('section', { class: 'collection', 'data-view': 'catalog', 'aria-label': 'Library catalog results' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Catalog Results'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { class: 'detail-actions' },
      el('div', { class: 'actions' },
        el('button', {
          type: 'button',
          class: state.availableOnly ? 'primary' : '',
          id: 'available-only-btn',
          onClick: () => { state.availableOnly = !state.availableOnly; refreshAll(); },
        }, state.availableOnly ? '✓ Available Now' : 'Available Now'),
        el('button', {
          type: 'button',
          class: !state.formatFilter ? 'primary' : '',
          onClick: () => { state.formatFilter = ''; refreshAll(); },
        }, `All Formats (${state.allTitlesUnfiltered.length})`),
        ...Object.entries(formatCounts).map(([fmt, cnt]) =>
          el('button', {
            type: 'button',
            class: state.formatFilter === fmt ? 'primary' : '',
            onClick: () => { state.formatFilter = state.formatFilter === fmt ? '' : fmt; refreshAll(); },
          }, `${labelOf(fmt)} (${cnt})`)
        )
      )
    ),
    el('div', { id: 'records' },
      items.length
        ? items.map((t) => {
            const avail = (t.copies || []).filter((c) => c.status === 'available').length;
            const active = selected && selected.id === t.id;
            return el('div', {
              class: 'record',
              'data-record-id': t.id,
              'aria-pressed': active ? 'true' : 'false',
              onClick: () => { state.selectedId = t.id; render(); },
            },
              el('div', { class: 'thread-row' },
                el('img', { src: titleCoverUrl(t), alt: `${t.title} cover`, width: '56', height: '76' }),
                el('span', {},
                  el('span', { class: 'record-title' }, t.title),
                  el('span', { class: 'record-subtitle' }, `${t.author} · ${labelOf(t.format)}, ${pubYearOf(t)} · ${callNumberOf(t)}`),
                  el('div', { class: 'row-bottom' },
                    el('span', { class: 'tag' }, avail > 0 ? `${avail} available` : `All out · ${t.queued_patrons || 0} waiting`),
                    el('button', {
                      type: 'button',
                      class: 'primary',
                      'data-action': 'row-place-hold',
                      'data-title-id': t.id,
                      onClick: (ev) => { ev.stopPropagation(); openPlaceHoldDialog(t); },
                    }, 'Place Hold')
                  )
                )
              )
            );
          })
        : el('div', { class: 'empty', 'data-empty': 'catalog' },
            el('h3', {}, 'No matching titles found'),
            el('p', {}, 'Try clearing the search query or facet filters.')
          )
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a catalog title')));
  } else {
    const avail = (selected.copies || []).filter((c) => c.status === 'available').length;
    detailPane = el('section', { class: 'detail', 'aria-label': 'Title details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', { type: 'button', class: 'primary', id: 'detail-place-hold-btn', onClick: () => openPlaceHoldDialog(selected) }, 'Place Hold')
        )
      ),
      el('article', {},
        el('div', { class: 'thread-row' },
          el('img', { src: titleCoverUrl(selected), alt: `${selected.title} cover`, width: '110', height: '150' }),
          el('span', {},
            el('span', { class: 'kicker' }, `${labelOf(selected.format)} · ${pubYearOf(selected)} · ${callNumberOf(selected)}`),
            el('h2', {}, selected.title),
            el('p', { class: 'muted' }, `By ${selected.author}`),
            el('div', { class: 'tags' },
              el('span', { class: 'tag' }, avail > 0 ? `${avail} Available Now` : 'Waitlist Only'),
              el('span', { class: 'tag' }, `${selected.queued_patrons || 0} on waitlist`),
              ...(selected.subjects || []).map((s) => el('span', { class: 'tag' }, labelOf(s)))
            )
          )
        ),
        selected.description ? el('p', { class: 'body-text' }, selected.description) : null,
        metaRow('ISBN', selected.isbn),
        metaRow('Loan Period', `${selected.loan_days} days (up to ${selected.max_renewals} renewals)`),
        metaRow('Branch Availability',
          el('div', { class: 'fields' },
            ...(selected.copies || []).map((cp) =>
              el('div', { class: 'row-top' },
                el('strong', {}, branchName(cp.branch_id)),
                el('span', { class: 'tag' }, labelOf(cp.status))
              )
            )
          )
        )
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderBorrowingView() {
  const allLoans = filterByCard(state.loans);
  const allHolds = filterByCard(state.holds);

  const currentLoans = allLoans
    .filter((l) => l.status !== 'returned')
    .sort((a, b) => Date.parse(a.due_at) - Date.parse(b.due_at));
  const historyLoans = allLoans
    .filter((l) => l.status === 'returned')
    .sort((a, b) => Date.parse(b.returned_at || b.checked_out_at) - Date.parse(a.returned_at || a.checked_out_at));

  const currentHolds = allHolds
    .filter((h) => ['ready_for_pickup', 'queued', 'suspended'].includes(h.status))
    .sort((a, b) => {
      if (a.status === 'ready_for_pickup' && b.status !== 'ready_for_pickup') return -1;
      if (b.status === 'ready_for_pickup' && a.status !== 'ready_for_pickup') return 1;
      return Date.parse(a.placed_at) - Date.parse(b.placed_at);
    });
  const historyHolds = allHolds
    .filter((h) => ['checked_out', 'expired', 'cancelled'].includes(h.status))
    .sort((a, b) => Date.parse(b.placed_at) - Date.parse(a.placed_at));

  const readyCount = currentHolds.filter((h) => h.status === 'ready_for_pickup').length;
  const dueSoonCount = currentLoans.filter((l) => Date.parse(l.due_at) - Date.parse(state.virtualNow) <= 4 * 86400000).length;

  const currentItems = [
    ...currentHolds.map((h) => ({ kind: 'hold', id: `h:${h.id}`, data: h })),
    ...currentLoans.map((l) => ({ kind: 'loan', id: `l:${l.id}`, data: l })),
  ];
  const historyItems = [
    ...historyLoans.map((l) => ({ kind: 'loan', id: `l:${l.id}`, data: l })),
    ...historyHolds.map((h) => ({ kind: 'hold', id: `h:${h.id}`, data: h })),
  ];

  const visibleItems = state.borrowingSubtab === 'current' ? currentItems : historyItems;
  const selected = visibleItems.find((x) => x.id === state.selectedId) || visibleItems[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'data-view': 'borrowing', 'aria-label': 'My Borrowing' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'My Borrowing'),
      el('span', { class: 'collection-count' }, `${currentLoans.length} out · ${currentHolds.length} holds`)
    ),
    el('div', { class: 'detail-actions' },
      el('div', { class: 'actions' },
        el('button', {
          type: 'button',
          class: state.borrowingSubtab === 'current' ? 'primary' : '',
          id: 'borrowing-current-btn',
          onClick: () => { state.borrowingSubtab = 'current'; state.selectedId = null; render(); },
        }, `Current (${currentItems.length})`),
        el('button', {
          type: 'button',
          class: state.borrowingSubtab === 'history' ? 'primary' : '',
          id: 'borrowing-history-btn',
          onClick: () => { state.borrowingSubtab = 'history'; state.selectedId = null; render(); },
        }, `History (${historyItems.length})`),
        el('span', { class: 'tag' }, `${dueSoonCount} due soon`),
        el('span', { class: 'tag' }, `${readyCount} ready for pickup`)
      )
    ),
    el('div', { id: 'records' },
      visibleItems.length
        ? visibleItems.map((item) => {
            const active = selected && selected.id === item.id;
            if (item.kind === 'hold') {
              const h = item.data;
              const dateLabel = h.status === 'ready_for_pickup' && h.pickup_expires_at
                ? `Pick up by ${formatDate(h.pickup_expires_at)}`
                : `Placed ${formatDate(h.placed_at)}`;
              return el('button', {
                class: 'record',
                type: 'button',
                'data-record-id': h.id,
                'aria-pressed': active ? 'true' : 'false',
                onClick: () => { state.selectedId = item.id; render(); },
              },
                el('div', { class: 'row-top' },
                  el('strong', {}, `Hold · ${cardName(h.card_id)}`),
                  el('time', {}, dateLabel)
                ),
                el('span', { class: 'record-title' }, h.title_name || h.title_id),
                el('span', { class: 'record-subtitle' }, branchName(h.pickup_branch_id)),
                el('div', { class: 'row-bottom' },
                  el('span', { class: 'tag' }, labelOf(h.status)),
                  h.status === 'queued' ? el('span', { class: 'tag' }, `Queue #${h.queue_position}`) : null
                )
              );
            }
            const l = item.data;
            const dateLabel = l.status === 'returned' ? `Returned ${formatDate(l.returned_at)}` : `Due ${formatDate(l.due_at)}`;
            return el('button', {
              class: 'record',
              type: 'button',
              'data-record-id': l.id,
              'aria-pressed': active ? 'true' : 'false',
              onClick: () => { state.selectedId = item.id; render(); },
            },
              el('div', { class: 'row-top' },
                el('strong', {}, `Loan · ${cardName(l.card_id)}`),
                el('time', {}, dateLabel)
              ),
              el('span', { class: 'record-title' }, l.title_name || l.title_id),
              el('span', { class: 'record-subtitle' }, branchName(l.branch_id)),
              el('div', { class: 'row-bottom' },
                el('span', { class: 'tag' }, labelOf(l.status)),
                el('span', { class: 'tag' }, `Renewals: ${l.renewals_used}`)
              )
            );
          })
        : el('div', { class: 'empty', 'data-empty': 'borrowing' },
            el('h3', {}, 'No borrowing records here'),
            el('p', {}, 'Switch cardholder filter or browse the catalog to borrow or place a hold.')
          )
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a loan or hold')));
  } else if (selected.kind === 'hold') {
    const h = selected.data;
    const actions = [];
    if (h.status === 'queued') {
      actions.push(el('button', { type: 'button', id: 'pause-hold-btn', onClick: () => openPauseHoldDialog(h) }, 'Pause Hold'));
      actions.push(el('button', { type: 'button', id: 'change-branch-btn', onClick: () => openChangeBranchDialog(h) }, 'Change Pickup Branch'));
    }
    if (h.status === 'suspended') {
      actions.push(el('button', {
        type: 'button',
        class: 'primary',
        id: 'resume-hold-btn',
        onClick: () => performWrite(`resume-${h.id}`, 'shelfmark-library.hold.resume', { hold_id: h.id }, () => `Hold on "${h.title_name || h.title_id}" resumed in queue.`),
      }, 'Resume Hold'));
    }
    if (['queued', 'suspended', 'ready_for_pickup'].includes(h.status)) {
      actions.push(el('button', { type: 'button', id: 'cancel-hold-btn', onClick: () => openCancelHoldDialog(h) }, 'Cancel Hold'));
    }
    detailPane = el('section', { class: 'detail', 'aria-label': 'Hold details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...actions)),
      el('article', {},
        el('span', { class: 'kicker' }, `Hold Request · ${cardName(h.card_id)}`),
        el('h2', {}, h.title_name || h.title_id),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(h.status)),
          el('span', { class: 'tag' }, branchName(h.pickup_branch_id))
        ),
        metaRow('Cardholder', cardName(h.card_id)),
        metaRow('Pickup Branch', branchName(h.pickup_branch_id)),
        metaRow('Placed On', formatDate(h.placed_at)),
        h.ready_at ? metaRow('Ready Since', formatDate(h.ready_at)) : null,
        h.pickup_expires_at ? metaRow('Pickup Deadline', formatDateTime(h.pickup_expires_at)) : null,
        h.resume_at ? metaRow('Scheduled Resume', formatDate(h.resume_at)) : null
      )
    );
  } else {
    const l = selected.data;
    const titleObj = state.allTitlesUnfiltered.find((t) => t.id === l.title_id);
    const maxRen = titleObj ? titleObj.max_renewals : 2;
    const waiting = titleObj ? titleObj.queued_patrons : 0;
    const isReturned = l.status === 'returned';
    const actions = [];
    if (!isReturned) {
      actions.push(el('button', {
        type: 'button',
        class: 'primary',
        id: 'renew-loan-btn',
        disabled: l.renewals_used >= maxRen,
        onClick: () => performWrite(`renew-${l.id}`, 'shelfmark-library.loan.renew', { loan_id: l.id }, (res) => `Loan renewed. New due date: ${formatDate(res.due_at)}.`),
      }, l.renewals_used >= maxRen ? 'Max Renewals Reached' : 'Renew Loan'));
    }
    detailPane = el('section', { class: 'detail', 'aria-label': 'Loan details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...actions)),
      el('article', {},
        el('span', { class: 'kicker' }, `Loan · ${cardName(l.card_id)}`),
        el('h2', {}, l.title_name || l.title_id),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(l.status)),
          el('span', { class: 'tag' }, `Renewals ${l.renewals_used}/${maxRen}`)
        ),
        metaRow('Cardholder', cardName(l.card_id)),
        metaRow('Checkout Branch', branchName(l.branch_id)),
        metaRow('Checked Out', formatDate(l.checked_out_at)),
        metaRow('Due Date', formatDate(l.due_at)),
        l.returned_at ? metaRow('Returned On', formatDate(l.returned_at)) : null,
        !isReturned && waiting > 0 ? metaRow('Hold Queue', `${waiting} patron(s) waiting (blocks renewal)`) : null,
        l.note ? metaRow('Notes', l.note) : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderFinesView() {
  const allFines = filterByCard(state.fines);
  const openFines = allFines.filter((f) => ['open', 'disputed'].includes(f.status));
  const historyFines = allFines.filter((f) => ['paid', 'waived'].includes(f.status));
  const visible = state.finesSubtab === 'open' ? openFines : historyFines;
  const selected = visible.find((f) => f.id === state.selectedId) || visible[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const openTotal = openFines.filter((f) => f.status === 'open').reduce((s, f) => s + f.amount_cents, 0);

  const listPane = el('section', { class: 'collection', 'data-view': 'fines', 'aria-label': 'Fines and fees' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Fines & Fees'),
      el('span', { class: 'collection-count' }, money(openTotal))
    ),
    el('div', { class: 'detail-actions' },
      el('div', { class: 'actions' },
        el('button', {
          type: 'button',
          class: state.finesSubtab === 'open' ? 'primary' : '',
          onClick: () => { state.finesSubtab = 'open'; state.selectedId = null; render(); },
        }, `Unpaid & Disputed (${openFines.length})`),
        el('button', {
          type: 'button',
          class: state.finesSubtab === 'history' ? 'primary' : '',
          onClick: () => { state.finesSubtab = 'history'; state.selectedId = null; render(); },
        }, `Paid & Waived (${historyFines.length})`)
      )
    ),
    el('div', { id: 'records' },
      visible.length
        ? visible.map((f) => {
            const active = selected && selected.id === f.id;
            return el('button', {
              class: 'record',
              type: 'button',
              'data-record-id': f.id,
              'aria-pressed': active ? 'true' : 'false',
              onClick: () => { state.selectedId = f.id; render(); },
            },
              el('div', { class: 'row-top' },
                el('strong', {}, cardName(f.card_id)),
                el('time', {}, money(f.amount_cents))
              ),
              el('span', { class: 'record-title' }, labelOf(f.reason)),
              el('span', { class: 'record-subtitle' }, `Assessed ${formatDate(f.assessed_at)}${f.payment_receipt_id ? ` · Receipt ${f.payment_receipt_id}` : ''}`),
              el('div', { class: 'row-bottom' },
                el('span', { class: 'tag' }, labelOf(f.status))
              )
            );
          })
        : el('div', { class: 'empty', 'data-empty': 'fines' }, el('h3', {}, 'No fines in this view'))
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a fine record')));
  } else {
    const actions = [];
    if (selected.status === 'open') {
      actions.push(el('button', { type: 'button', class: 'primary', id: 'pay-fine-btn', onClick: () => openPayFineDialog(selected) }, `Pay ${money(selected.amount_cents)}`));
      actions.push(el('button', { type: 'button', id: 'appeal-fine-btn', onClick: () => openAppealFineDialog(selected) }, 'Appeal Fine'));
    }
    detailPane = el('section', { class: 'detail', 'aria-label': 'Fine details' },
      el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...actions)),
      el('article', {},
        el('span', { class: 'kicker' }, `Fine · ${cardName(selected.card_id)}`),
        el('h2', {}, `${money(selected.amount_cents)} — ${labelOf(selected.reason)}`),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(selected.status)),
          selected.payment_receipt_id ? el('span', { class: 'tag' }, `Receipt: ${selected.payment_receipt_id}`) : null
        ),
        metaRow('Cardholder', cardName(selected.card_id)),
        metaRow('Assessed On', formatDate(selected.assessed_at)),
        selected.paid_at ? metaRow('Paid On', formatDate(selected.paid_at)) : null,
        selected.payment_receipt_id ? metaRow('Payment Receipt', selected.payment_receipt_id) : null,
        selected.dispute_reason ? metaRow('Appeal Reason', labelOf(selected.dispute_reason)) : null,
        selected.dispute_note ? metaRow('Appeal Note', selected.dispute_note) : null,
        selected.decision_note ? metaRow('Staff Decision', selected.decision_note) : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderRoomsView() {
  const allBkgs = filterByCard(state.bookings);
  const nowMs = Date.parse(state.virtualNow);
  const upcomingBkgs = allBkgs
    .filter((b) => b.status === 'confirmed' && Date.parse(b.end_at) >= nowMs)
    .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at));
  const pastBkgs = allBkgs
    .filter((b) => !(b.status === 'confirmed' && Date.parse(b.end_at) >= nowMs))
    .sort((a, b) => Date.parse(b.start_at) - Date.parse(a.start_at));

  if (state.roomsSubtab === 'bookings') {
    const selected = [...upcomingBkgs, ...pastBkgs].find((b) => b.id === state.selectedId) || upcomingBkgs[0] || pastBkgs[0] || null;
    if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

    const listPane = el('section', { class: 'collection', 'data-view': 'rooms-bookings', 'aria-label': 'My room bookings' },
      el('div', { class: 'collection-head' },
        el('h2', { class: 'section-title' }, 'My Bookings'),
        el('span', { class: 'collection-count' }, `${upcomingBkgs.length} upcoming`)
      ),
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', { type: 'button', id: 'rooms-grid-tab-btn', onClick: () => { state.roomsSubtab = 'availability'; state.selectedId = null; render(); } }, 'Slot Availability'),
          el('button', { type: 'button', class: 'primary', id: 'rooms-my-tab-btn' }, `My Bookings (${upcomingBkgs.length})`)
        )
      ),
      el('div', { id: 'records' },
        ...upcomingBkgs.map((b) =>
          el('button', {
            class: 'record',
            type: 'button',
            'data-record-id': b.id,
            'aria-pressed': selected && selected.id === b.id ? 'true' : 'false',
            onClick: () => { state.selectedId = b.id; render(); },
          },
            el('div', { class: 'row-top' },
              el('strong', {}, cardName(b.card_id)),
              el('time', {}, formatDate(b.start_at))
            ),
            el('span', { class: 'record-title' }, (state.rooms.find((r) => r.id === b.room_id) || {}).name || b.room_id),
            el('span', { class: 'record-subtitle' }, `${formatTimeShort(b.start_at)}–${formatTimeShort(b.end_at)} UTC · ${branchName(b.branch_id)}`),
            el('div', { class: 'row-bottom' }, el('span', { class: 'tag' }, 'Upcoming'), el('span', { class: 'tag' }, b.confirmation_code))
          )
        ),
        pastBkgs.length
          ? el('details', { class: 'more-actions' },
              el('summary', {}, `Past Booking History (${pastBkgs.length})`),
              ...pastBkgs.map((b) =>
                el('button', {
                  class: 'record',
                  type: 'button',
                  'data-record-id': b.id,
                  'aria-pressed': selected && selected.id === b.id ? 'true' : 'false',
                  onClick: () => { state.selectedId = b.id; render(); },
                },
                  el('div', { class: 'row-top' },
                    el('strong', {}, cardName(b.card_id)),
                    el('time', {}, formatDate(b.start_at))
                  ),
                  el('span', { class: 'record-title' }, (state.rooms.find((r) => r.id === b.room_id) || {}).name || b.room_id),
                  el('div', { class: 'row-bottom' },
                    el('span', { class: 'tag' }, b.status === 'confirmed' ? 'Completed' : labelOf(b.status))
                  )
                )
              )
            )
          : null
      )
    );

    let detailPane;
    if (!selected) {
      detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'No bookings found')));
    } else {
      const isUpcoming = selected.status === 'confirmed' && Date.parse(selected.end_at) >= nowMs;
      detailPane = el('section', { class: 'detail', 'aria-label': 'Booking details' },
        el('div', { class: 'detail-actions' },
          el('div', { class: 'actions' },
            isUpcoming
              ? el('button', { type: 'button', id: 'cancel-booking-btn', onClick: () => openCancelBookingDialog(selected) }, 'Cancel Reservation')
              : null
          )
        ),
        el('article', {},
          el('span', { class: 'kicker' }, `Confirmation ${selected.confirmation_code}`),
          el('h2', {}, (state.rooms.find((r) => r.id === selected.room_id) || {}).name || selected.room_id),
          el('div', { class: 'tags' },
            el('span', { class: 'tag' }, isUpcoming ? 'Confirmed' : (selected.status === 'confirmed' ? 'Completed' : labelOf(selected.status))),
            el('span', { class: 'tag' }, branchName(selected.branch_id))
          ),
          metaRow('Reserved By', cardName(selected.card_id)),
          metaRow('Date & Time', `${formatDate(selected.start_at)} · ${formatTimeShort(selected.start_at)}–${formatTimeShort(selected.end_at)} UTC`),
          metaRow('Free Cancellation Until', formatDateTime(selected.free_cancel_cutoff_at)),
          selected.purpose ? metaRow('Purpose', selected.purpose) : null,
          selected.note ? metaRow('Notes', selected.note) : null
        )
      );
    }
    return el('div', { class: 'workspace' }, listPane, detailPane);
  }

  // LibCal-style daily slot availability view
  const rooms = state.rooms;
  const selected = rooms.find((r) => r.id === state.selectedId) || rooms[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'data-view': 'rooms', 'aria-label': 'Study rooms and museum passes' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Rooms & Passes'),
      el('span', { class: 'collection-count' }, String(rooms.length))
    ),
    el('div', { class: 'detail-actions' },
      el('div', { class: 'actions' },
        el('button', { type: 'button', class: 'primary', id: 'rooms-grid-tab-btn' }, 'Slot Availability'),
        el('button', { type: 'button', id: 'rooms-my-tab-btn', onClick: () => { state.roomsSubtab = 'bookings'; state.selectedId = null; render(); } }, `My Bookings (${upcomingBkgs.length})`)
      )
    ),
    el('div', { class: 'calendar-toolbar' },
      el('label', { class: 'field' },
        el('span', {}, 'Availability Date'),
        el('input', {
          type: 'date',
          id: 'room-date-input',
          value: state.roomDate,
          onChange: (e) => { state.roomDate = e.target.value; render(); },
        })
      )
    ),
    el('div', { id: 'records' },
      rooms.map((r) => {
        const active = selected && selected.id === r.id;
        return el('button', {
          class: 'record',
          type: 'button',
          'data-record-id': r.id,
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = r.id; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, labelOf(r.kind)),
            el('time', {}, `Up to ${r.capacity} people`)
          ),
          el('span', { class: 'record-title' }, r.name),
          el('span', { class: 'record-subtitle' }, branchName(r.branch_id)),
          el('div', { class: 'row-bottom' },
            ...(r.amenities || []).slice(0, 3).map((a) => el('span', { class: 'tag' }, labelOf(a)))
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a study room or pass')));
  } else {
    const slotDefs = selected.kind === 'museum_pass'
      ? [[9, 13], [13, 17]]
      : [[9, 11], [11, 13], [13, 15], [15, 17], [17, 19]];
    const dayBkgs = state.bookings.filter(
      (b) => b.room_id === selected.id && b.status === 'confirmed' && String(b.start_at).startsWith(state.roomDate)
    );

    detailPane = el('section', { class: 'detail', 'aria-label': 'Room time slot grid' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('span', { class: 'tag' }, `Showing slots for ${formatDate(`${state.roomDate}T12:00:00+00:00`)}`)
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `${branchName(selected.branch_id)} · ${labelOf(selected.kind)}`),
        el('h2', {}, selected.name),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, `Capacity ${selected.capacity}`),
          el('span', { class: 'tag' }, `Max ${selected.max_duration_minutes} min`),
          ...(selected.amenities || []).map((a) => el('span', { class: 'tag' }, labelOf(a)))
        ),
        metaRow('Free Cancellation', `${selected.free_cancel_hours_before} hours before start`),
        el('h3', {}, 'Available Time Slots (Click a slot to reserve)'),
        el('div', { class: 'actions', id: 'room-slot-bar' },
          ...slotDefs.map(([sh, eh]) => {
            const sMs = Date.parse(`${state.roomDate}T${String(sh).padStart(2, '0')}:00:00+00:00`);
            const eMs = Date.parse(`${state.roomDate}T${String(eh).padStart(2, '0')}:00:00+00:00`);
            const isBooked = dayBkgs.some((b) => Date.parse(b.start_at) < eMs && Date.parse(b.end_at) > sMs);
            const label = `${String(sh).padStart(2, '0')}:00–${String(eh).padStart(2, '0')}:00`;
            return el('button', {
              type: 'button',
              class: isBooked ? '' : 'primary',
              disabled: isBooked,
              'data-slot-hour': String(sh),
              onClick: () => openBookSlotDialog(selected, state.roomDate, sh, eh),
            }, isBooked ? `${label} (Booked)` : `${label} · Reserve`);
          })
        )
      )
    );
  }
  const makeBranchArt = (name, code) => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 280 82');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', name);
    const bg = document.createElementNS(ns, 'rect');
    bg.setAttribute('width', '280'); bg.setAttribute('height', '82'); bg.setAttribute('fill', '#e9f1f7');
    svg.appendChild(bg);
    const roof = document.createElementNS(ns, 'polygon');
    roof.setAttribute('points', '18,34 46,16 74,34'); roof.setAttribute('fill', '#1d4e78');
    svg.appendChild(roof);
    const bldg = document.createElementNS(ns, 'rect');
    bldg.setAttribute('x', '24'); bldg.setAttribute('y', '34'); bldg.setAttribute('width', '44'); bldg.setAttribute('height', '34');
    bldg.setAttribute('fill', '#ffffff'); bldg.setAttribute('stroke', '#1d4e78'); bldg.setAttribute('stroke-width', '2');
    svg.appendChild(bldg);
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', '88'); t.setAttribute('y', '42'); t.setAttribute('fill', '#143857');
    t.setAttribute('font-size', '13'); t.setAttribute('font-weight', '700');
    t.textContent = code;
    svg.appendChild(t);
    const s = document.createElementNS(ns, 'text');
    s.setAttribute('x', '88'); s.setAttribute('y', '60'); s.setAttribute('fill', '#52606c');
    s.setAttribute('font-size', '11');
    s.textContent = 'Study & Meeting Rooms';
    svg.appendChild(s);
    return svg;
  };

  const branchCards = el('section', { class: 'sm-branch-cards', 'aria-label': 'Library branch locations' },
    ...Object.entries(BRANCH_NAMES).map(([bid, bname]) =>
      el('button', {
        class: 'sm-branch-card',
        type: 'button',
        'aria-pressed': state.roomBranchFilter === bid ? 'true' : 'false',
        onClick: () => {
          state.roomBranchFilter = state.roomBranchFilter === bid ? '' : bid;
          state.selectedId = null;
          render();
        },
      },
        makeBranchArt(bname, bname.split(' ').slice(0, 2).join(' ')),
        el('div', { class: 'sm-branch-card-body' },
          el('strong', {}, bname),
          el('small', {}, `${state.rooms.filter((r) => r.branch_id === bid).length} bookable rooms`)
        )
      )
    )
  );

  return el('div', {}, branchCards, el('div', { class: 'workspace' }, listPane, detailPane));
}

function render() {
  const root = document.getElementById('app');
  const activeLoansCount = filterByCard(state.loans).filter((l) => l.status !== 'returned').length;
  const activeHoldsCount = filterByCard(state.holds).filter((h) => ['ready_for_pickup', 'queued', 'suspended'].includes(h.status)).length;
  const openFinesCount = filterByCard(state.fines).filter((f) => ['open', 'disputed'].includes(f.status)).length;

  const navItems = [
    { id: 'catalog', label: 'Catalog', count: state.titles.length },
    { id: 'borrowing', label: 'Borrowing', count: activeLoansCount + activeHoldsCount },
    { id: 'fines', label: 'Fines', count: openFinesCount },
    { id: 'rooms', label: 'Rooms', count: state.rooms.length },
  ];

  root.replaceChildren(
    el('div', { class: 'app-shell' },
      el('header', { class: 'sm-header' },
        el('div', { class: 'sm-header-inner' },
          el('div', { class: 'sm-brand' },
            el('span', { class: 'sm-brand-mark', 'aria-hidden': 'true' }, 'S'),
            el('span', {}, 'ShelfMark Public Library')
          ),
          el('nav', { class: 'sm-nav', 'aria-label': 'ShelfMark views' },
            ...navItems.map((n) =>
              el('button', {
                type: 'button',
                'data-tab': n.id,
                'aria-current': state.tab === n.id ? 'page' : null,
                onClick: () => navigateTab(n.id),
              },
                el('span', {}, n.label),
                el('small', {}, String(n.count))
              )
            )
          )
        )
      ),
      el('main', { class: 'sm-main' },
        el('div', { class: 'sm-search-strip' },
          el('div', { class: 'sm-search-left' },
            el('input', {
              type: 'search',
              id: 'catalog-search-input',
              placeholder: 'Search books, authors, ISBN, or subjects…',
              value: state.query,
              onInput: (e) => { state.query = e.target.value; },
              onKeydown: (e) => { if (e.key === 'Enter') { navigateTab('catalog'); refreshAll(); } },
            }),
            el('button', {
              type: 'button',
              class: 'primary',
              id: 'catalog-search-btn',
              onClick: () => { navigateTab('catalog'); refreshAll(); },
            }, 'Search')
          ),
          el('div', { class: 'sm-search-right' },
            el('select', {
              id: 'cardholder-filter',
              'aria-label': 'Filter by family cardholder',
              value: state.cardFilter,
              onChange: (e) => { state.cardFilter = e.target.value; state.selectedId = null; render(); },
            },
              el('option', { value: '' }, 'All Family Cards (Lin Household)'),
              ...state.cards.map((c) =>
                el('option', { value: c.id }, `${c.holder_name}${c.card_status === 'blocked_fines' ? ' (Blocked)' : ''}`)
              )
            ),
            el('button', { type: 'button', id: 'refresh-btn', onClick: refreshAll }, 'Refresh')
          )
        ),
        el('div', { id: 'status', role: state.noticeError ? 'alert' : 'status', 'data-error': state.noticeError ? 'true' : 'false' },
          state.notice || `${activeLoansCount} checked out · ${activeHoldsCount} active holds · ${openFinesCount} open fines`
        ),
        state.tab === 'catalog' ? renderCatalogView()
          : state.tab === 'borrowing' ? renderBorrowingView()
          : state.tab === 'fines' ? renderFinesView()
          : renderRoomsView()
      ),
      el('footer', { class: 'sm-footer' },
        el('div', { class: 'sm-footer-inner' },
          'ShelfMark Public Library · Central Downtown · Westside · Oakridge Tech & Study Annex · Harborview Reading Room'
        )
      )
    )
  );
}

const initialTab = tabFromHash();
if (initialTab) state.tab = initialTab;
authenticate().then(() => {
  const afterAuthTab = tabFromHash();
  if (afterAuthTab) state.tab = afterAuthTab;
  else if (!location.hash) history.replaceState(null, '', '#/catalog');
  return refreshAll();
}).catch((e) => {
  document.getElementById('app').textContent = e.message;
});
