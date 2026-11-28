import { el, human, tag, metadata } from '/shared/client.js';

// ShelfMark Public Library — Patron-facing Web Portal backed exclusively by Agent MCP tools.
// Uses PALE's shared stylesheet (/shared/style.css) for a responsive two-column master-detail layout.
const root = document.getElementById('app');
let csrfToken = '';

const state = {
  tab: 'catalog',
  version: null,
  virtualNow: '2026-11-18T09:00:00+00:00',
  branches: [],
  titles: [],
  cards: [],
  holds: [],
  loans: [],
  fines: [],
  rooms: [],
  bookings: [],
  selectedId: null,
  selectedDetail: null,
  query: '',
  catalogFormat: '',
  catalogBranch: '',
  catalogAvailableOnly: false,
  roomBranch: '',
  roomKind: '',
  roomMinCapacity: '',
  roomAmenity: '',
  roomDate: '',
  roomStartTime: '10:00',
  roomEndTime: '12:00',
  statusText: 'Ready',
  statusError: false,
  pendingRequests: new Map(), // actionKey -> { requestId, version } for lost-response retry reuse
  blobUrls: [],
};

function clearBlobs() {
  for (const u of state.blobUrls) URL.revokeObjectURL(u);
  state.blobUrls = [];
}

function base64ToBlobUrl(b64) {
  if (!b64) return null;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  state.blobUrls.push(url);
  return url;
}

function fmtMoney(cents) {
  return `$${((cents || 0) / 100).toFixed(2)}`;
}

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(d);
}

function fmtDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC',
  }).format(d) + ' UTC';
}

function addDaysIsoDate(baseIso, days) {
  const ms = Date.parse(baseIso || '2026-11-18T09:00:00+00:00') + days * 86400000;
  return new Date(ms).toISOString().slice(0, 10);
}

function branchName(id) {
  const b = state.branches.find((x) => x.id === id);
  return b ? b.name : human(id);
}

function cardName(id) {
  const c = state.cards.find((x) => x.id === id);
  return c ? `${c.holder_name} (${c.role === 'parent' ? 'Parent' : 'Child'} Card)` : human(id);
}

function titleName(id) {
  const t = state.titles.find((x) => x.id === id);
  return t ? t.title : human(id);
}

function roomName(id) {
  const r = state.rooms.find((x) => x.id === id);
  return r ? r.name : human(id);
}

const COPY_STATUS_LABELS = {
  available: 'Available',
  checked_out: 'Checked Out',
  on_hold_shelf: 'On Hold Shelf',
  in_transit: 'In Transit',
};

const FORMAT_LABELS = {
  print: 'Print Book',
  large_print: 'Large Print',
  audiobook: 'Audiobook',
  ebook: 'eBook',
  museum_pass: 'Museum Pass',
  library_of_things: 'Library of Things',
};

function friendlyError(code, msg) {
  const map = {
    ACCOUNT_BLOCKED: 'This library card is blocked because unpaid fines (including disputed fines awaiting review) have reached the $10.00 threshold.',
    DUPLICATE_HOLD: 'This patron card already has an active hold for this title.',
    RENEWAL_BLOCKED_BY_HOLD: 'Renewal is unavailable because another patron is waiting in the hold queue.',
    RENEWAL_LIMIT_REACHED: 'This loan has already used all allowed renewals.',
    SLOT_CONFLICT: 'That time slot overlaps an existing confirmed reservation.',
    QUOTA_EXCEEDED: 'This request exceeds your household daily study-room or hold quota.',
    BRANCH_CLOSED: 'The selected branch is closed during that time window.',
    stale_version: 'Your view was out of date after another change. We refreshed your account—please review and try again.',
  };
  return map[code] || msg || 'The request could not be completed.';
}

async function initSession() {
  const m = (location.hash || '').match(/access=([^&]+)/);
  if (m) {
    const r = await fetch('/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: decodeURIComponent(m[1]) }),
    });
    const out = await r.json();
    if (!r.ok) throw new Error(out.error || 'Could not start library session');
    csrfToken = out.csrf;
    history.replaceState(null, '', location.pathname + location.search);
  } else {
    const r = await fetch('/session');
    const out = await r.json();
    if (!r.ok) throw new Error(out.error || 'Library session unavailable');
    csrfToken = out.csrf;
  }
}

async function apiCall(name, args = {}) {
  const r = await fetch('/api/call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Pale-CSRF': csrfToken },
    body: JSON.stringify({ name, arguments: args }),
  });
  const data = await r.json();
  if (data && data.version) state.version = data.version;
  if (data && data.virtual_now) state.virtualNow = data.virtual_now;
  return data;
}

async function refreshAll(preserveSelection = true) {
  const catArgs = {};
  if (state.query) catArgs.query = state.query;
  if (state.catalogFormat) catArgs.format = state.catalogFormat;
  if (state.catalogBranch) catArgs.branch_id = state.catalogBranch;
  if (state.catalogAvailableOnly) catArgs.available_only = true;

  const roomArgs = {};
  if (state.roomBranch) roomArgs.branch_id = state.roomBranch;
  if (state.roomKind) roomArgs.kind = state.roomKind;
  if (state.roomMinCapacity) roomArgs.min_capacity = Number.parseInt(state.roomMinCapacity, 10);
  if (state.roomAmenity) roomArgs.amenity = state.roomAmenity;
  if (state.roomDate && state.roomStartTime && state.roomEndTime) {
    roomArgs.start_at = `${state.roomDate}T${state.roomStartTime}:00+00:00`;
    roomArgs.end_at = `${state.roomDate}T${state.roomEndTime}:00+00:00`;
  }

  const [cat, cards, holds, loans, fines, rooms, bookings] = await Promise.all([
    apiCall('shelfmark-library.catalog.search', catArgs),
    apiCall('shelfmark-library.card.list', {}),
    apiCall('shelfmark-library.hold.list', {}),
    apiCall('shelfmark-library.loan.list', {}),
    apiCall('shelfmark-library.fine.list', {}),
    apiCall('shelfmark-library.room.search', roomArgs),
    apiCall('shelfmark-library.room.list_bookings', {}),
  ]);

  state.branches = cat.branches || [];
  state.titles = cat.titles || [];
  state.cards = cards.cards || [];
  state.holds = holds.holds || [];
  state.loans = loans.loans || [];
  state.fines = fines.fines || [];
  state.rooms = rooms.rooms || [];
  state.bookings = bookings.bookings || [];
  if (!state.roomDate) state.roomDate = addDaysIsoDate(state.virtualNow, 1);

  if (!preserveSelection) {
    state.selectedId = null;
    state.selectedDetail = null;
  }
  await ensureSelectionDetail();
  render();
}

