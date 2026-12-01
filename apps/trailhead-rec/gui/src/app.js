// Trailhead Parks & Rec 4-view interactive Web GUI backed exclusively by Agent MCP tools via /api/call.
// Uses adoptedStyleSheets (CSP style-src 'self' compliant, zero inline styles) to style a municipal parks &
// recreation portal over PALE's Web Host with zero Infra controls.

const TRAILHEAD_CSS = `
:root {
  --th-forest: #1b4d3e;
  --th-forest-dark: #13382d;
  --th-pine: #2a6f56;
  --th-mint: #e8f3ee;
  --th-sand: #f7f6f2;
  --th-card: #ffffff;
  --th-border: #d9e2dc;
  --th-ink: #1a2421;
  --th-muted: #52635c;
  --th-warn-bg: #fff4e5;
  --th-warn-ink: #8a4b08;
  --th-err-bg: #fdeceb;
  --th-err-ink: #8f1d1d;
  --th-ok-bg: #e7f6ec;
  --th-ok-ink: #165b33;
}
body {
  background: var(--th-sand);
  color: var(--th-ink);
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.app-shell {
  background: var(--th-sand);
  min-height: 100vh;
}
.sidebar {
  background: linear-gradient(180deg, var(--th-forest) 0%, var(--th-forest-dark) 100%);
  color: #f4faf7;
  border-right: 1px solid #102e25;
}
.sidebar .brand {
  border-bottom: 1px solid rgba(255,255,255,0.14);
  padding-bottom: 12px;
}
.sidebar .brand-mark {
  background: #f3c969;
  color: var(--th-forest-dark);
  font-weight: 800;
  border-radius: 8px;
}
.sidebar .brand h1 {
  color: #ffffff;
  letter-spacing: -0.02em;
}
.sidebar nav button {
  color: #dcebe4;
  border-radius: 8px;
  transition: background 120ms ease;
}
.sidebar nav button:hover {
  background: rgba(255,255,255,0.1);
}
.sidebar nav button[aria-current="page"] {
  background: rgba(243,201,105,0.2);
  color: #ffffff;
  font-weight: 600;
  box-shadow: inset 3px 0 0 #f3c969;
}
.sidebar nav button small {
  background: rgba(255,255,255,0.15);
  color: #ffffff;
  padding: 2px 7px;
  border-radius: 999px;
}
.sidebar .field span {
  color: #cfe3da;
  font-size: 12px;
}
.sidebar .field select {
  background: rgba(255,255,255,0.12);
  color: #ffffff;
  border: 1px solid rgba(255,255,255,0.24);
  border-radius: 8px;
}
.sidebar .field select option {
  color: var(--th-ink);
  background: #ffffff;
}
.sidebar-foot {
  border-top: 1px solid rgba(255,255,255,0.14);
  color: #e6f2ec;
}
.toolbar {
  background: var(--th-card);
  border-bottom: 1px solid var(--th-border);
  padding: 12px 18px;
}
.toolbar input[type="search"] {
  border: 1px solid var(--th-border);
  border-radius: 8px;
  background: #fafcfb;
}
.toolbar button {
  border-radius: 8px;
  border: 1px solid var(--th-border);
  background: #ffffff;
  color: var(--th-forest);
  font-weight: 600;
}
#status {
  margin: 12px 18px 0;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--th-ok-bg);
  color: var(--th-ok-ink);
  border: 1px solid #bfe3cb;
  font-size: 13px;
  font-weight: 500;
}
#status[data-error="true"] {
  background: var(--th-err-bg);
  color: var(--th-err-ink);
  border-color: #f3c0bd;
}
.workspace {
  padding: 14px 18px 24px;
  gap: 16px;
}
.collection, .detail {
  background: var(--th-card);
  border: 1px solid var(--th-border);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(20, 44, 34, 0.05);
}
.collection-head {
  border-bottom: 1px solid var(--th-border);
  background: #fafcfb;
  border-radius: 12px 12px 0 0;
}
.collection-count {
  background: var(--th-mint);
  color: var(--th-forest);
  font-weight: 700;
  border-radius: 999px;
  padding: 2px 9px;
}
.record {
  border-bottom: 1px solid #edf2ef;
  transition: background 100ms ease;
}
.record:hover {
  background: #f5faf7;
}
.record[aria-pressed="true"] {
  background: var(--th-mint);
  box-shadow: inset 3px 0 0 var(--th-forest);
}
.record .record-title {
  color: var(--th-ink);
  font-weight: 600;
}
.record .record-subtitle {
  color: var(--th-muted);
}
.tag {
  background: #edf4f0;
  color: var(--th-forest);
  border: 1px solid #d2e4da;
  border-radius: 999px;
  font-weight: 500;
}
.detail-actions {
  border-bottom: 1px solid var(--th-border);
  background: #fafcfb;
  border-radius: 12px 12px 0 0;
}
button.primary {
  background: var(--th-forest);
  color: #ffffff;
  border: 1px solid var(--th-forest-dark);
  border-radius: 8px;
  font-weight: 600;
}
button.primary:hover {
  background: var(--th-pine);
}
.detail article h2 {
  color: var(--th-forest-dark);
}
.kicker {
  color: var(--th-pine);
  font-weight: 600;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.06em;
}
.metadata-line {
  border-bottom: 1px dashed #e6ede9;
  padding: 8px 0;
}
.reader-footer, .detail .fields {
  margin-top: 14px;
  padding: 12px;
  background: #f7faf8;
  border: 1px solid var(--th-border);
  border-radius: 10px;
}
@media (max-width: 720px) {
  .workspace { padding: 10px; gap: 12px; }
  #status { margin: 8px 10px 0; }
}
`;

