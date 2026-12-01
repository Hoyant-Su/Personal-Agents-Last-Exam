// CloverVet 4-view interactive Pet-Owner Web GUI backed exclusively by Agent MCP tools via /api/call.
// Built on PALE's shared Host stylesheet classes (.app-shell, .sidebar, .toolbar, .workspace, .collection,
// .record, .detail, .tag, .metadata-line, .media-preview) with zero inline styles/scripts and zero Infra controls.

let csrfToken = '';
let state = {
  tab: 'pets',
  version: null,
  query: '',
  includeInactive: false,
  selectedId: null,
  selectedPetForSlot: 'pet-mochi',
  selectedVisitType: '',
  rescheduleSlotId: '',
  refillMode: 'clinic_pickup',
  refillAddress: '142 Maple Terrace, Exampleton, MA 02100',
  amendMode: 'home_delivery',
  amendAddress: '142 Maple Terrace, Exampleton, MA 02100',
  amendNote: '',
  petEditWeight: '',
  petEditNotes: '',
  petEditForId: null,
  clearanceFilter: 'all',
  showIssueClearance: false,
  issuePetId: 'pet-biscuit',
  issueType: 'boarding_stay',
  issueStart: '2026-11-26',
  issueEnd: '2026-12-01',
  pets: [],
  petDetails: {},
  vaccinations: [],
  labResults: [],
  appointments: [],
  slots: [],
  clearances: [],
  clearanceEff: {},
  prescriptions: [],
  refills: [],
  notice: '',
  noticeError: false,
};

// Bundled pet vaccination card PNGs (identical bytes to assets/card-mochi-vax.png and assets/card-biscuit-vax.png),
// rendered via CSP-compliant blob: URLs (img-src 'self' blob:).
const CARD_PNG_B64 = {
  'card-mochi-vax': 'iVBORw0KGgoAAAANSUhEUgAAAUAAAAC0CAIAAABqhmJGAAAB3ElEQVR42u3asQmAMBCG0SwRS/vMIC6QqdzFBS3SCna26Q4PH7zqhzQHX5eynB1IqjgBCBgQMCBgEDAgYEDAgIBBwICAAQGDgAEBAwIGBAwCBgQMCBgQMAgYEDAgYBAwIGBAwICAQcCAgAEBAwIGAQMCBgQMAgYEDMQGfN0D+CwBg4ABAQMCBgELGAQMCBgQMAgYEDAgYBCwgEHAgIABAYOA3QgEDAgYEDAIGBAwIGAQsIBBwICAAQGDgAEBAwIGBAwCBgQMCBgELGAQMCBgQMAgYEDAgIBBwAIGAQMCBgQMAhYwCBgQMCBgEDCQNuB67EAwAYOABQwCBgQMAhYwCBgQMCBgELCfLuArJSBgQMAgYEDAgIBBwAIGAQMCBgQMAgYEDAgYEDAIGBAwIGAQsIBBwICAAQGDgAEBAwIGBAwCBgQMCBgELGAQMCBgQMAgYEDAgIBBwAIGAQMCBgQMAp68X9v2stvtMbuA7XYBO6jdLmC73S5gu13AArbbBWy32wVst9sFbLcLGPCVEhAwIGAQMCBgQMAgYAGDgAEBAwIGAQMCBgQMAhYwCBgQMCBgELADgYABAQMCBgEDAgYEDAIWMAgYEDAgYBAwIGAgNGAgEQGDgAEBAwKGv3gAMFBHfW0lYecAAAAASUVORK5CYII=',
  'card-biscuit-vax': 'iVBORw0KGgoAAAANSUhEUgAAAUAAAAC0CAIAAABqhmJGAAAB20lEQVR42u3asQmAMBCG0QyQGewzQyq3cN6ME7C2jJ2t3eHhg1f9kObg61LmUYGkihOAgAEBAwIGAQMCBgQMCBgEDAgYEDAIGBAwIGBAwCBgQMCAgAEBg4ABAQMCBgEDAgYEDAgYBAwIGBAwIGAQMCBgQMAgYEDAQGzA6zqBzxIwCBgQMCBgELCAQcCAgAEBg4ABAQMCBgELGAQMCBgQMAjYjUDAgIABAYOAAQEDAgYBCxgEDAgYEDAIGBAwIGBAwCBgQMCAgEHAAgYBAwIGBAwCBgQMCBgELGAQMCBgQMAgYAGDgAEBAwIGAQNpAx57BYIJGAQsYBAwIGAQsIBBwICAAQGDgP10AV8pAQEDAgYBAwIGBAwCFjAIGBAwIGAQMCBgQMCAgEHAgIABAYOABQwCBgQMCBgEDAgYEDAgYBAwIGBAwCBgAYOAAQEDAgYBAwIGBAwCFjAIGBAwIGAQ8Mv7rfWH3W6P2QVstwvYQe12AdvtdgHb7QIWsN0uYLvdLmC73S5gu13AgK+UgIABAYOAAQEDAgYBCxgEDAgYEDAIGBAwIGAQsIBBwICAAQGDgB0IBAwIGBAwCBgQMCBgELCAQcCAgAEBg4ABAQOhAQOJCBgEDAgYEDD8xQ0smY/XuYbHCwAAAABJRU5ErkJggg==',
};

