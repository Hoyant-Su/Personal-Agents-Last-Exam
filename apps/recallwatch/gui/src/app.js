import { el } from '/shared/client.js';

// RecallWatch 4-view interactive Web GUI backed exclusively by Agent MCP tools via /api/call.
// Built on PALE's shared Host stylesheet classes (.app-shell, .sidebar, .toolbar, .workspace, .collection,
// .record, .detail, .tag, .metadata-line, .fields) with zero inline styles/scripts and zero Infra controls.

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

function renderRecallsView() {
  const items = state.recalls;
  const selected = items.find((r) => r.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'data-view': 'recalls', 'aria-label': 'Product safety recalls' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Safety Recalls'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.length
        ? items.map((r) => {
            const active = selected && selected.id === r.id;
            const btn = el('button', {
              class: 'record',
              type: 'button',
              'data-record-id': r.id,
              'aria-pressed': active ? 'true' : 'false',
            },
              el('div', { class: 'row-top' },
                el('strong', {}, r.brand),
                el('time', {}, `Deadline ${formatDate(r.remedy_deadline_at)}`)
              ),
              el('span', { class: 'record-title' }, r.product_name),
              el('span', { class: 'record-subtitle' }, `Hazard: ${labelOf(r.hazard)}`),
              el('div', { class: 'row-bottom' },
                el('span', { class: 'tag' }, labelOf(r.severity)),
                el('span', { class: 'tag' }, labelOf(r.status)),
                r.proof_required ? el('span', { class: 'tag' }, 'Proof Required') : null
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
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(selected.severity)),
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
  return el('div', { class: 'workspace' }, listPane, detailPane);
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

  let workspace;
  if (state.tab === 'recalls') workspace = renderRecallsView();
  else if (state.tab === 'inventory') workspace = renderInventoryView();
  else if (state.tab === 'watchlists') workspace = renderWatchlistsView();
  else workspace = renderClaimsView();

  root.appendChild(
    el('div', { class: 'app-shell' },
      el('aside', { class: 'sidebar' },
        el('div', { class: 'brand' },
          el('span', { class: 'brand-mark', 'aria-hidden': 'true' }, 'R'),
          el('h1', {}, 'RecallWatch')
        ),
        el('div', { class: 'actions' }, startClaimQuickBtn),
        el('nav', { 'aria-label': 'RecallWatch views' },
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
        ),
        el('div', { class: 'sidebar-foot' },
          el('div', {},
            el('strong', {}, 'Priya Nair'),
            el('small', {}, 'Nair Household')
          )
        )
      ),
      el('div', { class: 'app-main' },
        el('div', { class: 'toolbar' }, searchInput, searchBtn, refreshBtn),
        statusNode,
        workspace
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