async function ensureSelectionDetail() {
  if (state.tab === 'catalog') {
    const pick = state.titles.find((t) => t.id === state.selectedId) || state.titles[0] || null;
    state.selectedId = pick ? pick.id : null;
    if (pick) {
      const det = await apiCall('shelfmark-library.catalog.get', { title_id: pick.id });
      state.selectedDetail = det.status === 'ok' ? det : null;
    } else {
      state.selectedDetail = null;
    }
  } else if (state.tab === 'holds') {
    const items = [...state.holds.map((h) => ({ kind: 'hold', id: h.id })), ...state.loans.map((l) => ({ kind: 'loan', id: l.id }))];
    const pick = items.find((x) => x.id === state.selectedId) || items[0] || null;
    state.selectedId = pick ? pick.id : null;
    if (pick && pick.kind === 'hold') {
      const det = await apiCall('shelfmark-library.hold.get', { hold_id: pick.id });
      state.selectedDetail = det.status === 'ok' ? { kind: 'hold', ...det } : null;
    } else if (pick) {
      state.selectedDetail = { kind: 'loan', loan: state.loans.find((l) => l.id === pick.id) };
    } else {
      state.selectedDetail = null;
    }
  } else if (state.tab === 'cards') {
    const items = [...state.cards.map((c) => ({ kind: 'card', id: c.id })), ...state.fines.map((f) => ({ kind: 'fine', id: f.id }))];
    const pick = items.find((x) => x.id === state.selectedId) || items[0] || null;
    state.selectedId = pick ? pick.id : null;
    state.selectedDetail = pick
      ? (pick.kind === 'card'
        ? { kind: 'card', card: state.cards.find((c) => c.id === pick.id) }
        : { kind: 'fine', fine: state.fines.find((f) => f.id === pick.id) })
      : null;
  } else {
    const items = [...state.rooms.map((r) => ({ kind: 'room', id: r.id })), ...state.bookings.map((b) => ({ kind: 'booking', id: b.id }))];
    const pick = items.find((x) => x.id === state.selectedId) || items[0] || null;
    state.selectedId = pick ? pick.id : null;
    state.selectedDetail = pick
      ? (pick.kind === 'room'
        ? { kind: 'room', room: state.rooms.find((r) => r.id === pick.id) }
        : { kind: 'booking', booking: state.bookings.find((b) => b.id === pick.id) })
      : null;
  }
}

// Reuses request_id + expected_version across retries after a dropped network response so the backend
// returns duplicate: true with the original receipt rather than failing with stale_version.
async function performWrite(actionKey, toolName, args, successFormatter) {
  let pending = state.pendingRequests.get(actionKey);
  if (!pending) {
    pending = {
      requestId: `web-${actionKey.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28)}-${Date.now()}`,
      version: state.version,
    };
    state.pendingRequests.set(actionKey, pending);
  }
  try {
    const res = await apiCall(toolName, {
      ...args,
      expected_version: pending.version,
      request_id: pending.requestId,
    });
    if (res.status === 'committed') {
      state.pendingRequests.delete(actionKey);
      const dupNote = res.duplicate ? ' (already recorded from your previous click)' : '';
      state.statusText = `${successFormatter(res)}${dupNote}`;
      state.statusError = false;
      await refreshAll(true);
      return res;
    }
    state.pendingRequests.delete(actionKey);
    const code = res.code || (res.error && res.error.code) || res.status;
    const msg = res.message || (res.error && res.error.message) || '';
    state.statusText = friendlyError(code, msg);
    state.statusError = true;
    if (code === 'stale_version') {
      await refreshAll(true);
    } else {
      render();
    }
    return res;
  } catch (err) {
    // Keep pending request_id + expected_version intact so clicking again recovers the original receipt!
    state.statusText = 'Connection interrupted before confirmation arrived. Click the action again to safely retry without duplicating.';
    state.statusError = true;
    render();
    return null;
  }
}

function openDialog(title, bodyNodes, confirmLabel, onConfirm, isDanger = false) {
  const existing = document.querySelector('dialog#sm-dialog');
  if (existing) existing.remove();
  const errEl = el('p', { role: 'alert', class: 'form-error' }, '');
  const submitBtn = el('button', { type: 'submit', class: 'primary', id: 'dialog-confirm-btn' }, confirmLabel);
  const cancelBtn = el('button', { type: 'button', onclick: () => dlg.close() }, 'Cancel');
  const form = el(
    'form',
    {},
    el('h2', {}, title),
    el('div', { class: 'fields' }, ...bodyNodes),
    errEl,
    el('div', { class: 'form-actions' }, cancelBtn, submitBtn)
  );
  const dlg = el('dialog', { id: 'sm-dialog', 'aria-label': title }, form);
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    submitBtn.disabled = true;
    errEl.textContent = '';
    try {
      const ok = await onConfirm(errEl);
      if (ok) dlg.close();
    } catch (e) {
      errEl.textContent = e.message || 'Action failed.';
    } finally {
      submitBtn.disabled = false;
    }
  });
  document.body.appendChild(dlg);
  dlg.showModal();
}