if (typeof CSSStyleSheet !== 'undefined' && 'adoptedStyleSheets' in document) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(TRAILHEAD_CSS);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
}

const VIRTUAL_NOW_MS = Date.parse('2026-11-18T12:00:00+00:00');
const LOCAL_TZ = 'America/Los_Angeles';

let csrfToken = '';
let state = {
  tab: 'programs',
  version: null,
  query: '',
  selectedMember: '',
  selectedId: null,
  transferTarget: '',
  rescheduleSlot: '',
  selectedPass: '',
  editMemberRef: null,
  editEmergencyContact: '',
  editPreferredFacility: '',
  programs: [],
  facilities: [],
  credit: 0,
  members: [],
  passes: [],
  passEff: {},
  enrollments: [],
  enrEff: {},
  slots: [],
  bookings: [],
  notice: '',
  noticeError: false,
};

const TOKEN_LABELS = {
  aquatics: 'Aquatics',
  youth_sports: 'Youth Sports',
  racquet_sports: 'Racquet Sports',
  fitness: 'Fitness & Wellness',
  outdoor: 'Outdoor & Trails',
  pickleball: 'Pickleball',
  tennis: 'Tennis',
  basketball: 'Basketball',
  pickleball_intro: 'Pickleball Intro',
  swim_level_2: 'Swim Level 2',
  swim_level_3: 'Swim Level 3',
  general_liability: 'General Liability',
  aquatics_general: 'Aquatics General',
  aquatics_allergy: 'Aquatics Allergy & Safety',
  youth_sports_concussion: 'Youth Sports Concussion',
  '10_visit_lap_swim': '10-Visit Lap Swim Pass',
  monthly_gym_pass: 'Monthly Gym Pass',
  court_single_visit: 'Single-Visit Court Pass',
  offer_pending: 'Waitlist Offer Pending',
  offer_expired: 'Offer Expired',
  enrolled: 'Enrolled',
  waitlisted: 'Waitlisted',
  withdrawn: 'Withdrawn',
  transferred: 'Transferred',
  declined: 'Declined',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  credited_closure: 'Credited Closure',
  active: 'Active',
  expired: 'Expired',
  depleted: 'Depleted',
  signed: 'Signed',
  missing: 'Not Signed',
};

function labelOf(token) {
  if (!token) return 'None';
  if (TOKEN_LABELS[token]) return TOKEN_LABELS[token];
  return String(token)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function money(cents) {
  return `$${(Number(cents || 0) / 100).toFixed(2)}`;
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: LOCAL_TZ });
}

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const datePart = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: LOCAL_TZ });
  const timePart = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: LOCAL_TZ });
  return `${datePart} · ${timePart}`;
}

function formatTimeRange(startIso, endIso) {
  if (!startIso) return '—';
  const s = new Date(startIso);
  const e = endIso ? new Date(endIso) : null;
  if (Number.isNaN(s.getTime())) return String(startIso);
  const day = s.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: LOCAL_TZ });
  const t1 = s.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: LOCAL_TZ });
  if (!e || Number.isNaN(e.getTime())) return `${day} · ${t1}`;
  const t2 = e.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: LOCAL_TZ });
  return `${day} · ${t1}–${t2}`;
}

function memberName(ref) {
  const m = state.members.find((x) => x.person_ref === ref);
  return m ? m.name : 'Household Member';
}

