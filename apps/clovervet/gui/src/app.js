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
  pets: [],
  petDetails: {},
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
  approved: 'Approved',
  pending_vet_review: 'Pending Vet Review',
  denied: 'Denied',
  rabies: 'Rabies',
  dhpp: 'DHPP',
  bordetella: 'Bordetella',
  fvrcp: 'FVRCP',
  heartworm_antigen: 'Heartworm Antigen',
  pre_anesthetic_bloodwork: 'Pre-Anesthetic Bloodwork',
  cleared: 'Cleared',
  negative: 'Negative',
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
  const [pets, appts, slots, clrs, rxs] = await Promise.all([
    callTool('clovervet.pet.list', { include_inactive: state.includeInactive }),
    callTool('clovervet.appointment.list', {}),
    callTool('clovervet.slot.search', {}),
    callTool('clovervet.clearance.list', {}),
    callTool('clovervet.prescription.list', {}),
  ]);
  state.pets = pets.items || [];
  state.appointments = appts.items || [];
  state.slots = slots.items || [];
  state.clearances = clrs.items || [];
  state.clearanceEff = Object.fromEntries((clrs.effective_statuses || []).map((c) => [c.id, c.effective_status]));
  state.prescriptions = rxs.prescriptions || rxs.items || [];
  state.refills = rxs.refill_requests || [];

  const details = await Promise.all(state.pets.map((p) => callTool('clovervet.pet.get', { id: p.id })));
  state.petDetails = Object.fromEntries(state.pets.map((p, i) => [p.id, details[i]]));
  render();
}

async function runWrite(label, name, args) {
  const res = await callTool(name, { ...args, expected_version: state.version, request_id: reqId('gui') });
  if (res.status === 'committed') {
    state.notice = `${label} completed.`;
    state.noticeError = false;
  } else {
    state.notice = `${label} blocked (${res.code || res.status}): ${res.message || ''}`;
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
          onClick: () => { state.selectedId = p.id; render(); },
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
    const det = state.petDetails[selected.id] || {};
    const vaxes = det.vaccinations || [];
    const cardUrl = cardBlobUrl(selected.card_asset_id);
    const caretakers = (selected.authorized_caretakers || []).map((c) => `${personName(c.person_ref)} (${labelOf(c.scope)})`);
    const nextAppt = state.appointments.find((a) => a.pet_id === selected.id && a.status === 'scheduled');

    detailPane = el('section', { class: 'detail', 'aria-label': 'Pet profile details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            onClick: () => { state.tab = 'appointments'; state.selectedPetForSlot = selected.id; state.selectedId = null; render(); },
          }, `View ${selected.name}'s appointments`),
          el('button', {
            type: 'button',
            onClick: () => { state.tab = 'prescriptions'; state.selectedId = null; render(); },
          }, 'Refill prescriptions')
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
                el('small', {}, 'Prior-clinic scan is not materialized; structured vaccination ledger shown below.')
              )
            : null,
        metaRow('Primary Clinic', branchName(selected.primary_branch_id)),
        metaRow('Primary Veterinarian', vetName(selected.primary_vet_id)),
        metaRow('Microchip Number', selected.microchip_id || 'None on file'),
        metaRow('Allergies', (selected.allergies || []).length ? selected.allergies.map(labelOf).join(', ') : 'None recorded'),
        metaRow('Handling Preferences', (selected.handling_flags || []).length ? selected.handling_flags.map(labelOf).join(', ') : 'Standard Handling'),
        metaRow('Authorized Caretakers', caretakers.join(' · ') || 'Owner only'),
        metaRow('Annual Exam Valid Until', formatDate(selected.exam_valid_until)),
        metaRow('Next Appointment', nextAppt ? `${labelOf(nextAppt.visit_type)} · ${formatDateTime(nextAppt.starts_at)}` : 'No upcoming visit'),
        vaxes.length
          ? metaRow(
              'Vaccinations',
              el('div', { class: 'tags' },
                ...vaxes.map((v) =>
                  el('span', { class: 'tag' }, `${labelOf(v.vaccine_type)} · Exp ${formatDate(v.expires_at)}`)
                )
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
      return matchesQuery(`${petName(a.pet_id)} ${labelOf(a.visit_type)} ${branchName(a.branch_id)} ${vetName(a.vet_id)}`);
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
            onClick: () => { state.selectedId = item.id; render(); },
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
          onClick: () => { state.selectedId = item.id; render(); },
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
    detailPane = el('section', { class: 'detail', 'aria-label': 'Appointment details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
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
        a.notes ? metaRow('Visit Notes', a.notes) : null
      )
    );
  } else {
    const s = selected.data;
    const activePets = state.pets.filter((p) => p.status === 'active');
    const chosenPet = activePets.find((p) => p.id === state.selectedPetForSlot) || activePets[0];
    const visitType = (s.visit_types && s.visit_types[0]) || 'wellness_exam';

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
          ...(s.visit_types || []).map((vt) => el('span', { class: 'tag' }, labelOf(vt)))
        ),
        metaRow('Session Time', formatTimeRange(s.starts_at, s.ends_at)),
        metaRow('Supported Visits', (s.visit_types || []).map(labelOf).join(', ')),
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
              )
            )
          : null
      )
    );
  }
  return el('div', { class: 'workspace' }, listPane, detailPane);
}