// --- Modal workflows ---
function openPlaceHoldDialog(title) {
  const cardSel = el('select', { id: 'dlg-hold-card' },
    ...state.cards.map((c) => el('option', { value: c.id }, `${c.holder_name} — ${c.card_status === 'active' ? 'Active' : 'Blocked by Fines'}`))
  );
  const branchSel = el('select', { id: 'dlg-hold-branch' },
    ...state.branches.map((b) => el('option', { value: b.id }, b.name))
  );
  openDialog(
    `Place Hold: ${title.title}`,
    [
      el('label', { class: 'field' }, el('span', {}, 'Library Card'), cardSel),
      el('label', { class: 'field' }, el('span', {}, 'Pickup Branch'), branchSel),
      el('p', { class: 'muted' }, `Current hold queue: ${title.queued_patrons} patron(s) waiting.`),
    ],
    'Confirm Hold',
    async (errEl) => {
      const res = await performWrite(
        `place-${title.id}-${cardSel.value}`,
        'shelfmark-library.hold.place',
        { title_id: title.id, card_id: cardSel.value, pickup_branch_id: branchSel.value },
        (r) => `Hold placed for "${title.title}" at ${branchName(branchSel.value)} (Hold #${r.hold_id}).`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

function openSuspendHoldDialog(hold) {
  const dateInp = el('input', { type: 'date', id: 'dlg-resume-date', value: addDaysIsoDate(state.virtualNow, 7) });
  openDialog(
    `Suspend Hold: ${hold.title_name || titleName(hold.title_id)}`,
    [
      el('p', {}, 'Freezing a hold keeps your place in line until the resume date you choose.'),
      el('label', { class: 'field' }, el('span', {}, 'Resume Hold On (UTC)'), dateInp),
    ],
    'Suspend Hold',
    async (errEl) => {
      const resumeAt = `${dateInp.value}T09:00:00+00:00`;
      const res = await performWrite(
        `suspend-${hold.id}`,
        'shelfmark-library.hold.suspend',
        { hold_id: hold.id, resume_at: resumeAt },
        () => `Hold suspended until ${fmtDate(resumeAt)}. Your queue rank (#${hold.queue_position}) is preserved.`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

function openChangeBranchDialog(hold) {
  const branchSel = el('select', { id: 'dlg-new-branch' },
    ...state.branches.map((b) => {
      const o = el('option', { value: b.id }, b.name);
      if (b.id === hold.pickup_branch_id) o.selected = true;
      return o;
    })
  );
  openDialog(
    `Change Pickup Branch: ${hold.title_name || titleName(hold.title_id)}`,
    [
      el('p', {}, `Current pickup branch: ${branchName(hold.pickup_branch_id)}`),
      el('label', { class: 'field' }, el('span', {}, 'New Pickup Branch'), branchSel),
    ],
    'Update Pickup Branch',
    async (errEl) => {
      const res = await performWrite(
        `redirect-${hold.id}`,
        'shelfmark-library.hold.change_branch',
        { hold_id: hold.id, pickup_branch_id: branchSel.value },
        () => `Pickup branch updated to ${branchName(branchSel.value)}.`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

function openCancelHoldDialog(hold) {
  openDialog(
    `Cancel Hold?`,
    [
      el('p', {}, `Are you sure you want to cancel your hold on "${hold.title_name || titleName(hold.title_id)}" at ${branchName(hold.pickup_branch_id)}?`),
      el('p', { class: 'muted' }, 'Cancelling removes you from the queue. If you are traveling, consider suspending the hold instead.'),
    ],
    'Confirm Cancellation',
    async (errEl) => {
      const res = await performWrite(
        `cancel-hold-${hold.id}`,
        'shelfmark-library.hold.cancel',
        { hold_id: hold.id, reason: 'Cancelled by patron' },
        () => `Hold on "${hold.title_name || titleName(hold.title_id)}" has been cancelled.`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

async function openPayFinePreviewDialog(cardId, fineIds = null) {
  const preview = await apiCall('shelfmark-library.fine.preview_payment', {
    card_id: cardId,
    ...(fineIds ? { fine_ids: fineIds } : {}),
  });
  if (preview.status !== 'ok') {
    state.statusText = friendlyError(preview.code, preview.message);
    state.statusError = true;
    render();
    return;
  }
  const methodSel = el('select', { id: 'dlg-pay-method' },
    el('option', { value: 'card_on_file' }, 'Card on File'),
    el('option', { value: 'debit' }, 'Debit Card'),
    el('option', { value: 'municipal_wallet' }, 'Municipal Wallet')
  );
  const unblockMsg = preview.will_unblock_card
    ? 'Paying this amount will bring the card below the $10.00 block threshold and restore active borrowing.'
    : `Remaining unpaid balance (including any disputed fines awaiting review) will be ${fmtMoney(preview.remaining_unpaid_cents)}, which is still at or above the ${fmtMoney(preview.block_threshold_cents)} block threshold.`;

  openDialog(
    `Payment Preview — ${cardName(cardId)}`,
    [
      el('p', {}, `Fines included: ${(preview.fines_covered || []).map((f) => `${human(f.reason)} (${fmtMoney(f.amount_cents)})`).join(', ') || 'None'}`),
      metadata('Total Due Now', fmtMoney(preview.total_cents)),
      metadata('Remaining Balance After Payment', fmtMoney(preview.remaining_unpaid_cents)),
      el('p', { class: 'muted', id: 'dlg-unblock-impact' }, unblockMsg),
      el('label', { class: 'field' }, el('span', {}, 'Payment Method'), methodSel),
    ],
    `Confirm & Pay ${fmtMoney(preview.total_cents)}`,
    async (errEl) => {
      const res = await performWrite(
        `pay-${cardId}-${(fineIds || ['all']).join('_')}`,
        'shelfmark-library.fine.pay',
        { card_id: cardId, ...(fineIds ? { fine_ids: fineIds } : {}), payment_method: methodSel.value },
        (r) => `Payment of ${fmtMoney(r.total_paid_cents)} confirmed (Receipt ${r.payment_receipt_id}). Card status: ${r.card_status === 'active' ? 'Active' : 'Blocked by Fines'}.`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

function openDisputeFineDialog(fine) {
  const reasonInp = el('input', { type: 'text', id: 'dlg-dispute-reason', value: 'Item returned via Westside exterior drop box' });
  const noteInp = el('textarea', { id: 'dlg-dispute-note', placeholder: 'Optional drop-box date or receipt details...' }, 'Checked in at Westside drop box on Oct 16, 2026');
  openDialog(
    `Dispute Fine (${fmtMoney(fine.amount_cents)})`,
    [
      el('p', {}, `Reason assessed: ${human(fine.reason)}`),
      el('p', { class: 'muted' }, 'Note: Disputed fines remain counted toward the $10.00 block threshold until library staff review and waive them.'),
      el('label', { class: 'field' }, el('span', {}, 'Dispute Reason'), reasonInp),
      el('label', { class: 'field' }, el('span', {}, 'Supporting Details'), noteInp),
    ],
    'Submit Dispute',
    async (errEl) => {
      const res = await performWrite(
        `dispute-${fine.id}`,
        'shelfmark-library.fine.dispute',
        { fine_id: fine.id, reason: reasonInp.value.trim(), evidence_note: noteInp.value.trim() },
        () => `Dispute submitted for ${fmtMoney(fine.amount_cents)} fine. Library staff will review and update your balance.`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

function openBookRoomDialog(room) {
  const defaultDate = state.roomDate || addDaysIsoDate(state.virtualNow, 1);
  const dateInp = el('input', { type: 'date', id: 'dlg-room-date', value: defaultDate });
  const startInp = el('input', { type: 'time', id: 'dlg-room-start', value: room.kind === 'museum_pass' ? '09:00' : (state.roomStartTime || '10:00') });
  const endInp = el('input', { type: 'time', id: 'dlg-room-end', value: room.kind === 'museum_pass' ? '17:00' : (state.roomEndTime || '12:00') });
  const cardSel = el('select', { id: 'dlg-room-card' },
    ...state.cards.map((c) => el('option', { value: c.id }, `${c.holder_name} (${c.card_status === 'active' ? 'Active' : 'Blocked'})`))
  );
  const purposeInp = el('input', { type: 'text', id: 'dlg-room-purpose', value: room.kind === 'museum_pass' ? 'Family museum visit' : 'Group study session' });

  openDialog(
    `Reserve: ${room.name}`,
    [
      el('p', { class: 'muted' }, `${branchName(room.branch_id)} · Up to ${room.capacity} people · Free cancellation up to ${room.free_cancel_hours_before} hours before start.`),
      el('label', { class: 'field' }, el('span', {}, 'Patron Card'), cardSel),
      el('label', { class: 'field' }, el('span', {}, 'Date (UTC)'), dateInp),
      el('label', { class: 'field' }, el('span', {}, 'Start Time (UTC)'), startInp),
      el('label', { class: 'field' }, el('span', {}, 'End Time (UTC)'), endInp),
      el('label', { class: 'field' }, el('span', {}, 'Purpose'), purposeInp),
    ],
    'Confirm Reservation',
    async (errEl) => {
      const startAt = `${dateInp.value}T${startInp.value}:00+00:00`;
      const endAt = `${dateInp.value}T${endInp.value}:00+00:00`;
      const res = await performWrite(
        `book-${room.id}-${startAt}`,
        'shelfmark-library.room.book',
        { room_id: room.id, card_id: cardSel.value, start_at: startAt, end_at: endAt, purpose: purposeInp.value.trim() },
        (r) => `Reserved ${room.name} for ${fmtDateTime(startAt)} (Confirmation ${r.booking_confirmation_code}).`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

function openCancelBookingDialog(booking) {
  const isPastCutoff = Date.parse(state.virtualNow) > Date.parse(booking.free_cancel_cutoff_at);
  openDialog(
    'Cancel Reservation?',
    [
      el('p', {}, `Cancel ${roomName(booking.room_id)} on ${fmtDateTime(booking.start_at)} (Confirmation ${booking.confirmation_code})?`),
      el('p', { class: isPastCutoff ? 'form-error' : 'muted' },
        isPastCutoff
          ? `Warning: The free cancellation deadline (${fmtDateTime(booking.free_cancel_cutoff_at)}) has passed. Cancelling now will record a late-cancellation notice.`
          : `Free cancellation is available until ${fmtDateTime(booking.free_cancel_cutoff_at)}.`
      ),
    ],
    'Confirm Cancellation',
    async (errEl) => {
      const res = await performWrite(
        `cancel-booking-${booking.id}`,
        'shelfmark-library.room.cancel',
        { booking_id: booking.id, reason: 'Cancelled by patron' },
        (r) => `Reservation ${booking.confirmation_code} cancelled${r.late_cancellation ? ' (late-cancellation notice recorded)' : ' with no penalty'}.`
      );
      if (!res || res.status !== 'committed') {
        errEl.textContent = state.statusText;
        return false;
      }
      return true;
    }
  );
}

// --- List & Detail Renderers ---
function renderListAndDetail() {
  clearBlobs();
  const listEl = el('div', { id: 'records', class: 'records' });
  const detailEl = el('section', { class: 'detail', 'aria-label': 'Selected item details' });
  const filtersEl = el('div', { class: 'detail-actions' });
  let countText = '';
  let sectionTitle = '';

  if (state.tab === 'catalog') {
    sectionTitle = 'Library Catalog';
    countText = `${state.titles.length} titles`;
    const fmtSel = el('select', { 'aria-label': 'Filter by format', id: 'filter-format' },
      el('option', { value: '' }, 'All Formats'),
      ...Object.entries(FORMAT_LABELS).map(([k, v]) => {
        const o = el('option', { value: k }, v);
        if (state.catalogFormat === k) o.selected = true;
        return o;
      })
    );
    fmtSel.addEventListener('change', () => { state.catalogFormat = fmtSel.value; refreshAll(false); });
    const brSel = el('select', { 'aria-label': 'Filter by branch', id: 'filter-branch' },
      el('option', { value: '' }, 'All Branches'),
      ...state.branches.map((b) => {
        const o = el('option', { value: b.id }, b.name);
        if (state.catalogBranch === b.id) o.selected = true;
        return o;
      })
    );
    brSel.addEventListener('change', () => { state.catalogBranch = brSel.value; refreshAll(false); });
    const availBtn = el('button', { type: 'button', id: 'filter-avail-btn', 'aria-pressed': String(state.catalogAvailableOnly) },
      state.catalogAvailableOnly ? 'Available Now: On' : 'Available Now'
    );
    availBtn.addEventListener('click', () => { state.catalogAvailableOnly = !state.catalogAvailableOnly; refreshAll(false); });
    filtersEl.appendChild(el('div', { class: 'actions' }, fmtSel, brSel, availBtn));

    for (const t of state.titles) {
      const availCount = (t.copies || []).filter((c) => c.status === 'available').length;
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': t.id, 'aria-pressed': String(state.selectedId === t.id) },
        el('span', { class: 'record-title' }, t.title),
        el('span', { class: 'record-subtitle' }, `${t.author} · ${availCount > 0 ? `${availCount} available` : 'All copies in use'} · ${t.queued_patrons} waiting`),
        el('div', { class: 'row-bottom' }, tag(FORMAT_LABELS[t.format] || human(t.format)))
      );
      btn.addEventListener('click', async () => {
        state.selectedId = t.id;
        await ensureSelectionDetail();
        render();
      });
      listEl.appendChild(btn);
    }

    if (state.selectedDetail && state.selectedDetail.title) {
      const d = state.selectedDetail;
      const t = d.title;
      const actions = el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', { type: 'button', class: 'primary', id: 'btn-place-hold', onclick: () => openPlaceHoldDialog(t) }, 'Place Hold')
        )
      );
      const mediaCards = [];
      if (d.cover_image_base64) {
        const coverUrl = base64ToBlobUrl(d.cover_image_base64);
        mediaCards.push(el('div', { class: 'attachment-card' },
          el('img', { src: coverUrl, alt: `Cover for ${t.title}`, width: '160', height: '90' }),
          el('strong', {}, 'Edition Cover')
        ));
      }
      for (const b of d.branches || []) {
        if (b.map_image_base64) {
          const mapUrl = base64ToBlobUrl(b.map_image_base64);
          mediaCards.push(el('div', { class: 'attachment-card' },
            el('img', { src: mapUrl, alt: `Floorplan for ${b.branch_name}`, width: '160', height: '90' }),
            el('strong', {}, b.branch_name)
          ));
        } else if (b.asset_missing) {
          mediaCards.push(el('div', { class: 'attachment-card unavailable' },
            el('strong', {}, `${b.branch_name} Floorplan`),
            el('small', {}, 'Branch floorplan image unavailable')
          ));
        }
      }
      const copyRows = (d.branches || []).map((b) =>
        metadata(
          b.branch_name,
          (b.copies || []).map((c) => COPY_STATUS_LABELS[c.status] || human(c.status)).join(', ') + (b.closed_now ? ` (Closed until ${fmtDate(b.closed_until)})` : '')
        )
      );
      detailEl.append(
        actions,
        el('article', {},
          el('span', { class: 'kicker' }, `${FORMAT_LABELS[t.format] || human(t.format)} · ISBN ${t.isbn}`),
          el('h2', {}, t.title),
          el('p', { class: 'muted' }, `by ${t.author}`),
          el('div', { class: 'tags' }, ...(t.subjects || []).map((s) => tag(human(s)))),
          el('p', { class: 'body-text' }, t.description || ''),
          metadata('Hold Queue', `${t.queued_patrons} patron(s) waiting`),
          metadata('Loan Period', `${t.loan_days} days · Up to ${t.max_renewals} renewal(s)`),
          el('h3', {}, 'Availability by Branch'),
          ...copyRows,
          mediaCards.length ? el('section', { class: 'attachments' }, el('h3', {}, 'Cover & Branch Floorplans'), el('div', { class: 'attachment-grid' }, ...mediaCards)) : null
        )
      );
    }
  } else if (state.tab === 'holds') {
    sectionTitle = 'Holds & Loans';
    countText = `${state.holds.length} holds · ${state.loans.length} loans`;
    for (const h of state.holds) {
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': h.id, 'aria-pressed': String(state.selectedId === h.id) },
        el('span', { class: 'record-title' }, h.title_name || titleName(h.title_id)),
        el('span', { class: 'record-subtitle' }, `Hold · ${cardName(h.card_id)} · ${branchName(h.pickup_branch_id)}`),
        el('div', { class: 'row-bottom' }, tag(human(h.effective_status)))
      );
      btn.addEventListener('click', async () => { state.selectedId = h.id; await ensureSelectionDetail(); render(); });
      listEl.appendChild(btn);
    }
    for (const l of state.loans) {
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': l.id, 'aria-pressed': String(state.selectedId === l.id) },
        el('span', { class: 'record-title' }, l.title_name || titleName(l.title_id)),
        el('span', { class: 'record-subtitle' }, `Loan · ${cardName(l.card_id)} · Due ${fmtDate(l.due_at)}`),
        el('div', { class: 'row-bottom' }, tag(human(l.effective_status)))
      );
      btn.addEventListener('click', async () => { state.selectedId = l.id; await ensureSelectionDetail(); render(); });
      listEl.appendChild(btn);
    }

    if (state.selectedDetail && state.selectedDetail.kind === 'hold') {
      const h = state.selectedDetail.hold;
      const btns = [];
      if (h.effective_status === 'queued') {
        btns.push(el('button', { type: 'button', id: 'btn-suspend-hold', onclick: () => openSuspendHoldDialog(h) }, 'Suspend Hold'));
      }
      if (h.effective_status === 'suspended') {
        btns.push(el('button', {
          type: 'button', id: 'btn-resume-hold',
          onclick: () => performWrite(`resume-${h.id}`, 'shelfmark-library.hold.resume', { hold_id: h.id }, () => `Hold on "${h.title_name}" resumed in queue.`),
        }, 'Resume Hold'));
      }
      if (['queued', 'suspended'].includes(h.effective_status)) {
        btns.push(el('button', { type: 'button', id: 'btn-change-branch', onclick: () => openChangeBranchDialog(h) }, 'Change Pickup Branch'));
      }
      if (['queued', 'suspended', 'ready_for_pickup'].includes(h.effective_status)) {
        btns.push(el('button', { type: 'button', id: 'btn-cancel-hold', onclick: () => openCancelHoldDialog(h) }, 'Cancel Hold'));
      }
      detailEl.append(
        el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...btns)),
        el('article', {},
          el('span', { class: 'kicker' }, 'Hold Request'),
          el('h2', {}, h.title_name || titleName(h.title_id)),
          el('div', { class: 'tags' }, tag(human(h.effective_status))),
          metadata('Patron Card', cardName(h.card_id)),
          metadata('Pickup Branch', branchName(h.pickup_branch_id)),
          metadata('Queue Position', `#${h.queue_position}`),
          metadata('Placed On', fmtDateTime(h.placed_at)),
          h.resume_at ? metadata('Scheduled Resume', fmtDateTime(h.resume_at)) : null,
          h.pickup_expires_at ? metadata('Pickup Deadline', fmtDateTime(h.pickup_expires_at)) : null,
          state.selectedDetail.branch_asset_warning ? el('p', { class: 'muted' }, 'Note: Floorplan image for this pickup branch is currently unavailable.') : null
        )
      );
    } else if (state.selectedDetail && state.selectedDetail.kind === 'loan') {
      const l = state.selectedDetail.loan;
      const exhausted = l.renewals_used >= l.max_renewals;
      const renewBtn = el('button', {
        type: 'button',
        id: 'btn-renew-loan',
        disabled: l.status === 'returned' || exhausted,
        onclick: () => performWrite(
          `renew-${l.id}`,
          'shelfmark-library.loan.renew',
          { loan_id: l.id },
          (r) => `Renewed "${l.title_name}" — new due date is ${fmtDate(r.loan.due_at)}.`
        ),
      }, exhausted ? 'Renewal Limit Reached' : 'Renew Loan');
      detailEl.append(
        el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, renewBtn)),
        el('article', {},
          el('span', { class: 'kicker' }, 'Library Loan'),
          el('h2', {}, l.title_name || titleName(l.title_id)),
          el('div', { class: 'tags' }, tag(human(l.effective_status))),
          metadata('Patron Card', cardName(l.card_id)),
          metadata('Checked Out', fmtDate(l.checked_out_at)),
          metadata('Due Date', fmtDateTime(l.due_at)),
          metadata('Renewals', `${l.renewals_used} of ${l.max_renewals} used`),
          metadata('Waiting Holds', l.queued_patrons > 0 ? `${l.queued_patrons} patron(s) waiting (blocks renewal)` : 'None'),
          l.returned_at ? metadata('Returned On', fmtDateTime(l.returned_at)) : null
        )
      );
    }
  } else if (state.tab === 'cards') {
    sectionTitle = 'Household Cards & Fines';
    countText = `${state.cards.length} cards · ${state.fines.length} fines`;
    for (const c of state.cards) {
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': c.id, 'aria-pressed': String(state.selectedId === c.id) },
        el('div', { class: 'row-top' }, el('span', { class: 'record-title' }, c.holder_name), tag(c.card_status === 'active' ? 'Active' : 'Blocked — Fines')),
        el('span', { class: 'record-subtitle' }, `Open: ${fmtMoney(c.open_fines_cents)} · Disputed: ${fmtMoney(c.disputed_fines_cents)} · Threshold: ${fmtMoney(c.block_threshold_cents)}`)
      );
      btn.addEventListener('click', async () => { state.selectedId = c.id; await ensureSelectionDetail(); render(); });
      listEl.appendChild(btn);
    }
    for (const f of state.fines) {
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': f.id, 'aria-pressed': String(state.selectedId === f.id) },
        el('div', { class: 'row-top' }, el('span', { class: 'record-title' }, `${human(f.reason)} — ${fmtMoney(f.amount_cents)}`), tag(human(f.status))),
        el('span', { class: 'record-subtitle' }, `${cardName(f.card_id)} · Assessed ${fmtDate(f.assessed_at)}`)
      );
      btn.addEventListener('click', async () => { state.selectedId = f.id; await ensureSelectionDetail(); render(); });
      listEl.appendChild(btn);
    }

    if (state.selectedDetail && state.selectedDetail.kind === 'card') {
      const c = state.selectedDetail.card;
      const previewBtn = el('button', {
        type: 'button', class: 'primary', id: 'btn-preview-pay-card',
        disabled: c.open_fines_cents <= 0,
        onclick: () => openPayFinePreviewDialog(c.id),
      }, c.open_fines_cents > 0 ? `Preview Payment (${fmtMoney(c.open_fines_cents)})` : 'No Open Fines');
      detailEl.append(
        el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, previewBtn)),
        el('article', {},
          el('span', { class: 'kicker' }, c.role === 'parent' ? 'Parent Library Card' : 'Managed Child Library Card'),
          el('h2', {}, c.holder_name),
          el('div', { class: 'tags' }, tag(c.card_status === 'active' ? 'Active' : 'Blocked — Fines')),
          metadata('Home Branch', branchName(c.home_branch_id)),
          metadata('Open Fines', fmtMoney(c.open_fines_cents)),
          metadata('Disputed Fines (Under Review)', fmtMoney(c.disputed_fines_cents)),
          metadata('Total Counted Toward Block', `${fmtMoney(c.unpaid_fines_cents)} of ${fmtMoney(c.block_threshold_cents)} threshold`),
          metadata('Active Borrowing', `${c.active_loans_count} loans · ${c.active_holds_count} of ${c.max_holds} holds`),
          c.card_status === 'blocked_fines'
            ? el('p', { class: 'body-text' }, 'Borrowing and new holds are paused while unpaid fines (both open and disputed fines awaiting staff review) are at or above the $10.00 threshold.')
            : null
        )
      );
    } else if (state.selectedDetail && state.selectedDetail.kind === 'fine') {
      const f = state.selectedDetail.fine;
      const btns = [];
      if (f.status === 'open') {
        btns.push(el('button', { type: 'button', class: 'primary', id: 'btn-preview-pay-fine', onclick: () => openPayFinePreviewDialog(f.card_id, [f.id]) }, `Preview & Pay ${fmtMoney(f.amount_cents)}`));
        btns.push(el('button', { type: 'button', id: 'btn-dispute-fine', onclick: () => openDisputeFineDialog(f) }, 'Dispute Fine'));
      }
      detailEl.append(
        el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, ...btns)),
        el('article', {},
          el('span', { class: 'kicker' }, 'Fine Ledger Entry'),
          el('h2', {}, `${human(f.reason)} — ${fmtMoney(f.amount_cents)}`),
          el('div', { class: 'tags' }, tag(human(f.status))),
          metadata('Patron Card', cardName(f.card_id)),
          metadata('Assessed On', fmtDate(f.assessed_at)),
          f.paid_at ? metadata('Paid On', `${fmtDateTime(f.paid_at)} (Receipt ${f.payment_receipt_id})`) : null,
          f.dispute_reason ? metadata('Dispute Reason', f.dispute_reason) : null,
          f.decision_note ? metadata('Library Decision', f.decision_note) : null
        )
      );
    }
  } else {
    sectionTitle = 'Study Rooms & Passes';
    countText = `${state.rooms.length} spaces · ${state.bookings.length} reservations`;
    const brSel = el('select', { 'aria-label': 'Room branch', id: 'room-filter-branch' },
      el('option', { value: '' }, 'All Branches'),
      ...state.branches.map((b) => {
        const o = el('option', { value: b.id }, b.name);
        if (state.roomBranch === b.id) o.selected = true;
        return o;
      })
    );
    brSel.addEventListener('change', () => { state.roomBranch = brSel.value; refreshAll(false); });
    const kindSel = el('select', { 'aria-label': 'Space type', id: 'room-filter-kind' },
      el('option', { value: '' }, 'Rooms & Passes'),
      el('option', { value: 'study_room' }, 'Study Rooms'),
      el('option', { value: 'museum_pass' }, 'Museum Passes')
    );
    kindSel.value = state.roomKind;
    kindSel.addEventListener('change', () => { state.roomKind = kindSel.value; refreshAll(false); });
    const capSel = el('select', { 'aria-label': 'Minimum capacity', id: 'room-filter-cap' },
      el('option', { value: '' }, 'Any Size'),
      el('option', { value: '4' }, '4+ People'),
      el('option', { value: '6' }, '6+ People')
    );
    capSel.value = state.roomMinCapacity;
    capSel.addEventListener('change', () => { state.roomMinCapacity = capSel.value; refreshAll(false); });
    const amenSel = el('select', { 'aria-label': 'Amenity', id: 'room-filter-amenity' },
      el('option', { value: '' }, 'Any Amenity'),
      el('option', { value: 'whiteboard' }, 'Whiteboard'),
      el('option', { value: 'monitor' }, 'Monitor / Display'),
      el('option', { value: 'hdmi' }, 'HDMI'),
      el('option', { value: 'family_admission_4' }, 'Family Admission (4)')
    );
    amenSel.value = state.roomAmenity;
    amenSel.addEventListener('change', () => { state.roomAmenity = amenSel.value; refreshAll(false); });
    filtersEl.appendChild(el('div', { class: 'actions' }, brSel, kindSel, capSel, amenSel));

    for (const r of state.rooms) {
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': r.id, 'aria-pressed': String(state.selectedId === r.id) },
        el('span', { class: 'record-title' }, r.name),
        el('span', { class: 'record-subtitle' }, `${branchName(r.branch_id)} · Up to ${r.capacity} people · ${(r.amenities || []).map(human).join(', ')}`),
        el('div', { class: 'row-bottom' }, tag(r.available_for_window ? 'Available' : 'Unavailable'))
      );
      btn.addEventListener('click', async () => { state.selectedId = r.id; await ensureSelectionDetail(); render(); });
      listEl.appendChild(btn);
    }
    for (const b of state.bookings) {
      const btn = el(
        'button',
        { type: 'button', class: 'record', 'data-record-id': b.id, 'aria-pressed': String(state.selectedId === b.id) },
        el('span', { class: 'record-title' }, `${roomName(b.room_id)} (${b.confirmation_code})`),
        el('span', { class: 'record-subtitle' }, `${cardName(b.card_id)} · ${fmtDateTime(b.start_at)}`),
        el('div', { class: 'row-bottom' }, tag(human(b.status)))
      );
      btn.addEventListener('click', async () => { state.selectedId = b.id; await ensureSelectionDetail(); render(); });
      listEl.appendChild(btn);
    }

    if (state.selectedDetail && state.selectedDetail.kind === 'room') {
      const r = state.selectedDetail.room;
      detailEl.append(
        el('div', { class: 'detail-actions' }, el('div', { class: 'actions' },
          el('button', { type: 'button', class: 'primary', id: 'btn-book-room', onclick: () => openBookRoomDialog(r) }, r.kind === 'museum_pass' ? 'Reserve Museum Pass' : 'Book Study Room')
        )),
        el('article', {},
          el('span', { class: 'kicker' }, r.kind === 'museum_pass' ? 'Museum Pass Pool' : 'Study Room'),
          el('h2', {}, r.name),
          el('div', { class: 'tags' }, ...(r.amenities || []).map((a) => tag(human(a)))),
          metadata('Branch', branchName(r.branch_id)),
          metadata('Capacity', `Up to ${r.capacity} people`),
          metadata('Max Duration', `${Math.round(r.max_duration_minutes / 60)} hours`),
          metadata('Free Cancellation', `Up to ${r.free_cancel_hours_before} hours before start`)
        )
      );
    } else if (state.selectedDetail && state.selectedDetail.kind === 'booking') {
      const b = state.selectedDetail.booking;
      const cancelBtn = b.status === 'confirmed'
        ? el('button', { type: 'button', id: 'btn-cancel-booking', onclick: () => openCancelBookingDialog(b) }, 'Cancel Reservation')
        : null;
      detailEl.append(
        el('div', { class: 'detail-actions' }, el('div', { class: 'actions' }, cancelBtn)),
        el('article', {},
          el('span', { class: 'kicker' }, `Confirmation ${b.confirmation_code}`),
          el('h2', {}, roomName(b.room_id)),
          el('div', { class: 'tags' }, tag(human(b.status))),
          metadata('Patron Card', cardName(b.card_id)),
          metadata('Branch', branchName(b.branch_id)),
          metadata('Time', `${fmtDateTime(b.start_at)} – ${fmtDateTime(b.end_at)}`),
          metadata('Free Cancel Until', fmtDateTime(b.free_cancel_cutoff_at)),
          b.purpose ? metadata('Purpose', b.purpose) : null,
          b.waived_by_closure ? metadata('Closure Waiver', 'Cancelled due to branch closure (no penalty)') : null,
          b.note ? metadata('Note', b.note) : null
        )
      );
    }
  }

  return { sectionTitle, countText, filtersEl, listEl, detailEl };
}

function render() {
  const { sectionTitle, countText, filtersEl, listEl, detailEl } = renderListAndDetail();
  const navItems = [
    ['catalog', 'Catalog', state.titles.length],
    ['holds', 'Holds & Loans', state.holds.length + state.loans.length],
    ['cards', 'Cards & Fines', state.fines.filter((f) => f.status === 'open').length],
    ['rooms', 'Rooms & Passes', state.bookings.filter((b) => b.status === 'confirmed').length],
  ];
  const nav = el('nav', { 'aria-label': 'Library sections' },
    ...navItems.map(([id, label, count]) =>
      el('button', {
        type: 'button',
        'data-tab': id,
        'aria-current': state.tab === id ? 'page' : null,
        onclick: async () => {
          state.tab = id;
          await refreshAll(false);
        },
      }, el('span', {}, label), el('small', {}, String(count)))
    )
  );

  const searchInput = el('input', {
    type: 'search',
    id: 'catalog-search',
    'aria-label': 'Search library catalog by title, author, or subject',
    placeholder: 'Search library catalog by title, author, or subject…',
    value: state.query,
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      state.query = searchInput.value.trim();
      state.tab = 'catalog';
      refreshAll(false);
    }
  });
  const searchBtn = el('button', {
    type: 'button',
    id: 'catalog-search-btn',
    onclick: () => {
      state.query = searchInput.value.trim();
      state.tab = 'catalog';
      refreshAll(false);
    },
  }, 'Search');
  const refreshBtn = el('button', { type: 'button', id: 'refresh-btn', onclick: () => refreshAll(true) }, 'Refresh');

  const statusBar = el('p', {
    id: 'status',
    role: state.statusError ? 'alert' : 'status',
    'data-error': state.statusError ? 'true' : null,
  }, state.statusText);

  const shell = el(
    'div',
    { class: 'app-shell' },
    el('aside', { class: 'sidebar' },
      el('div', { class: 'brand' }, el('h1', {}, 'ShelfMark')),
      nav,
      el('div', { class: 'sidebar-foot' },
        el('span', { class: 'avatar small', 'aria-hidden': 'true' }, 'ML'),
        el('div', {}, el('strong', {}, 'Maya Lin'), el('small', {}, `Library Date: ${fmtDate(state.virtualNow)}`))
      )
    ),
    el('main', { class: 'app-main' },
      el('header', { class: 'toolbar' }, searchInput, searchBtn, refreshBtn),
      statusBar,
      el('div', { class: 'workspace' },
        el('section', { class: 'collection', 'aria-label': sectionTitle },
          el('div', { class: 'collection-head' }, el('h2', { class: 'section-title' }, sectionTitle), el('span', { class: 'collection-count' }, countText)),
          filtersEl.childNodes.length ? filtersEl : null,
          listEl
        ),
        detailEl
      )
    )
  );
  root.replaceChildren(shell);
}

initSession()
  .then(() => refreshAll(false))
  .catch((err) => {
    state.statusText = `Unable to connect: ${err.message}`;
    state.statusError = true;
    render();
  });