function facilityName(id, fallbackName = '') {
  if (fallbackName) return fallbackName;
  const f = state.facilities.find((x) => x.id === id);
  return f ? f.name : labelOf(id);
}

function formatErrorNotice(label, res) {
  const code = String((res && (res.code || res.status)) || '').toLowerCase();
  if (code === 'duplicate_enrollment') {
    return `${label} could not be completed: this household member is already registered for that program.`;
  }
  if (code === 'age_ineligible') {
    return `${label} could not be completed: participant age is outside the eligible range for this program.`;
  }
  if (code === 'prerequisite_missing') {
    return `${label} could not be completed: a required prerequisite skill is not yet on file for this participant.`;
  }
  if (code === 'waiver_consent_required') {
    return `${label} could not be completed: a signed waiver is required on file before registering.`;
  }
  if (code === 'insufficient_credit') {
    return `${label} could not be completed: household credit balance is insufficient for this fee.`;
  }
  if (code === 'program_full') {
    return `${label} could not be completed: the target program currently has no open seats.`;
  }
  if (code === 'offer_expired') {
    return `${label} could not be completed: this 24-hour waitlist offer has expired.`;
  }
  if (code === 'cancellation_window_closed') {
    return `${label} could not be completed: the free modification and cancellation window for this reservation has closed.`;
  }
  if (code === 'facility_closed') {
    return `${label} could not be completed: this facility is currently closed for weather.`;
  }
  if (code === 'slot_conflict' || code === 'slot_in_past') {
    return `${label} could not be completed: this court slot is no longer available.`;
  }
  if (code === 'pass_unavailable') {
    return `${label} could not be completed: the selected facility pass is expired or has no remaining visits.`;
  }
  if (code === 'stale_version' || code === 'version_conflict') {
    return 'Records were updated in another session. The portal has been refreshed—please review and try again.';
  }
  return `${label} could not be completed. Please review eligibility and try again.`;
}

function programTitle(id) {
  const p = state.programs.find((x) => x.id === id);
  return p ? p.title : labelOf(id);
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'value') node.value = v;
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

async function callTool(name, args = {}) {
  const r = await fetch('/api/call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-pale-csrf': csrfToken },
    body: JSON.stringify({ name, arguments: args }),
  });
  const data = await r.json();
  if (data.version) state.version = data.version;
  return data;
}

function reqId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

async function refreshAll() {
  const [prgs, hh, enrs, slots, bkgs] = await Promise.all([
    callTool('trailhead-rec.program.search', {}),
    callTool('trailhead-rec.household.get', {}),
    callTool('trailhead-rec.enrollment.list', {}),
    callTool('trailhead-rec.court.search', {}),
    callTool('trailhead-rec.court.list_bookings', {}),
  ]);
  state.programs = prgs.items || [];
  state.facilities = hh.facilities || [];
  state.credit = hh.household_credit_cents || 0;
  state.members = hh.members || [];
  state.passes = hh.passes || [];
  state.passEff = Object.fromEntries((hh.effective_pass_statuses || []).map((p) => [p.id, p.effective_status]));
  state.enrollments = enrs.items || [];
  state.enrEff = Object.fromEntries((enrs.effective_statuses || []).map((e) => [e.id, e.effective_status]));
  state.slots = slots.items || [];
  state.bookings = bkgs.items || [];
  if (!state.selectedMember && state.members.length) {
    state.selectedMember = state.members[0].person_ref;
  }
  render();
}

async function runWrite(label, name, args) {
  const res = await callTool(name, { ...args, expected_version: state.version, request_id: reqId('gui') });
  if (res.status === 'committed') {
    state.notice = `${label} completed.`;
    state.noticeError = false;
  } else {
    state.notice = formatErrorNotice(label, res);
    state.noticeError = true;
  }
  await refreshAll();
}

function matchesQuery(text) {
  const q = state.query.trim().toLowerCase();
  return !q || String(text).toLowerCase().includes(q);
}

function activePassesFor(personRef, facilityId) {
  return state.passes.filter((ps) => {
    const eff = state.passEff[ps.id] || ps.status;
    return eff === 'active' && ps.person_ref === personRef && ps.facility_id === facilityId && ps.remaining_visits > 0;
  });
}