const blobUrlCache = {};
function cardBlobUrl(assetId) {
  if (!assetId || !CARD_PNG_B64[assetId]) return null;
  if (!blobUrlCache[assetId]) {
    const bin = atob(CARD_PNG_B64[assetId]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    blobUrlCache[assetId] = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
  }
  return blobUrlCache[assetId];
}

const PERSON_NAMES = {
  'person-hannah': 'Hannah Brooks',
  'person-sam': 'Sam Brooks',
  'person-claire': 'Claire Okafor',
};

const BRANCH_NAMES = {
  'br-oakwood': 'CloverVet Oakwood Clinic',
  'br-harbor': 'CloverVet Harbor Feline & General',
};

const VET_NAMES = {
  'vet-lin': 'Dr. Grace Lin, DVM',
  'vet-patel': 'Dr. Rohan Patel, DVM',
  'vet-morales': 'Dr. Elena Morales, DVM',
  'vet-park': 'Dr. Daniel Park, DVM',
};

const TOKEN_LABELS = {
  dog: 'Dog',
  cat: 'Cat',
  beef_protein: 'Beef Protein',
  sulfa_drugs: 'Sulfa Drugs',
  fear_free_room: 'Fear-Free Room',
  cat_only_slot: 'Cat-Only Slot',
  full: 'Full Access',
  routine_visits: 'Routine Visits',
  pickup_only: 'Pickup Only',
  wellness_exam: 'Wellness Exam',
  vaccine_booster: 'Vaccine Booster',
  dental_cleaning: 'Dental Cleaning',
  sick_visit: 'Sick Visit',
  travel_certificate_exam: 'Travel Certificate Exam',
  boarding_stay: 'Boarding Stay Clearance',
  interstate_travel: 'Interstate Travel Certificate',
  clinic_pickup: 'Clinic Pickup',
  home_delivery: 'Home Delivery',
  active: 'Active',
  transferred: 'Transferred',
  deceased: 'Deceased',
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
  issued: 'Issued',
  draft: 'Draft',
  expired: 'Expired',
  revoked: 'Revoked',
  requested: 'Requested',
  vet_review: 'Pending Vet Review',
  approved: 'Approved',
  approved_pickup: 'Approved for Pickup',
  approved_delivery: 'Approved for Delivery',
  pending_vet_review: 'Pending Vet Review',
  denied: 'Denied',
  rabies: 'Rabies',
  dhpp: 'DHPP',
  bordetella: 'Bordetella',
  fvrcp: 'FVRCP',
  leptospirosis: 'Leptospirosis',
  canine_influenza: 'Canine Influenza',
  heartworm_antigen: 'Heartworm Antigen',
  pre_anesthetic_bloodwork: 'Pre-Anesthetic Bloodwork',
  fecal_parasite: 'Fecal Parasite Screen',
  cleared: 'Cleared',
  negative: 'Negative',
  preventive: 'Preventive',
  therapeutic_diet: 'Therapeutic Diet',
  flea_tick: 'Flea & Tick',
  VACCINE_EXPIRES_BEFORE_END: 'a required vaccination expires before the end of the stay',
  VACCINE_MISSING: 'a required vaccination is missing or expired',
  WAITING_PERIOD_UNMET: 'the post-vaccination waiting period has not elapsed yet',
  EXAM_EXPIRED: 'the annual physical exam has expired',
  EXAM_WINDOW_EXCEEDED: 'a physical exam within 10 days of travel is required',
  REFERENCE_INVALID: 'the attached requirement reference is invalid',
};

function labelOf(token) {
  if (!token) return 'None';
  if (TOKEN_LABELS[token]) return TOKEN_LABELS[token];
  return String(token)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function personName(ref) {
  return PERSON_NAMES[ref] || 'Authorized Caretaker';
}

function branchName(id) {
  return BRANCH_NAMES[id] || labelOf(id);
}

function vetName(id) {
  return VET_NAMES[id] || labelOf(id);
}

function petName(id) {
  const p = state.pets.find((x) => x.id === id);
  return p ? p.name : 'Pet';
}

function rxName(id) {
  const r = state.prescriptions.find((x) => x.id === id);
  return r ? r.medication_name : 'Prescription';
}

function humanizeMessage(text) {
  if (!text) return '';
  let out = String(text);
  for (const p of state.pets) out = out.replaceAll(p.id, p.name);
  for (const r of state.prescriptions) out = out.replaceAll(r.id, r.medication_name);
  for (const [k, v] of Object.entries(PERSON_NAMES)) out = out.replaceAll(k, v);
  for (const [k, v] of Object.entries(BRANCH_NAMES)) out = out.replaceAll(k, v);
  for (const [k, v] of Object.entries(VET_NAMES)) out = out.replaceAll(k, v);
  for (const [k, v] of Object.entries(TOKEN_LABELS)) {
    if (k.includes('_')) out = out.replaceAll(k, v);
  }
  out = out.replace(/\b(rfl|rx|slot|appt|cert|pet|vax|lab)-[a-z0-9-]+\b/gi, 'selected record');
  return out;
}

function formatErrorNotice(label, res) {
  const code = res && (res.code || res.error_code || res.status);
  const rawMsg = (res && res.message) || '';
  if (code === 'ALLERGEN_CONFLICT') {
    const clean = humanizeMessage(rawMsg);
    return `${label} could not be submitted: ${clean || 'This medication conflicts with a recorded pet allergy.'}`;
  }
  if (code === 'HEARTWORM_TEST_OVERDUE') {
    return `${label} could not be submitted: a current negative heartworm antigen test within the past 12 months is required.`;
  }
  if (code === 'WEIGHT_BAND_MISMATCH') {
    return `${label} could not be submitted: ${humanizeMessage(rawMsg) || 'the pet weight is outside the approved dosage band.'}`;
  }
  if (code === 'NO_REFILLS_REMAINING') {
    return `${label} could not be submitted: no refills remain on this prescription. Please contact the clinic for a renewal.`;
  }
  if (code === 'DUPLICATE_ACTIVE_REFILL') {
    return `${label} could not be submitted: an active refill request is already open for this prescription.`;
  }
  if (code === 'PRESCRIPTION_EXPIRED') {
    return `${label} could not be submitted: this prescription has expired.`;
  }
  if (code === 'HANDLING_CONSTRAINT_MISMATCH') {
    return `${label} could not be booked: ${humanizeMessage(rawMsg) || 'this clinic slot does not match the pet’s handling requirements.'}`;
  }
  if (code === 'LAB_PREREQUISITE_MISSING') {
    return `${label} could not be booked: cleared pre-anesthetic bloodwork within 30 days is required before dental cleaning.`;
  }
  if (code === 'SLOT_CONFLICT') {
    return `${label} could not be completed: this clinic time slot is unavailable or overlaps another appointment.`;
  }
  if (code === 'stale_version' || code === 'version_conflict') {
    return 'Records were updated in another session. The portal has been refreshed—please review and try again.';
  }
  if (TOKEN_LABELS[code]) {
    return `${label} could not be completed: ${TOKEN_LABELS[code]}.`;
  }
  const clean = humanizeMessage(rawMsg);
  return clean ? `${label} could not be completed: ${clean}` : `${label} could not be completed.`;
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
  const datePart = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const timePart = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  return `${datePart} · ${timePart} UTC`;
}

function formatTimeRange(startIso, endIso) {
  if (!startIso) return '—';
  const s = new Date(startIso);
  const e = endIso ? new Date(endIso) : null;
  if (Number.isNaN(s.getTime())) return String(startIso);
  const day = s.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const t1 = s.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  if (!e || Number.isNaN(e.getTime())) return `${day} · ${t1} UTC`;
  const t2 = e.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  return `${day} · ${t1}–${t2} UTC`;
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
  if (!r.ok) throw new Error('Open the access URL printed by the CloverVet web launcher.');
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
  const [pets, appts, slots, clrs, vaxes, rxs] = await Promise.all([
    callTool('clovervet.pet.list', { include_inactive: state.includeInactive }),
    callTool('clovervet.appointment.list', {}),
    callTool('clovervet.slot.search', {}),
    callTool('clovervet.clearance.list', {}),
    callTool('clovervet.vaccination.list', {}),
    callTool('clovervet.prescription.list', {}),
  ]);
  state.pets = pets.items || [];
  state.appointments = appts.items || [];
  state.slots = slots.items || [];
  state.clearances = clrs.items || [];
  state.clearanceEff = Object.fromEntries((clrs.effective_statuses || []).map((c) => [c.id, c.effective_status]));
  state.vaccinations = vaxes.vaccinations || [];
  state.labResults = vaxes.lab_results || [];
  state.prescriptions = rxs.prescriptions || rxs.items || [];
  state.refills = rxs.refill_requests || [];

  const details = await Promise.all(state.pets.map((p) => callTool('clovervet.pet.get', { id: p.id })));
  state.petDetails = Object.fromEntries(state.pets.map((p, i) => [p.id, details[i]]));
  render();
}

async function runWrite(label, name, args) {
  const res = await callTool(name, { ...args, expected_version: state.version, request_id: reqId('gui') });
  if (res.status === 'committed') {
    state.notice = `${label} saved.`;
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

function renderPetsView() {
  const items = state.pets.filter((p) =>
    matchesQuery(`${p.name} ${p.breed} ${labelOf(p.species)} ${labelOf(p.status)}`)
  );
  const selected = items.find((p) => p.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Pets list' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'My Pets'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((p) => {
        const active = selected && selected.id === p.id;
        const nextAppt = state.appointments.find((a) => a.pet_id === p.id && a.status === 'scheduled');
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = p.id; state.petEditForId = null; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, `${labelOf(p.species)} · ${p.breed}`),
            el('time', {}, `${p.weight_kg} kg`)
          ),
          el('span', { class: 'record-title' }, p.name),
          el('span', { class: 'record-subtitle' },
            nextAppt
              ? `Next visit: ${labelOf(nextAppt.visit_type)} on ${formatDate(nextAppt.starts_at)}`
              : `Annual exam valid until ${formatDate(p.exam_valid_until)}`
          ),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(p.status)),
            ...(p.handling_flags || []).map((h) => el('span', { class: 'tag' }, labelOf(h))),
            (p.allergies || []).length ? el('span', { class: 'tag' }, `Allergy: ${p.allergies.map(labelOf).join(', ')}`) : null
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a pet')));
  } else {
    if (state.petEditForId !== selected.id) {
      state.petEditForId = selected.id;
      state.petEditWeight = String(selected.weight_kg);
      state.petEditNotes = selected.notes || '';
    }
    const det = state.petDetails[selected.id] || {};
    const vaxes = det.vaccinations || [];
    const labs = det.lab_results || [];
    const petClrs = state.clearances.filter((c) => c.pet_id === selected.id);
    const petRxs = state.prescriptions.filter((r) => r.pet_id === selected.id);
    const cardUrl = cardBlobUrl(selected.card_asset_id);
    const caretakers = (selected.authorized_caretakers || []).map((c) => `${personName(c.person_ref)} (${labelOf(c.scope)})`);
    const nextAppt = state.appointments.find((a) => a.pet_id === selected.id && a.status === 'scheduled');

    detailPane = el('section', { class: 'detail', 'aria-label': 'Pet profile details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            onClick: () => { state.tab = 'appointments'; state.selectedPetForSlot = selected.id; state.selectedId = null; render(); },
          }, `Appointments for ${selected.name}`),
          el('button', {
            type: 'button',
            onClick: () => { state.tab = 'clearances'; state.selectedId = null; render(); },
          }, 'Clearances & Labs'),
          el('button', {
            type: 'button',
            onClick: () => { state.tab = 'prescriptions'; state.selectedId = null; render(); },
          }, 'Prescriptions')
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `${labelOf(selected.species)} · ${selected.breed}`),
        el('h2', {}, selected.name),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(selected.status)),
          el('span', { class: 'tag' }, `${selected.weight_kg} kg`),
          ...(selected.handling_flags || []).length
            ? selected.handling_flags.map((h) => el('span', { class: 'tag' }, labelOf(h)))
            : [el('span', { class: 'tag' }, 'Standard Handling')]
        ),
        cardUrl
          ? el('div', { class: 'media-preview' },
              el('img', { src: cardUrl, alt: `${selected.name} vaccination card` })
            )
          : selected.card_asset_id
            ? el('div', { class: 'attachment-card unavailable' },
                el('strong', {}, 'Vaccination Card Scan Unavailable'),
                el('small', {}, 'Prior-clinic scan is not on file; structured vaccination and lab records are listed below.')
              )
            : null,
        metaRow('Primary Clinic', branchName(selected.primary_branch_id)),
        metaRow('Primary Veterinarian', vetName(selected.primary_vet_id)),
        metaRow('Microchip Number', selected.microchip_id || 'None on file'),
        metaRow('Allergies', (selected.allergies || []).length ? selected.allergies.map(labelOf).join(', ') : 'None recorded'),
        metaRow('Handling Preferences', (selected.handling_flags || []).length ? selected.handling_flags.map(labelOf).join(', ') : 'Standard Handling'),
        metaRow('Authorized Caretakers', caretakers.join(' · ') || 'Owner only'),
        metaRow('Last Physical Exam', formatDate(selected.last_exam_at)),
        metaRow('Annual Exam Valid Until', formatDate(selected.exam_valid_until)),
        metaRow('Next Appointment', nextAppt ? `${labelOf(nextAppt.visit_type)} · ${formatDateTime(nextAppt.starts_at)}` : 'No upcoming visit'),
        selected.notes ? metaRow('Owner Notes', selected.notes) : null,
        selected.status === 'active'
          ? el('div', { class: 'fields' },
              el('h3', {}, `Update ${selected.name}'s Profile`),
              el('label', { class: 'field' },
                el('span', {}, 'Recorded Weight (kg)'),
                el('input', {
                  type: 'number',
                  step: '0.1',
                  value: state.petEditWeight,
                  onInput: (ev) => { state.petEditWeight = ev.target.value; },
                })
              ),
              el('label', { class: 'field' },
                el('span', {}, 'Care & Handling Notes'),
                el('input', {
                  type: 'text',
                  value: state.petEditNotes,
                  placeholder: 'Optional clinic or handling note',
                  onInput: (ev) => { state.petEditNotes = ev.target.value; },
                })
              ),
              el('div', { class: 'actions' },
                el('button', {
                  type: 'button',
                  class: 'primary',
                  onClick: () => {
                    const weight = Number(state.petEditWeight);
                    const patch = { notes: state.petEditNotes };
                    if (Number.isFinite(weight) && weight > 0) patch.weight_kg = weight;
                    runWrite(`Update ${selected.name}'s profile`, 'clovervet.pet.update', { id: selected.id, patch });
                  },
                }, 'Save profile changes')
              )
            )
          : null,
        el('h3', {}, `Vaccination Record (${vaxes.length})`),
        vaxes.length
          ? el('div', { class: 'fields' },
              ...vaxes.map((v) =>
                metaRow(
                  `${labelOf(v.vaccine_type)} (${branchName(v.clinic_branch_id)})`,
                  `Given ${formatDate(v.administered_at)} · Expires ${formatDate(v.expires_at)}`
                )
              )
            )
          : metaRow('Vaccinations', 'No vaccination records on file'),
        el('h3', {}, `Lab Results (${labs.length})`),
        labs.length
          ? el('div', { class: 'fields' },
              ...labs.map((l) =>
                metaRow(
                  `${labelOf(l.panel_type)} · ${labelOf(l.status)}`,
                  `Collected ${formatDate(l.collected_at)} · Valid until ${formatDate(l.valid_until)}${l.note ? ` — ${l.note}` : ''}`
                )
              )
            )
          : metaRow('Lab Results', 'No lab panels on file'),
        petClrs.length
          ? el('div', { class: 'fields' },
              el('h3', {}, `Health Certificates (${petClrs.length})`),
              ...petClrs.map((c) => {
                const eff = state.clearanceEff[c.id] || c.status;
                return metaRow(
                  `${labelOf(c.clearance_type)} (${labelOf(eff)})`,
                  `Stay ${formatDate(c.stay_start_at)} – ${formatDate(c.stay_end_at)} · Valid until ${formatDate(c.valid_until)}`
                );
              })
            )
          : null,
        petRxs.length
          ? el('div', { class: 'fields' },
              el('h3', {}, `Prescriptions (${petRxs.length})`),
              ...petRxs.map((r) =>
                metaRow(r.medication_name, `${r.refills_remaining} refills left · ${r.min_weight_kg}–${r.max_weight_kg} kg band`)
              )
            )
          : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderAppointmentsView() {
  const apptItems = state.appointments.map((a) => ({ kind: 'appt', id: `a:${a.id}`, data: a }));
  const slotItems = state.slots.map((s) => ({ kind: 'slot', id: `s:${s.id}`, data: s }));
  const all = [...apptItems, ...slotItems].filter((item) => {
    if (item.kind === 'appt') {
      const a = item.data;
      return matchesQuery(`${petName(a.pet_id)} ${labelOf(a.visit_type)} ${branchName(a.branch_id)} ${vetName(a.vet_id)} ${labelOf(a.status)}`);
    }
    const s = item.data;
    return matchesQuery(`${branchName(s.branch_id)} ${vetName(s.vet_id)} ${(s.visit_types || []).map(labelOf).join(' ')}`);
  });

  const selected = all.find((x) => x.id === state.selectedId) || all[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Appointments and open slots' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Appointments & Slots'),
      el('span', { class: 'collection-count' }, String(all.length))
    ),
    el('div', { id: 'records' },
      all.map((item) => {
        const active = selected && selected.id === item.id;
        if (item.kind === 'appt') {
          const a = item.data;
          return el('button', {
            class: 'record',
            type: 'button',
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => { state.selectedId = item.id; state.rescheduleSlotId = ''; render(); },
          },
            el('div', { class: 'row-top' },
              el('strong', {}, petName(a.pet_id)),
              el('time', {}, formatDate(a.starts_at))
            ),
            el('span', { class: 'record-title' }, labelOf(a.visit_type)),
            el('span', { class: 'record-subtitle' }, `${branchName(a.branch_id)} · ${formatTimeRange(a.starts_at, a.ends_at)}`),
            el('div', { class: 'row-bottom' },
              el('span', { class: 'tag' }, labelOf(a.status)),
              el('span', { class: 'tag' }, vetName(a.vet_id))
            )
          );
        }
        const s = item.data;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = item.id; state.selectedVisitType = (s.visit_types && s.visit_types[0]) || 'wellness_exam'; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, 'Open Clinic Slot'),
            el('time', {}, formatDate(s.starts_at))
          ),
          el('span', { class: 'record-title' }, `${branchName(s.branch_id)} · ${vetName(s.vet_id)}`),
          el('span', { class: 'record-subtitle' }, formatTimeRange(s.starts_at, s.ends_at)),
          el('div', { class: 'row-bottom' },
            s.fear_free_room ? el('span', { class: 'tag' }, 'Fear-Free Room') : null,
            s.cat_only_slot ? el('span', { class: 'tag' }, 'Cat-Only Slot') : null,
            el('span', { class: 'tag' }, 'Available')
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select an appointment or open slot')));
  } else if (selected.kind === 'appt') {
    const a = selected.data;
    const openSlots = state.slots.filter((s) => s.status === 'open');
    const chosenSlotId = openSlots.some((s) => s.id === state.rescheduleSlotId)
      ? state.rescheduleSlotId
      : (openSlots[0] ? openSlots[0].id : '');

    detailPane = el('section', { class: 'detail', 'aria-label': 'Appointment details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          a.status === 'scheduled' && chosenSlotId
            ? el('button', {
                type: 'button',
                class: 'primary',
                onClick: () => runWrite('Reschedule appointment', 'clovervet.appointment.reschedule', {
                  id: a.id,
                  new_slot_id: chosenSlotId,
                }),
              }, 'Reschedule appointment')
            : null,
          a.status === 'scheduled'
            ? el('button', {
                type: 'button',
                onClick: () => runWrite('Cancel appointment', 'clovervet.appointment.cancel', { id: a.id, reason: 'Cancelled in portal' }),
              }, 'Cancel appointment')
            : null
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `Confirmation ${a.confirmation_code}`),
        el('h2', {}, `${petName(a.pet_id)} · ${labelOf(a.visit_type)}`),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(a.status)),
          el('span', { class: 'tag' }, branchName(a.branch_id))
        ),
        metaRow('Veterinarian', vetName(a.vet_id)),
        metaRow('Appointment Time', formatTimeRange(a.starts_at, a.ends_at)),
        metaRow('Caretaker', personName(a.caretaker_person_ref)),
        a.notes ? metaRow('Visit Notes', a.notes) : null,
        a.status === 'scheduled' && openSlots.length
          ? el('div', { class: 'fields' },
              el('label', { class: 'field' },
                el('span', {}, 'Move to Open Slot'),
                el('select', {
                  value: chosenSlotId,
                  onChange: (ev) => { state.rescheduleSlotId = ev.target.value; render(); },
                },
                  ...openSlots.map((s) =>
                    el('option', { value: s.id }, `${formatDate(s.starts_at)} · ${branchName(s.branch_id)} · ${vetName(s.vet_id)}${s.fear_free_room ? ' (Fear-Free)' : ''}${s.cat_only_slot ? ' (Cat-Only)' : ''}`)
                  )
                )
              )
            )
          : null
      )
    );
  } else {
    const s = selected.data;
    const activePets = state.pets.filter((p) => p.status === 'active');
    const chosenPet = activePets.find((p) => p.id === state.selectedPetForSlot) || activePets[0];
    const visitTypes = s.visit_types && s.visit_types.length ? s.visit_types : ['wellness_exam'];
    const visitType = visitTypes.includes(state.selectedVisitType) ? state.selectedVisitType : visitTypes[0];

    detailPane = el('section', { class: 'detail', 'aria-label': 'Open clinic slot details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          chosenPet
            ? el('button', {
                type: 'button',
                class: 'primary',
                onClick: () => runWrite(`Book ${labelOf(visitType)} for ${chosenPet.name}`, 'clovervet.appointment.book', {
                  pet_id: chosenPet.id,
                  slot_id: s.id,
                  visit_type: visitType,
                }),
              }, `Book for ${chosenPet.name}`)
            : null
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, branchName(s.branch_id)),
        el('h2', {}, `${vetName(s.vet_id)}`),
        el('div', { class: 'tags' },
          s.fear_free_room ? el('span', { class: 'tag' }, 'Fear-Free Room') : null,
          s.cat_only_slot ? el('span', { class: 'tag' }, 'Cat-Only Slot') : null,
          ...visitTypes.map((vt) => el('span', { class: 'tag' }, labelOf(vt)))
        ),
        metaRow('Session Time', formatTimeRange(s.starts_at, s.ends_at)),
        metaRow('Supported Visits', visitTypes.map(labelOf).join(', ')),
        activePets.length
          ? el('div', { class: 'fields' },
              el('label', { class: 'field' },
                el('span', {}, 'Book for Pet'),
                el('select', {
                  value: chosenPet ? chosenPet.id : '',
                  onChange: (ev) => { state.selectedPetForSlot = ev.target.value; render(); },
                },
                  ...activePets.map((p) => el('option', { value: p.id }, `${p.name} (${labelOf(p.species)})`))
                )
              ),
              el('label', { class: 'field' },
                el('span', {}, 'Visit Type'),
                el('select', {
                  value: visitType,
                  onChange: (ev) => { state.selectedVisitType = ev.target.value; render(); },
                },
                  ...visitTypes.map((vt) => el('option', { value: vt }, labelOf(vt)))
                )
              )
            )
          : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderClearancesView() {
  const clrItems = state.clearances.map((c) => ({ kind: 'clearance', id: `c:${c.id}`, data: c }));
  const vaxItems = state.vaccinations.map((v) => ({ kind: 'vaccination', id: `v:${v.id}`, data: v }));
  const labItems = state.labResults.map((l) => ({ kind: 'lab', id: `l:${l.id}`, data: l }));

  let combined = [...clrItems, ...vaxItems, ...labItems];
  if (state.clearanceFilter === 'clearances') combined = clrItems;
  else if (state.clearanceFilter === 'vaccinations') combined = vaxItems;
  else if (state.clearanceFilter === 'labs') combined = labItems;

  const items = combined.filter((item) => {
    if (item.kind === 'clearance') {
      const c = item.data;
      const eff = state.clearanceEff[c.id] || c.status;
      return matchesQuery(`${petName(c.pet_id)} ${labelOf(c.clearance_type)} ${labelOf(eff)} ${c.notes || ''}`);
    }
    if (item.kind === 'vaccination') {
      const v = item.data;
      return matchesQuery(`${petName(v.pet_id)} ${labelOf(v.vaccine_type)} ${branchName(v.clinic_branch_id)}`);
    }
    const l = item.data;
    return matchesQuery(`${petName(l.pet_id)} ${labelOf(l.panel_type)} ${labelOf(l.status)} ${l.note || ''}`);
  });

  const selected = items.find((x) => x.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Vaccinations, lab results, and clearances' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Vaccinations, Labs & Clearances'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { class: 'actions' },
      ...[
        ['all', `All (${clrItems.length + vaxItems.length + labItems.length})`],
        ['clearances', `Certificates (${clrItems.length})`],
        ['vaccinations', `Vaccines (${vaxItems.length})`],
        ['labs', `Labs (${labItems.length})`],
      ].map(([fid, flabel]) =>
        el('button', {
          type: 'button',
          'aria-pressed': state.clearanceFilter === fid ? 'true' : 'false',
          onClick: () => { state.clearanceFilter = fid; state.selectedId = null; render(); },
        }, flabel)
      )
    ),
    el('div', { id: 'records' },
      items.map((item) => {
        const active = selected && selected.id === item.id;
        if (item.kind === 'clearance') {
          const c = item.data;
          const eff = state.clearanceEff[c.id] || c.status;
          return el('button', {
            class: 'record',
            type: 'button',
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => { state.selectedId = item.id; state.showIssueClearance = false; render(); },
          },
            el('div', { class: 'row-top' },
              el('strong', {}, `${petName(c.pet_id)} · Certificate`),
              el('time', {}, formatDate(c.issued_at))
            ),
            el('span', { class: 'record-title' }, labelOf(c.clearance_type)),
            el('span', { class: 'record-subtitle' }, `Travel / Stay: ${formatDate(c.stay_start_at)} – ${formatDate(c.stay_end_at)}`),
            el('div', { class: 'row-bottom' },
              el('span', { class: 'tag' }, labelOf(eff)),
              el('span', { class: 'tag' }, `Valid until ${formatDate(c.valid_until)}`)
            )
          );
        }
        if (item.kind === 'vaccination') {
          const v = item.data;
          return el('button', {
            class: 'record',
            type: 'button',
            'aria-pressed': active ? 'true' : 'false',
            onClick: () => { state.selectedId = item.id; state.showIssueClearance = false; render(); },
          },
            el('div', { class: 'row-top' },
              el('strong', {}, `${petName(v.pet_id)} · Vaccination`),
              el('time', {}, formatDate(v.administered_at))
            ),
            el('span', { class: 'record-title' }, labelOf(v.vaccine_type)),
            el('span', { class: 'record-subtitle' }, branchName(v.clinic_branch_id)),
            el('div', { class: 'row-bottom' },
              el('span', { class: 'tag' }, `Expires ${formatDate(v.expires_at)}`),
              v.lot_number ? el('span', { class: 'tag' }, `Lot ${v.lot_number}`) : null
            )
          );
        }
        const l = item.data;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = item.id; state.showIssueClearance = false; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, `${petName(l.pet_id)} · Lab Result`),
            el('time', {}, formatDate(l.collected_at))
          ),
          el('span', { class: 'record-title' }, labelOf(l.panel_type)),
          el('span', { class: 'record-subtitle' }, l.note || `Valid until ${formatDate(l.valid_until)}`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(l.status)),
            el('span', { class: 'tag' }, `Valid until ${formatDate(l.valid_until)}`)
          )
        );
      })
    )
  );

  const activePets = state.pets.filter((p) => p.status === 'active');
  const issueForm = el('div', { class: 'fields' },
    el('h3', {}, 'Issue New Health Certificate'),
    el('label', { class: 'field' },
      el('span', {}, 'Pet'),
      el('select', {
        value: state.issuePetId,
        onChange: (ev) => { state.issuePetId = ev.target.value; render(); },
      }, ...activePets.map((p) => el('option', { value: p.id }, `${p.name} (${labelOf(p.species)})`)))
    ),
    el('label', { class: 'field' },
      el('span', {}, 'Certificate Type'),
      el('select', {
        value: state.issueType,
        onChange: (ev) => { state.issueType = ev.target.value; render(); },
      },
        el('option', { value: 'boarding_stay' }, 'Boarding Stay Clearance'),
        el('option', { value: 'interstate_travel' }, 'Interstate Travel Certificate')
      )
    ),
    el('label', { class: 'field' },
      el('span', {}, 'Stay / Travel Start Date'),
      el('input', { type: 'date', value: state.issueStart, onInput: (ev) => { state.issueStart = ev.target.value; } })
    ),
    el('label', { class: 'field' },
      el('span', {}, 'Stay / Travel End Date'),
      el('input', { type: 'date', value: state.issueEnd, onInput: (ev) => { state.issueEnd = ev.target.value; } })
    ),
    el('div', { class: 'actions' },
      el('button', {
        type: 'button',
        class: 'primary',
        onClick: () => runWrite(`Issue ${labelOf(state.issueType)}`, 'clovervet.clearance.issue', {
          pet_id: state.issuePetId,
          clearance_type: state.issueType,
          stay_start_at: `${state.issueStart}T12:00:00+00:00`,
          stay_end_at: `${state.issueEnd}T12:00:00+00:00`,
        }),
      }, 'Issue certificate')
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('article', {}, issueForm));
  } else if (selected.kind === 'clearance') {
    const c = selected.data;
    const eff = state.clearanceEff[c.id] || c.status;
    detailPane = el('section', { class: 'detail', 'aria-label': 'Clearance details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            onClick: async () => {
              const res = await callTool('clovervet.clearance.check', {
                pet_id: c.pet_id,
                clearance_type: c.clearance_type,
                stay_start_at: c.stay_start_at,
                stay_end_at: c.stay_end_at,
              });
              state.notice = res.eligible
                ? `${petName(c.pet_id)} is eligible for ${labelOf(c.clearance_type)}.`
                : `Not eligible: ${(res.reasons || []).map(labelOf).join('; ')}.`;
              state.noticeError = !res.eligible;
              render();
            },
          }, 'Re-check eligibility'),
          eff === 'issued'
            ? el('button', {
                type: 'button',
                onClick: () => runWrite('Revoke certificate', 'clovervet.clearance.revoke', { id: c.id, reason: 'Revoked in portal' }),
              }, 'Revoke certificate')
            : null,
          el('button', {
            type: 'button',
            class: 'primary',
            onClick: () => { state.showIssueClearance = !state.showIssueClearance; render(); },
          }, state.showIssueClearance ? 'Hide issue form' : 'New certificate')
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, labelOf(c.clearance_type)),
        el('h2', {}, `${petName(c.pet_id)} Health Certificate`),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(eff)),
          el('span', { class: 'tag' }, labelOf(c.clearance_type))
        ),
        metaRow('Pet', petName(c.pet_id)),
        metaRow('Certificate Status', labelOf(eff)),
        metaRow('Stay / Travel Window', `${formatDate(c.stay_start_at)} – ${formatDate(c.stay_end_at)}`),
        metaRow('Issued On', formatDate(c.issued_at)),
        metaRow('Valid Until', formatDate(c.valid_until)),
        c.notes ? metaRow('Clinical Notes', c.notes) : null,
        state.showIssueClearance ? issueForm : null
      )
    );
  } else if (selected.kind === 'vaccination') {
    const v = selected.data;
    detailPane = el('section', { class: 'detail', 'aria-label': 'Vaccination record details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            class: 'primary',
            onClick: () => { state.showIssueClearance = !state.showIssueClearance; render(); },
          }, state.showIssueClearance ? 'Hide issue form' : 'New certificate')
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `${petName(v.pet_id)} · Vaccination Ledger`),
        el('h2', {}, `${labelOf(v.vaccine_type)} Vaccination`),
        metaRow('Pet', petName(v.pet_id)),
        metaRow('Clinic Branch', branchName(v.clinic_branch_id)),
        metaRow('Administered On', formatDateTime(v.administered_at)),
        metaRow('Valid Until', formatDate(v.expires_at)),
        metaRow('Post-Vaccine Waiting Period', v.waiting_period_days ? `${v.waiting_period_days} days` : 'None'),
        v.lot_number ? metaRow('Vaccine Lot Number', v.lot_number) : null,
        state.showIssueClearance ? issueForm : null
      )
    );
  } else {
    const l = selected.data;
    detailPane = el('section', { class: 'detail', 'aria-label': 'Lab result details' },
      el('article', {},
        el('span', { class: 'kicker' }, `${petName(l.pet_id)} · Diagnostic Lab Result`),
        el('h2', {}, labelOf(l.panel_type)),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(l.status)),
          el('span', { class: 'tag' }, `Valid until ${formatDate(l.valid_until)}`)
        ),
        metaRow('Pet', petName(l.pet_id)),
        metaRow('Result', labelOf(l.status)),
        metaRow('Collected On', formatDateTime(l.collected_at)),
        metaRow('Valid Until', formatDate(l.valid_until)),
        l.note ? metaRow('Laboratory Note', l.note) : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderPrescriptionsView() {
  const items = state.prescriptions.filter((r) =>
    matchesQuery(`${r.medication_name} ${petName(r.pet_id)} ${(r.allergen_tags || []).map(labelOf).join(' ')}`)
  );
  const selected = items.find((r) => r.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Prescriptions list' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Prescriptions & Refills'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((r) => {
        const active = selected && selected.id === r.id;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = r.id; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, petName(r.pet_id)),
            el('time', {}, `${r.refills_remaining} refills left`)
          ),
          el('span', { class: 'record-title' }, r.medication_name),
          el('span', { class: 'record-subtitle' }, `Weight band: ${r.min_weight_kg}–${r.max_weight_kg} kg`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, r.refills_remaining > 0 ? 'Refillable' : 'No Refills Remaining'),
            ...(r.allergen_tags || []).map((a) => el('span', { class: 'tag' }, `Contains ${labelOf(a)}`))
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a prescription')));
  } else {
    const petRefills = state.refills.filter((rf) => rf.prescription_id === selected.id);
    const activeRefills = petRefills.filter((rf) => ['requested', 'vet_review'].includes(rf.status));
    detailPane = el('section', { class: 'detail', 'aria-label': 'Prescription details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            class: 'primary',
            onClick: () => runWrite(`Request refill for ${selected.medication_name}`, 'clovervet.prescription.request_refill', {
              prescription_id: selected.id,
              fulfillment_mode: state.refillMode,
              shipping_address: state.refillMode === 'home_delivery' ? state.refillAddress : '',
            }),
          }, state.refillMode === 'home_delivery' ? 'Request home delivery refill' : 'Request clinic pickup refill')
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, `${petName(selected.pet_id)} · Prescription`),
        el('h2', {}, selected.medication_name),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, `${selected.refills_remaining} refills remaining`),
          el('span', { class: 'tag' }, `${selected.min_weight_kg}–${selected.max_weight_kg} kg band`),
          ...(selected.allergen_tags || []).map((a) => el('span', { class: 'tag' }, `Contains ${labelOf(a)}`))
        ),
        metaRow('Pet', petName(selected.pet_id)),
        metaRow('Category', labelOf(selected.category)),
        metaRow('Refills Remaining', String(selected.refills_remaining)),
        metaRow('Approved Weight Band', `${selected.min_weight_kg}–${selected.max_weight_kg} kg`),
        metaRow('Heartworm Test Required', selected.requires_heartworm_test ? 'Yes (within 12 months)' : 'No'),
        metaRow('Expires', formatDate(selected.expires_at)),
        selected.instructions ? metaRow('Directions', selected.instructions) : null,
        el('div', { class: 'fields' },
          el('label', { class: 'field' },
            el('span', {}, 'Fulfillment Method'),
            el('select', {
              value: state.refillMode,
              onChange: (ev) => { state.refillMode = ev.target.value; render(); },
            },
              el('option', { value: 'clinic_pickup' }, 'Clinic Pickup'),
              el('option', { value: 'home_delivery' }, 'Home Delivery')
            )
          ),
          state.refillMode === 'home_delivery'
            ? el('label', { class: 'field' },
                el('span', {}, 'Shipping Address'),
                el('input', {
                  type: 'text',
                  value: state.refillAddress,
                  onInput: (ev) => { state.refillAddress = ev.target.value; },
                })
              )
            : null
        ),
        activeRefills.length
          ? el('div', { class: 'fields' },
              el('h3', {}, 'Manage Active Refill Request'),
              ...activeRefills.map((rf) =>
                el('div', { class: 'fields' },
                  metaRow('Current Request', `${labelOf(rf.fulfillment_mode)} · ${labelOf(rf.status)} (${formatDate(rf.created_at)})`),
                  el('label', { class: 'field' },
                    el('span', {}, 'Change Fulfillment Method'),
                    el('select', {
                      value: state.amendMode,
                      onChange: (ev) => { state.amendMode = ev.target.value; render(); },
                    },
                      el('option', { value: 'clinic_pickup' }, 'Clinic Pickup'),
                      el('option', { value: 'home_delivery' }, 'Home Delivery')
                    )
                  ),
                  el('label', { class: 'field' },
                    el('span', {}, 'Updated Note / Delivery Address'),
                    el('input', {
                      type: 'text',
                      value: state.amendMode === 'home_delivery' ? state.amendAddress : state.amendNote,
                      placeholder: state.amendMode === 'home_delivery' ? 'Shipping address' : 'Pickup note',
                      onInput: (ev) => {
                        if (state.amendMode === 'home_delivery') state.amendAddress = ev.target.value;
                        else state.amendNote = ev.target.value;
                      },
                    })
                  ),
                  el('div', { class: 'actions' },
                    el('button', {
                      type: 'button',
                      onClick: () => runWrite('Update refill request', 'clovervet.prescription.amend_refill', {
                        id: rf.id,
                        patch: state.amendMode === 'home_delivery'
                          ? { fulfillment_mode: 'home_delivery', shipping_address: state.amendAddress }
                          : { fulfillment_mode: 'clinic_pickup', notes: state.amendNote || 'Clinic pickup confirmed' },
                      }),
                    }, 'Amend refill'),
                    el('button', {
                      type: 'button',
                      onClick: () => runWrite('Cancel refill request', 'clovervet.prescription.cancel_refill', {
                        id: rf.id,
                        reason: 'Cancelled in portal',
                      }),
                    }, 'Cancel refill')
                  )
                )
              )
            )
          : null,
        petRefills.length
          ? el('div', { class: 'fields' },
              el('h3', {}, `Refill History (${petRefills.length})`),
              ...petRefills.map((rf) =>
                metaRow(
                  `${labelOf(rf.fulfillment_mode)} · ${labelOf(rf.status)}`,
                  `${formatDate(rf.created_at)}${rf.notes ? ` — ${rf.notes}` : ''}`
                )
              )
            )
          : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function render() {
  const root = document.getElementById('app');
  const navItems = [
    { id: 'pets', label: 'Pets', count: state.pets.length },
    { id: 'appointments', label: 'Appointments', count: state.appointments.length },
    { id: 'clearances', label: 'Vaccinations & Clearances', count: state.clearances.length + state.vaccinations.length + state.labResults.length },
    { id: 'prescriptions', label: 'Prescriptions & Refills', count: state.prescriptions.length },
  ];

  root.replaceChildren(
    el('div', { class: 'app-shell' },
      el('aside', { class: 'sidebar' },
        el('div', { class: 'brand' },
          el('span', { class: 'brand-mark', 'aria-hidden': 'true' }, 'C'),
          el('h1', {}, 'CloverVet')
        ),
        el('nav', { 'aria-label': 'CloverVet views' },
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
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            onClick: () => { state.includeInactive = !state.includeInactive; refreshAll(); },
          }, state.includeInactive ? 'Hide inactive pets' : 'Show inactive pets')
        ),
        el('div', { class: 'sidebar-foot' },
          el('div', {},
            el('strong', {}, 'Hannah Brooks'),
            el('small', {}, 'CloverVet Pet Portal')
          )
        )
      ),
      el('div', { class: 'app-main' },
        el('div', { class: 'toolbar' },
          el('input', {
            type: 'search',
            placeholder: 'Search pets, appointments, vaccines, labs, or prescriptions…',
            value: state.query,
            onInput: (ev) => { state.query = ev.target.value; render(); },
          }),
          el('button', { type: 'button', onClick: refreshAll }, 'Refresh')
        ),
        el('div', { id: 'status', role: 'status', 'data-error': state.noticeError ? 'true' : 'false' },
          state.notice || `${state.pets.length} pets loaded · ${state.appointments.filter((a) => a.status === 'scheduled').length} upcoming appointments`
        ),
        state.tab === 'pets' ? renderPetsView()
          : state.tab === 'appointments' ? renderAppointmentsView()
          : state.tab === 'clearances' ? renderClearancesView()
          : renderPrescriptionsView()
      )
    )
  );
}

authenticate().then(refreshAll).catch((e) => {
  document.getElementById('app').textContent = e.message;
});