function renderClearancesView() {
  const items = state.clearances.filter((c) => {
    const eff = state.clearanceEff[c.id] || c.status;
    return matchesQuery(`${petName(c.pet_id)} ${labelOf(c.clearance_type)} ${labelOf(eff)}`);
  });
  const selected = items.find((c) => c.id === state.selectedId) || items[0] || null;
  if (selected && state.selectedId !== selected.id) state.selectedId = selected.id;

  const listPane = el('section', { class: 'collection', 'aria-label': 'Health clearances list' },
    el('div', { class: 'collection-head' },
      el('h2', { class: 'section-title' }, 'Health Clearances'),
      el('span', { class: 'collection-count' }, String(items.length))
    ),
    el('div', { id: 'records' },
      items.map((c) => {
        const eff = state.clearanceEff[c.id] || c.status;
        const active = selected && selected.id === c.id;
        return el('button', {
          class: 'record',
          type: 'button',
          'aria-pressed': active ? 'true' : 'false',
          onClick: () => { state.selectedId = c.id; render(); },
        },
          el('div', { class: 'row-top' },
            el('strong', {}, petName(c.pet_id)),
            el('time', {}, formatDate(c.issued_at))
          ),
          el('span', { class: 'record-title' }, labelOf(c.clearance_type)),
          el('span', { class: 'record-subtitle' }, `Travel / Stay: ${formatDate(c.stay_start_at)} – ${formatDate(c.stay_end_at)}`),
          el('div', { class: 'row-bottom' },
            el('span', { class: 'tag' }, labelOf(eff)),
            el('span', { class: 'tag' }, `Valid until ${formatDate(c.valid_until)}`)
          )
        );
      })
    )
  );

  let detailPane;
  if (!selected) {
    detailPane = el('section', { class: 'detail' }, el('div', { class: 'empty' }, el('h3', {}, 'Select a clearance certificate')));
  } else {
    const eff = state.clearanceEff[selected.id] || selected.status;
    detailPane = el('section', { class: 'detail', 'aria-label': 'Clearance details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            onClick: async () => {
              const res = await callTool('clovervet.clearance.check', {
                pet_id: selected.pet_id,
                clearance_type: selected.clearance_type,
                stay_start_at: selected.stay_start_at,
                stay_end_at: selected.stay_end_at,
              });
              state.notice = res.eligible
                ? `${petName(selected.pet_id)} is eligible for ${labelOf(selected.clearance_type)}.`
                : `Not eligible: ${(res.reasons || []).map(labelOf).join(', ')}`;
              state.noticeError = !res.eligible;
              render();
            },
          }, 'Re-check eligibility')
        )
      ),
      el('article', {},
        el('span', { class: 'kicker' }, labelOf(selected.clearance_type)),
        el('h2', {}, `${petName(selected.pet_id)} Health Certificate`),
        el('div', { class: 'tags' },
          el('span', { class: 'tag' }, labelOf(eff)),
          el('span', { class: 'tag' }, labelOf(selected.clearance_type))
        ),
        metaRow('Pet', petName(selected.pet_id)),
        metaRow('Certificate Status', labelOf(eff)),
        metaRow('Stay / Travel Window', `${formatDate(selected.stay_start_at)} – ${formatDate(selected.stay_end_at)}`),
        metaRow('Issued On', formatDate(selected.issued_at)),
        metaRow('Valid Until', formatDate(selected.valid_until)),
        selected.notes ? metaRow('Clinical Notes', selected.notes) : null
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
    detailPane = el('section', { class: 'detail', 'aria-label': 'Prescription details' },
      el('div', { class: 'detail-actions' },
        el('div', { class: 'actions' },
          el('button', {
            type: 'button',
            class: 'primary',
            onClick: () => runWrite(`Request refill for ${selected.medication_name}`, 'clovervet.prescription.request_refill', {
              prescription_id: selected.id,
              fulfillment_mode: 'clinic_pickup',
            }),
          }, 'Request clinic pickup refill')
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
        petRefills.length
          ? metaRow(
              'Recent Refill Requests',
              el('div', { class: 'tags' },
                ...petRefills.map((rf) =>
                  el('span', { class: 'tag' }, `${labelOf(rf.fulfillment_mode)} · ${labelOf(rf.status)} (${formatDate(rf.created_at)})`)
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
    { id: 'clearances', label: 'Vaccinations & Clearances', count: state.clearances.length },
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
            placeholder: 'Search pets, appointments, clearances, or prescriptions…',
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