function renderProgramsView() {
  const items = state.programs.filter((p) =>
    matchesQuery(`${p.title} ${labelOf(p.category)} ${facilityName(p.facility_id)} ${p.schedule_text} ${p.season}`)
  );
  const selected = items.find((p) => p.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Programs list' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Seasonal Programs'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.length
        ? items.map((p) => {
            const seatsOpen = Math.max(0, p.capacity - p.enrolled_count);
            const active = selected && selected.id === p.id;
            return el('button', {
              class: 'record',
              type: 'button',
              'aria-pressed': active ? 'true' : 'false',
              onClick: () => { state.selectedId = p.id; render(); },
            },
              el('div', { class: 'row-top' },
                el('strong', {}, labelOf(p.category)),
                el('time', {}, money(p.resident_fee_cents))
              ),
              el('span', { class: 'record-title' }, p.title),
              el('span', { class: 'record-subtitle' }, `${facilityName(p.facility_id)} · ${p.schedule_text}`),
              el('div', { class: 'row-bottom' },
                el('span', { class: 'tag' }, seatsOpen > 0 ? `${seatsOpen} ${seatsOpen === 1 ? 'seat' : 'seats'} open` : 'Waitlist only'),
                el('span', { class: 'tag' }, `Ages ${p.min_age}–${p.max_age}`)
              )
            );
          })
        : el('div', { class: 'empty' }, el('h3', {}, 'No matching programs'), el('p', {}, 'Try clearing the search filter.'))
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a program')));
  } else {
    const seatsOpen = Math.max(0, selected.capacity - selected.enrolled_count);
    const chosenMember = state.members.find((m) => m.person_ref === state.selectedMember) || state.members[0];
    const eligiblePasses = chosenMember ? activePassesFor(chosenMember.person_ref, selected.facility_id) : [];

    detailPane = el('section', { class: 'detail', 'aria-label': 'Program details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          chosenMember
            ? el('button', {
                type: 'button',
                class: 'primary',
                onClick: () => runWrite(
                  `Enroll ${chosenMember.name} in ${selected.title}`,
                  'trailhead-rec.enrollment.enroll',
                  {
                    program_id: selected.id,
                    person_ref: chosenMember.person_ref,
                    ...(state.selectedPass && eligiblePasses.some((ps) => ps.id === state.selectedPass) ? { use_pass_id: state.selectedPass } : {}),
                  }
                ),
              }, seatsOpen > 0 ? `Enroll ${chosenMember.name}` : `Join waitlist for ${chosenMember.name}`)
            : null
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `${selected.season} · ${labelOf(selected.category)}`),
        el('h2', {}, selected.title),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, seatsOpen > 0 ? `${seatsOpen} of ${selected.capacity} seats open` : `Full (${selected.enrolled_count}/${selected.capacity})`),
          el('span', { class: 'tag' }, `Ages ${selected.min_age}–${selected.max_age}`),
          selected.prerequisite_skill ? el('span', { class: 'tag' }, `Requires ${labelOf(selected.prerequisite_skill)}`) : null,
          selected.required_waiver ? el('span', { class: 'tag' }, `Waiver: ${labelOf(selected.required_waiver)}`) : null
        ),
        metaRow('Facility', facilityName(selected.facility_id)),
        metaRow('Schedule', selected.schedule_text),
        metaRow('Resident Fee', `${money(selected.resident_fee_cents)} (Non-resident ${money(selected.non_resident_fee_cents)})`),
        metaRow('Full Refund Cutoff', formatDate(selected.full_refund_cutoff_at)),
        metaRow('50% Refund Cutoff', formatDate(selected.partial_refund_cutoff_at)),
        metaRow('Registering As', chosenMember ? `${chosenMember.name} (Age ${chosenMember.age})` : '—'),
        eligiblePasses.length
          ? el('div', { class: 'fields' },
              el('label', { class: 'field' },
                el('span', {}, 'Payment Method'),
                el('select', {
                  value: state.selectedPass,
                  onChange: (ev) => { state.selectedPass = ev.target.value; },
                },
                  el('option', { value: '' }, `Household Credit (${money(state.credit)} available)`),
                  ...eligiblePasses.map((ps) =>
                    el('option', { value: ps.id }, `${labelOf(ps.pass_type)} (${ps.remaining_visits} visits left)`)
                  )
                )
              )
            )
          : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderHouseholdView() {
  const memberItems = state.members.map((m) => ({ kind: 'member', id: `m:${m.person_ref}`, data: m }));
  const passItems = state.passes.map((ps) => ({ kind: 'pass', id: `p:${ps.id}`, data: ps }));
  const all = [...memberItems, ...passItems].filter((item) => {
    if (item.kind === 'member') return matchesQuery(`${item.data.name} ${item.data.emergency_contact}`);
    return matchesQuery(`${labelOf(item.data.pass_type)} ${memberName(item.data.person_ref)} ${facilityName(item.data.facility_id)}`);
  });

  const selected = all.find((x) => x.id === state.selectedId) || all[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Household members and passes' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Members & Passes'),
      el('span', { class: 'collection-count' }, String(all.length))
    ),
    el('div', { id: 'records' },
      all.map((item) => {
        const active = selected && selected.id === item.id;
        if (item.kind === 'member') {
          const m = item.data;
          const signedCount = (m.waivers || []).filter((w) => w.status === 'signed').length;
          return el('button', {
            class: 'record',
            type: 'button',
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => { state.selectedId = item.id; state.selectedMember = m.person_ref; render(); },
          },
            el('div', { class: 'row-top' },
              el('strong', {}, 'Household Member'),
              el('time', {}, `Age ${m.age}`)
            ),
            el('span', { class: 'record-title' }, m.name),
            el('span', { class: 'record-subtitle' }, `${m.resident ? 'Resident' : 'Non-resident'} · ${signedCount} signed waivers`),
            el('div', { class: 'row-bottom' },
              el('span', { class: 'tag' }, m.resident ? 'Resident' : 'Non-resident'),
              ...(m.completed_skills || []).map((sk) => el('span', { class: 'tag' }, labelOf(sk)))
            )
          );
        }
        const ps = item.data;
        const eff = state.passEff[ps.id] || ps.status;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = item.id; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, 'Facility Pass'),
            el('time', {}, `Expires ${formatDate(ps.expires_at)}`)
          ),
          el('span', { class: 'record-title' }, labelOf(ps.pass_type)),
          el('span', { class: 'record-subtitle' }, `${memberName(ps.person_ref)} · ${facilityName(ps.facility_id)}`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(eff)),
            el('span', { class: 'tag' }, `${ps.remaining_visits} visits remaining`)
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a member or pass')));
  } else if (selected.kind === 'member') {
    const m = selected.data;
    if (state.editMemberRef !== m.person_ref) {
      state.editMemberRef = m.person_ref;
      state.editEmergencyContact = m.emergency_contact || '';
      state.editPreferredFacility = m.preferred_facility_id || (state.facilities[0] ? state.facilities[0].id : '');
    }
    detailPane = el('section', { class: 'detail', 'aria-label': 'Member details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            onClick: () => { state.selectedMember = m.person_ref; state.tab = 'programs'; state.selectedId = null; render(); },
          }, `Browse programs for ${m.name}`)
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, m.resident ? 'Resident Household Member' : 'Non-Resident Member'),
        el('h2', {}, m.name),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, `Age ${m.age}`),
          el('span', { class: 'tag' }, `Household Credit ${money(state.credit)}`),
          ...(m.completed_skills || []).map((sk) => el('span', { class: 'tag' }, labelOf(sk)))
        ),
        metaRow('Emergency Contact', m.emergency_contact || 'Not set'),
        metaRow('Preferred Facility', m.preferred_facility_id ? facilityName(m.preferred_facility_id) : 'Any facility'),
        metaRow('Completed Skills', (m.completed_skills || []).length ? m.completed_skills.map(labelOf).join(', ') : 'None recorded'),
        metaRow(
          'Waivers on File',
          el('div', { class: 'tags' },
            ...(m.waivers || []).map((w) =>
              el('span', { class: 'tag' }, `${labelOf(w.waiver_type)}: ${labelOf(w.status)}`)
            )
          )
        ),
        el('div', { class: 'fields' },
          el('h3', {}, `Update ${m.name}'s Contact & Facility`),
          el('label', { class: 'field' },
            el('span', {}, 'Emergency Contact'),
            el('input', {
              type: 'text',
              value: state.editEmergencyContact,
              placeholder: 'Name and phone number',
              onInput: (ev) => { state.editEmergencyContact = ev.target.value; },
            })
          ),
          state.facilities.length
            ? el('label', { class: 'field' },
                el('span', {}, 'Preferred Facility'),
                el('select', {
                  value: state.editPreferredFacility,
                  onChange: (ev) => { state.editPreferredFacility = ev.target.value; },
                },
                  ...state.facilities.map((f) => el('option', { value: f.id }, f.name))
                )
              )
            : null,
          el('div', { class: 'actions' },
            el('button', {
              type: 'button',
              class: 'primary',
              onClick: () => runWrite(`Update ${m.name}'s profile`, 'trailhead-rec.household.update_member', {
                person_ref: m.person_ref,
                patch: {
                  emergency_contact: state.editEmergencyContact,
                  ...(state.editPreferredFacility ? { preferred_facility_id: state.editPreferredFacility } : {}),
                },
              }),
            }, 'Save member changes')
          )
        )
      )
    );
  } else {
    const ps = selected.data;
    const eff = state.passEff[ps.id] || ps.status;
    detailPane = el('section', { class: 'detail', 'aria-label': 'Facility pass details' },
      el('div', { class: 'detail-actions' }),
      el('article', {},
        el('span', { class: 'kicker' }, 'Facility Pass'),
        el('h2', {}, labelOf(ps.pass_type)),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(eff)),
          el('span', { class: 'tag' }, `${ps.remaining_visits} visits remaining`)
        ),
        metaRow('Pass Holder', memberName(ps.person_ref)),
        metaRow('Valid Facility', facilityName(ps.facility_id)),
        metaRow('Status', labelOf(eff)),
        metaRow('Remaining Visits', String(ps.remaining_visits)),
        metaRow('Expiration Date', formatDate(ps.expires_at))
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderEnrollmentsView() {
  const items = state.enrollments.filter((e) => {
    const eff = state.enrEff[e.id] || e.status;
    return matchesQuery(`${programTitle(e.program_id)} ${memberName(e.person_ref)} ${labelOf(eff)} ${e.confirmation_code}`);
  });
  const selected = items.find((e) => e.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) {
    state.selectedId = selected.id;
    state.transferTarget = '';
  }

  const listPane = el('section', { class: 'collection', 'aria-label': 'Enrollments list' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Enrollments & Waitlist'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((e) => {
        const eff = state.enrEff[e.id] || e.status;
        const active = selected && selected.id === e.id;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = e.id; state.transferTarget = ''; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, memberName(e.person_ref)),
            el('time', {}, formatDate(e.created_at))
          ),
          el('span', { class: 'record-title' }, programTitle(e.program_id)),
          el('span', { class: 'record-subtitle' }, `Confirmation ${e.confirmation_code} · Paid ${money(e.fee_paid_cents)}`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(eff)),
            e.offer_expires_at && eff === 'offer_pending'
              ? el('span', { class: 'tag' }, `Respond by ${formatDateTime(e.offer_expires_at)}`)
              : null
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select an enrollment')));
  } else {
    const eff = state.enrEff[selected.id] || selected.status;
    const transferCandidates = state.programs.filter((p) => p.id !== selected.program_id && p.enrolled_count < p.capacity);
    const chosenTarget = state.transferTarget || (transferCandidates[0] ? transferCandidates[0].id : '');

    detailPane = el('section', { class: 'detail', 'aria-label': 'Enrollment details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          eff === 'offer_pending'
            ? [
                el('button', {
                  type: 'button',
                  class: 'primary',
                  onClick: () => runWrite('Accept waitlist offer', 'trailhead-rec.enrollment.accept_offer', { id: selected.id }),
                }, 'Accept waitlist offer'),
                el('button', {
                  type: 'button',
                  onClick: () => runWrite('Decline offer', 'trailhead-rec.enrollment.decline_offer', { id: selected.id, reason: 'Declined in portal' }),
                }, 'Decline offer'),
              ]
            : null,
          ['enrolled', 'waitlisted'].includes(eff)
            ? el('button', {
                type: 'button',
                onClick: () => runWrite('Withdraw enrollment', 'trailhead-rec.enrollment.withdraw', { id: selected.id, reason: 'Withdrawn in portal' }),
              }, 'Withdraw enrollment')
            : null
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `Confirmation ${selected.confirmation_code}`),
        el('h2', {}, programTitle(selected.program_id)),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(eff)),
          el('span', { class: 'tag' }, memberName(selected.person_ref))
        ),
        metaRow('Participant', memberName(selected.person_ref)),
        metaRow('Status', labelOf(eff)),
        metaRow('Fee Paid', money(selected.fee_paid_cents)),
        metaRow('Refunded', money(selected.refunded_cents)),
        metaRow('Registered On', formatDate(selected.created_at)),
        selected.offer_expires_at ? metaRow('Offer Expires', formatDateTime(selected.offer_expires_at)) : null,
        selected.waitlist_position ? metaRow('Waitlist Position', `#${selected.waitlist_position}`) : null,
        eff === 'enrolled' && transferCandidates.length
          ? el('div', { class: 'reader-footer' },
              el('div', { class: 'fields' },
                el('label', { class: 'field' },
                  el('span', {}, 'Transfer to another open program'),
                  el('select', {
                    value: chosenTarget,
                    onChange: (ev) => { state.transferTarget = ev.target.value; },
                  },
                    ...transferCandidates.map((p) =>
                      el('option', { value: p.id }, `${p.title} (${money(p.resident_fee_cents)})`)
                    )
                  )
                ),
                el('button', {
                  type: 'button',
                  class: 'primary',
                  onClick: () => runWrite('Transfer enrollment', 'trailhead-rec.enrollment.transfer', {
                    id: selected.id,
                    target_program_id: state.transferTarget || chosenTarget,
                  }),
                }, 'Transfer enrollment')
              )
            )
          : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderCourtsView() {
  const bookingItems = state.bookings.map((b) => ({ kind: 'booking', id: `b:${b.id}`, data: b }));
  const slotItems = state.slots.map((s) => ({ kind: 'slot', id: `s:${s.id}`, data: s }));
  const all = [...bookingItems, ...slotItems].filter((item) => {
    if (item.kind === 'booking') {
      const b = item.data;
      return matchesQuery(`${facilityName(b.facility_id)} ${labelOf(b.sport)} ${memberName(b.person_ref)} ${b.confirmation_code}`);
    }
    const s = item.data;
    return matchesQuery(`${s.court_name} ${facilityName(s.facility_id)} ${labelOf(s.sport)}`);
  });

  const selected = all.find((x) => x.id === state.selectedId) || all[0] || null;
  if (selected && state.selectedId !== selected.id) {
    state.selectedId = selected.id;
    state.rescheduleSlot = '';
  }

  const listPane = el('section', { class: 'collection', 'aria-label': 'Court bookings and open slots' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Courts & Bookings'),
      el('span', { class: 'collection-count' }, String(all.length))
    ),
    el('div', { id: 'records' },
      all.map((item) => {
        const active = selected && selected.id === item.id;
        if (item.kind === 'booking') {
          const b = item.data;
          return el('button', {
            class: 'record',
            type: 'button',
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => { state.selectedId = item.id; state.rescheduleSlot = ''; render(); },
          },
            el('div', { class: 'row-top' },
              el('strong', {}, 'Reservation'),
              el('time', {}, formatDate(b.starts_at))
            ),
            el('span', { class: 'record-title' }, `${labelOf(b.sport)} · ${facilityName(b.facility_id)}`),
            el('span', { class: 'record-subtitle' }, `${memberName(b.person_ref)} · ${formatTimeRange(b.starts_at, b.ends_at)}`),
            el('div', { class: 'row-bottom' },
              el('span', { class: 'tag' }, labelOf(b.status)),
              el('span', { class: 'tag' }, money(b.fee_paid_cents))
            )
          );
        }
        const s = item.data;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = item.id; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, 'Open Court Slot'),
            el('time', {}, money(s.resident_fee_cents))
          ),
          el('span', { class: 'record-title' }, `${s.court_name} · ${labelOf(s.sport)}`),
          el('span', { class: 'record-subtitle' }, `${facilityName(s.facility_id)} · ${formatTimeRange(s.starts_at, s.ends_at)}`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, s.indoor ? 'Indoor' : 'Outdoor'),
            el('span', { class: 'tag' }, 'Available')
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a booking or open court slot')));
  } else if (selected.kind === 'booking') {
    const b = selected.data;
    const isUpcoming = b.status === 'confirmed' && Date.parse(b.starts_at) > VIRTUAL_NOW_MS;
    const chosenSlot = state.rescheduleSlot || (state.slots[0] ? state.slots[0].id : '');
    detailPane = el('section', { class: 'detail', 'aria-label': 'Court booking details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          isUpcoming
            ? el('button', {
                type: 'button',
                onClick: () => runWrite('Cancel booking', 'trailhead-rec.court.cancel', { id: b.id, reason: 'Cancelled in portal' }),
              }, 'Cancel booking')
            : null
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `Confirmation ${b.confirmation_code}`),
        el('h2', {}, `${labelOf(b.sport)} Court Reservation`),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, isUpcoming ? labelOf(b.status) : (b.status === 'confirmed' ? 'Completed' : labelOf(b.status))),
          el('span', { class: 'tag' }, facilityName(b.facility_id, b.facility_name))
        ),
        metaRow('Reserved For', memberName(b.person_ref)),
        metaRow('Session Time', formatTimeRange(b.starts_at, b.ends_at)),
        metaRow('Free Cancellation Until', formatDateTime(b.free_cancel_cutoff_at)),
        metaRow('Fee Paid', money(b.fee_paid_cents)),
        metaRow('Refunded', money(b.refunded_cents)),
        isUpcoming && state.slots.length
          ? el('div', { class: 'reader-footer' },
              el('div', { class: 'fields' },
                el('label', { class: 'field' },
                  el('span', {}, 'Reschedule to an open slot'),
                  el('select', {
                    value: chosenSlot,
                    onChange: (ev) => { state.rescheduleSlot = ev.target.value; },
                  },
                    ...state.slots.map((s) =>
                      el('option', { value: s.id }, `${s.court_name} (${formatTimeRange(s.starts_at, s.ends_at)}) · ${money(s.resident_fee_cents)}`)
                    )
                  )
                ),
                el('button', {
                  type: 'button',
                  class: 'primary',
                  onClick: () => runWrite('Reschedule booking', 'trailhead-rec.court.booking.modify', {
                    id: b.id,
                    new_slot_id: state.rescheduleSlot || chosenSlot,
                  }),
                }, 'Reschedule booking')
              )
            )
          : null
      )
    );
  } else {
    const s = selected.data;
    const chosenMember = state.members.find((m) => m.person_ref === state.selectedMember) || state.members[0];
    detailPane = el('section', { class: 'detail', 'aria-label': 'Open court slot details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          chosenMember
            ? el('button', {
                type: 'button',
                class: 'primary',
                onClick: () => runWrite(`Book ${s.court_name}`, 'trailhead-rec.court.book', { slot_id: s.id, person_ref: chosenMember.person_ref }),
              }, `Book for ${chosenMember.name}`)
            : null
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, facilityName(s.facility_id)),
        el('h2', {}, `${s.court_name} · ${labelOf(s.sport)}`),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, s.indoor ? 'Indoor' : 'Outdoor'),
          el('span', { class: 'tag' }, 'Available')
        ),
        metaRow('Session Time', formatTimeRange(s.starts_at, s.ends_at)),
        metaRow('Resident Fee', money(s.resident_fee_cents)),
        metaRow('Free Cancellation Until', formatDateTime(s.free_cancel_cutoff_at)),
        metaRow('Booking As', chosenMember ? chosenMember.name : '—')
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function render() {
  const root = document.getElementById('app');
  const navItems = [
    { id: 'programs', label: 'Programs', count: state.programs.length },
    { id: 'household', label: 'Household & Passes', count: state.members.length + state.passes.length },
    { id: 'enrollments', label: 'Enrollments', count: state.enrollments.length },
    { id: 'courts', label: 'Courts & Bookings', count: state.bookings.length },
  ];

  root.replaceChildren(
    el('div', { class: 'app-shell' },
      el('aside', { class: 'sidebar' },
        el('div', { class: 'brand' },
          el('span', { class: 'brand-mark', 'aria-hidden': 'true' }, 'T'),
          el('h1', {}, 'Trailhead')
        ),
        el('nav', { 'aria-label': 'Trailhead views' },
          ...navItems.map((n) =>
            el('button', {
              type: 'button',
              'aria-current': state.tab === n.id ? 'page' : null,
              onClick: () => { state.tab = n.id; state.selectedId = null; render(); },
            },
              el('span', {}, n.label),
              el('small', {}, String(n.count))
            )
          )
        ),
        el('div', { class: 'fields' },
          el('label', { class: 'field' },
            el('span', {}, 'Active Member'),
            el('select', {
              'aria-label': 'Active household member',
              value: state.selectedMember,
              onChange: (ev) => { state.selectedMember = ev.target.value; render(); },
            },
              ...state.members.map((m) => el('option', { value: m.person_ref }, `${m.name} (Age ${m.age})`))
            )
          )
        ),
        el('div', { class: 'sidebar-foot' },
          el('div', {},
            el('strong', {}, `Credit: ${money(state.credit)}`),
            el('small', {}, 'Vargas Household')
          )
        )
      ),
      el('div', { class: 'app-main' },
        el('div', { class: 'toolbar' },
          el('input', {
            type: 'search',
            placeholder: 'Search programs, facilities, members, or bookings…',
            value: state.query,
            onInput: (ev) => { state.query = ev.target.value; render(); },
          }),
          el('button', { type: 'button', onClick: refreshAll }, 'Refresh')
        ),
        el('div', { id: 'status', role: 'status', 'data-error': state.noticeError ? 'true' : 'false' },
          state.notice || `Household credit balance: ${money(state.credit)}`
        ),
        state.tab === 'programs' ? renderProgramsView()
          : state.tab === 'household' ? renderHouseholdView()
          : state.tab === 'enrollments' ? renderEnrollmentsView()
          : renderCourtsView()
      )
    )
  );
}

authenticate().then(refreshAll).catch((e) => {
  document.getElementById('app').textContent = e.message;
});
