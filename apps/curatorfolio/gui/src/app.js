'use strict';

// CuratorFolio independent art museum companion Web GUI (pale.web v1).
// Invokes ONLY Agent MCP bridge (/api/call with CSRF); zero Infra controls.
// All 60 CC0 artwork detail images are served as local static GUI files under
// /assets/artworks/<object_id>.jpg honoring strict same-origin CSP.

const root = document.getElementById('app');
let csrfToken = '';
let reqSeq = 1;
const nextReq = (tag) => `web-cf-${String(tag).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}-${reqSeq++}`;

const state = {
  tab: 'overview',
  version: null,
  virtualToday: '2026-11-08',
  statusText: 'Ready',
  statusKind: '',
  artworks: [],
  selectedArtwork: null,
  galleries: [],
  siteStatus: null,
  exhibitions: [],
  membership: null,
  membershipHistory: [],
  tickets: [],
  previews: [],
  itineraries: [],
  studies: [],
  filters: {
    query: '',
    department: '',
    view_status: '',
  },
  ticketForm: {
    venue: 'fifth_avenue',
    visitDate: '2026-11-14',
    windowSlot: '10:00-11:00',
    category: 'adult',
    qty: '1',
    pwywDollars: '15',
  },
  totalArtworks: 60,
  confirmModal: null,
};

function fmtDateHuman(ymd) {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return String(ymd || '');
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function humanCategory(cat) {
  const map = {
    adult: 'Adult',
    senior_65_plus: 'Senior 65+',
    disability: 'Disability',
    student_out_of_state: 'Out-of-State Student',
    ny_resident_pwyw: 'NY Resident PWYW',
    child_under_12: 'Child (12 & Under)',
    member: 'Member',
  };
  return map[cat] || String(cat || '').replace(/_/g, ' ');
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'value') node.value = String(v);
    else if (k === 'checked') node.checked = Boolean(v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const ch of children.flat(Infinity)) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.appendChild(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
  }
  return node;
}

function fmtMoney(cents) {
  return `$${((Number(cents) || 0) / 100).toFixed(2)}`;
}

function setStatus(msg, kind = '') {
  state.statusText = msg;
  state.statusKind = kind;
  render();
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

async function apiCall(name, args = {}) {
  const resp = await fetch('/api/call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Pale-CSRF': csrfToken },
    body: JSON.stringify({ name, arguments: args }),
  });
  const body = await resp.json();
  if (!resp.ok || body.error) throw new Error(body.error || body.message || `HTTP ${resp.status}`);
  const res = body.result || body;
  if (res && res.version) state.version = res.version;
  if (res && res.applied === false && res.status && res.status !== 'ok' && res.status !== 'committed') {
    throw new Error(`${res.status}: ${res.message || 'Operation rejected'}`);
  }
  return res;
}

async function writeCall(name, args, tag) {
  if (!state.version) await refreshAll();
  return apiCall(name, {
    expected_version: state.version,
    request_id: nextReq(tag || name),
    ...args,
  });
}

function openConfirmGuard(title, message, onConfirm) {
  const armedAt = Date.now() + 450;
  state.confirmModal = { title, message, armedAt, ready: false, onConfirm };
  render();
  setTimeout(() => {
    if (state.confirmModal && state.confirmModal.armedAt === armedAt) {
      state.confirmModal.ready = true;
      render();
    }
  }, 470);
}

async function loadArtworks() {
  const args = { limit: 60 };
  if (state.filters.query.trim()) args.query = state.filters.query.trim();
  if (state.filters.department) args.department = state.filters.department;
  if (state.filters.view_status) args.view_status = state.filters.view_status;
  const res = await apiCall('curatorfolio.artwork.search', args);
  state.artworks = res.items || [];
  if (!state.filters.query.trim() && !state.filters.department && !state.filters.view_status) {
    state.totalArtworks = state.artworks.length;
  }
  if (!state.selectedArtwork && state.artworks.length > 0) {
    state.selectedArtwork = state.artworks.find((a) => a.object_id === 436535) || state.artworks[0];
  }
}

async function refreshAll() {
  const [gal, exh, mem, tkt, prv, itn, sty] = await Promise.all([
    apiCall('curatorfolio.gallery.status', {}),
    apiCall('curatorfolio.exhibition.list', {}),
    apiCall('curatorfolio.membership.get', {}),
    apiCall('curatorfolio.ticket.list', {}),
    apiCall('curatorfolio.preview.list', {}),
    apiCall('curatorfolio.itinerary.list', {}),
    apiCall('curatorfolio.study.list', {}),
  ]);
  state.galleries = gal.items || [];
  state.siteStatus = gal.site_status || null;
  state.exhibitions = exh.items || [];
  state.membership = mem.current_membership || null;
  state.membershipHistory = mem.history || [];
  state.tickets = tkt.items || [];
  state.previews = prv.items || [];
  state.itineraries = itn.items || [];
  state.studies = sty.items || [];
  if (mem.virtual_today) state.virtualToday = mem.virtual_today;
  await loadArtworks();
  render();
}

function renderOverviewTab() {
  const closedGals = state.galleries.filter((g) => g.status === 'closed');
  return el('div', {},
    el('section', { class: 'cf-card' },
      el('h3', {}, 'Dual-Venue Hours, Admission & Closure Policy'),
      el('div', { class: 'cf-meta', style: 'margin-bottom:10px' },
        el('span', { class: 'cf-badge ok' }, 'Fifth Avenue & The Cloisters: Same-Day Admission'),
        el('span', { class: 'cf-badge err' }, 'Closed Wednesdays, Thanksgiving, Dec 25, Jan 1 & First Monday in May (Fifth Ave)')
      ),
      el('p', { style: 'font-size:13px;line-height:1.5;color:#44403c' },
        'General admission: Adult $30, Senior (65+) $22, Disability $22 (Care Partner free), Out-of-State Student $17, Children 12 and under free, Members free. NY State residents and NY students may pay what they wish online with a NY billing ZIP. New Jersey and Connecticut students are eligible for Pay-What-You-Wish in person only.'
      ),
      el('div', { class: 'cf-note-box' },
        'Ticketing Policy: Confirmed admission tickets are non-refundable, non-transferable, and non-exchangeable.'
      ),
      closedGals.length > 0
        ? el('div', { class: 'cf-note-box', id: 'cf-closed-galleries-banner' },
            `Active Gallery Closures: ${closedGals.map((g) => `Gallery ${g.gallery_number} (${g.reason || 'Closed'}, reopens ${g.reopen_date || 'TBD'})`).join(' | ')}`
          )
        : el('div', { class: 'cf-meta' }, `All ${state.galleries.length} tracked galleries are currently open.`)
    ),
    el('section', { class: 'cf-card' },
      el('h3', {}, 'Featured CC0 Collection Highlights'),
      el('div', { class: 'cf-grid' },
        ...state.artworks.filter((a) => [436535, 435809, 437879, 11417, 335537, 336228].includes(a.object_id)).map((a) =>
          el('article', { class: 'cf-art-card' },
            el('img', { class: 'cf-art-thumb', src: a.image_path, alt: `${a.title} by ${a.artist} (CC0)` }),
            el('div', { class: 'cf-art-body' },
              el('h4', { class: 'cf-art-title' }, a.title),
              el('div', { class: 'cf-meta' }, el('span', {}, a.artist), el('span', {}, a.gallery_number ? `Gallery ${a.gallery_number}` : 'Off View')),
              el('span', { class: `cf-badge ${a.effective_view_status === 'on_view' ? 'ok' : 'warn'}` }, a.effective_view_status.replace('_', ' '))
            )
          )
        )
      )
    )
  );
}

function renderCollectionTab() {
  const depts = [...new Set(state.artworks.map((a) => a.department))].sort();
  const filterCard = el('section', { class: 'cf-card' },
    el('h3', {}, 'CC0 Open Access Collection Browser (60 Artworks)'),
    el('div', { class: 'cf-row' },
      el('div', { class: 'cf-field' },
        el('label', {}, 'Search Title, Artist, or Object ID'),
        el('input', {
          id: 'cf-art-q', class: 'cf-input', value: state.filters.query, placeholder: 'e.g. Van Gogh, 335537, Gallery 822',
          onInput: (e) => { state.filters.query = e.target.value; },
        })
      ),
      el('div', { class: 'cf-field' },
        el('label', {}, 'Department'),
        el('select', {
          id: 'cf-art-dept', class: 'cf-select',
          onChange: (e) => { state.filters.department = e.target.value; },
        },
          el('option', { value: '' }, 'All departments'),
          ...depts.map((d) => el('option', { value: d, selected: state.filters.department === d }, d))
        )
      ),
      el('div', { class: 'cf-field', style: 'max-width:160px' },
        el('label', {}, 'View Status'),
        el('select', {
          id: 'cf-art-status', class: 'cf-select',
          onChange: (e) => { state.filters.view_status = e.target.value; },
        },
          el('option', { value: '' }, 'Any status'),
          el('option', { value: 'on_view', selected: state.filters.view_status === 'on_view' }, 'On View'),
          el('option', { value: 'off_view', selected: state.filters.view_status === 'off_view' }, 'Off View'),
          el('option', { value: 'on_loan', selected: state.filters.view_status === 'on_loan' }, 'On Loan')
        )
      ),
      el('button', {
        id: 'cf-art-search-btn', class: 'cf-btn',
        onClick: async () => {
          await loadArtworks();
          setStatus(`Showing ${state.artworks.length} CC0 artworks.`, 'ok');
        },
      }, 'Filter')
    )
  );

  const gridPane = el('div', { class: 'cf-card' },
    el('h3', {}, `Artworks (${state.artworks.length})`),
    el('div', { class: 'cf-grid', id: 'cf-artwork-grid' },
      ...state.artworks.map((a) => el('article', { class: 'cf-art-card', 'data-object': a.object_id },
        el('img', { class: 'cf-art-thumb', src: a.image_path, alt: `${a.title} by ${a.artist} (CC0)` }),
        el('div', { class: 'cf-art-body' },
          el('h4', { class: 'cf-art-title' }, `${a.object_id}: ${a.title}`),
          el('div', { class: 'cf-meta' }, el('span', {}, a.artist), el('span', {}, a.department)),
          el('div', { class: 'cf-meta' },
            el('span', { class: `cf-badge ${a.effective_view_status === 'on_view' ? 'ok' : a.effective_view_status === 'on_loan' ? 'err' : 'warn'}` }, a.effective_view_status.replace('_', ' ')),
            a.gallery_number ? el('span', {}, `Gal. ${a.gallery_number}`) : null
          ),
          el('div', { class: 'cf-actions' },
            el('button', {
              class: 'cf-btn secondary',
              onClick: () => { state.selectedArtwork = a; render(); },
            }, 'Inspect Detail')
          )
        )
      ))
    )
  );

  const sel = state.selectedArtwork;
  const detailPane = sel
    ? el('aside', { class: 'cf-card', id: 'cf-artwork-detail' },
        el('h3', {}, `Object ${sel.object_id}`),
        el('img', { class: 'cf-detail-img', src: sel.image_path, alt: `${sel.title} detail image (CC0)` }),
        el('h4', { class: 'cf-art-title', style: 'font-size:15px;margin-bottom:6px' }, sel.title),
        el('div', { class: 'cf-meta' },
          el('span', {}, `Artist: ${sel.artist}`),
          el('span', {}, `Date: ${sel.object_date}`),
          el('span', {}, `Department: ${sel.department}`),
          el('span', {}, `Accession: ${sel.accession_number || 'N/A'}`)
        ),
        sel.medium ? el('p', { style: 'font-size:12px;color:#57534e' }, `Medium: ${sel.medium}`) : null,
        el('div', { class: 'cf-note-box' },
          sel.gallery_closure_reason
            ? `Gallery ${sel.gallery_number} CLOSED: ${sel.gallery_closure_reason}`
            : sel.effective_view_status === 'on_view'
              ? `On view in Gallery ${sel.gallery_number} (${sel.venue === 'cloisters' ? 'The Cloisters' : 'Fifth Avenue'}).`
              : `Currently ${sel.effective_view_status.replace('_', ' ')}. Eligible for Drawings & Prints Study Room viewing if not on external loan.`
        )
      )
    : el('aside', { class: 'cf-card' }, el('p', {}, 'Select an artwork to inspect high-resolution detail.'));

  return el('div', {}, filterCard, el('div', { class: 'cf-two-col' }, gridPane, detailPane));
}

function renderExhibitionsTab() {
  return el('div', {},
    el('section', { class: 'cf-card' },
      el('h3', {}, `2025 to 2026 Exhibitions & Member Previews (${state.exhibitions.length})`),
      el('div', { class: 'cf-list', id: 'cf-exhibition-list' },
        ...state.exhibitions.map((e) => el('article', { class: 'cf-item', 'data-exh': e.exhibition_id },
          el('div', { class: 'cf-item-head' },
            el('h4', { class: 'cf-art-title', style: 'font-size:14px' }, `${e.title}`),
            el('span', { class: `cf-badge ${e.derived_status === 'current' ? 'ok' : e.derived_status === 'upcoming' ? 'warn' : 'muted'}` }, `${e.derived_status} · ${e.venue === 'cloisters' ? 'The Cloisters' : 'Fifth Avenue'}`)
          ),
          el('div', { class: 'cf-meta' },
            el('span', {}, `${e.start_date} to ${e.end_date}`),
            el('span', {}, e.description)
          ),
          (e.member_preview_slots || []).length > 0
            ? el('div', { class: 'cf-actions' },
                ...e.member_preview_slots.map((sl) => el('button', {
                  class: 'cf-btn secondary',
                  'data-reserve-slot': sl.slot_id,
                  onClick: async () => {
                    try {
                      const r = await writeCall('curatorfolio.preview.reserve', {
                        exhibition_id: e.exhibition_id,
                        slot_id: sl.slot_id,
                        guest_count: 1,
                      }, 'prv-res');
                      await refreshAll();
                      setStatus(`Reserved Member Preview ${r.reservation_id} (${sl.date} ${sl.start_time}).`, 'ok');
                    } catch (err) { setStatus(err.message, 'err'); }
                  },
                }, `Reserve ${sl.date} ${sl.start_time} (${sl.remaining_spots} spots)`))
              )
            : null
        ))
      )
    ),
    el('section', { class: 'cf-card' },
      el('h3', {}, `My Member Preview Reservations (${state.previews.length})`),
      el('div', { class: 'cf-list', id: 'cf-preview-list' },
        ...state.previews.map((p) => el('article', { class: 'cf-item', 'data-prv': p.reservation_id },
          el('div', { class: 'cf-item-head' },
            el('h4', { class: 'cf-art-title' }, `${p.reservation_id} · ${p.exhibition_title || p.exhibition_id}`),
            el('span', { class: `cf-badge ${p.derived_status === 'confirmed' ? 'ok' : 'muted'}` }, p.derived_status)
          ),
          el('div', { class: 'cf-meta' }, el('span', {}, `${p.date} ${p.start_time}-${p.end_time}`), el('span', {}, `Guests: ${p.guest_count}`)),
          p.derived_status === 'confirmed' ? el('div', { class: 'cf-actions' },
            el('button', {
              class: 'cf-btn danger',
              onClick: () => openConfirmGuard('Cancel Preview Reservation', `Cancel reservation ${p.reservation_id}?`, async () => {
                await writeCall('curatorfolio.preview.cancel', { reservation_id: p.reservation_id }, 'prv-cancel');
                await refreshAll();
                setStatus(`Cancelled preview reservation ${p.reservation_id}.`, 'ok');
              }),
            }, 'Cancel Reservation')
          ) : null
        ))
      )
    )
  );
}

function renderTicketsTab() {
  const f = state.ticketForm;
  const isPwyw = f.category === 'ny_resident_pwyw';
  const venueLabel = (v) => (v === 'cloisters' ? 'The Cloisters' : 'Fifth Avenue');
  const sortedTickets = [...state.tickets].sort((a, b) => {
    const da = a.derived_status === 'confirmed' ? 0 : 1;
    const db = b.derived_status === 'confirmed' ? 0 : 1;
    if (da !== db) return da - db;
    return String(b.created_at || b.ticket_id || '').localeCompare(String(a.created_at || a.ticket_id || ''));
  });

  const bookCard = el('section', { class: 'cf-card' },
    el('h3', {}, 'Book Timed Admission Ticket'),
    el('div', { class: 'cf-note-box' },
      'Non-Refundable Policy: Admission tickets cannot be refunded, exchanged, or transferred after purchase. NY State residents and NY students may use Pay-What-You-Wish online; NJ and CT students are Pay-What-You-Wish in person only.'
    ),
    el('div', { class: 'cf-row' },
      el('div', { class: 'cf-field' },
        el('label', {}, 'Venue'),
        el('select', { id: 'cf-tkt-venue', class: 'cf-select', value: f.venue, onChange: (e) => { f.venue = e.target.value; } },
          el('option', { value: 'fifth_avenue', selected: f.venue === 'fifth_avenue' }, 'Fifth Avenue'),
          el('option', { value: 'cloisters', selected: f.venue === 'cloisters' }, 'The Cloisters')
        )
      ),
      el('div', { class: 'cf-field' },
        el('label', {}, 'Visit Date'),
        el('input', { id: 'cf-tkt-date', class: 'cf-input', value: f.visitDate, onInput: (e) => { f.visitDate = e.target.value; } })
      ),
      el('div', { class: 'cf-field' },
        el('label', {}, 'Category'),
        el('select', { id: 'cf-tkt-cat', class: 'cf-select', value: f.category, onChange: (e) => { f.category = e.target.value; render(); } },
          el('option', { value: 'adult', selected: f.category === 'adult' }, 'Adult ($30)'),
          el('option', { value: 'senior_65_plus', selected: f.category === 'senior_65_plus' }, 'Senior 65+ ($22)'),
          el('option', { value: 'student_out_of_state', selected: f.category === 'student_out_of_state' }, 'Out-of-State Student ($17)'),
          el('option', { value: 'ny_resident_pwyw', selected: f.category === 'ny_resident_pwyw' }, 'NY Resident Pay-What-You-Wish'),
          el('option', { value: 'member', selected: f.category === 'member' }, 'Active Member ($0)')
        )
      ),
      isPwyw ? el('div', { class: 'cf-field', style: 'max-width:120px' },
        el('label', {}, 'PWYW ($)'),
        el('input', { id: 'cf-tkt-pwyw', class: 'cf-input', value: f.pwywDollars, onInput: (e) => { f.pwywDollars = e.target.value; } })
      ) : null,
      el('button', {
        id: 'cf-tkt-book-btn', class: 'cf-btn',
        onClick: () => openConfirmGuard(
          'Confirm Non-Refundable Admission Purchase',
          `Book ${humanCategory(f.category)} admission for ${fmtDateHuman(f.visitDate)} at ${venueLabel(f.venue)}? Admission tickets are non-refundable and non-exchangeable.`,
          async () => {
            const vItem = { category: f.category, quantity: Number(f.qty) || 1 };
            if (f.category === 'ny_resident_pwyw') vItem.pwyw_cents = Math.round(Number(f.pwywDollars || 15) * 100);
            const r = await writeCall('curatorfolio.ticket.book', {
              venue: f.venue, visit_date: f.visitDate, arrival_window: f.windowSlot, visitors: [vItem],
            }, 'tkt-book');
            await refreshAll();
            setStatus(`Booked non-refundable ticket ${r.ticket_id} (${fmtMoney(r.total_cents)}).`, 'ok');
          }
        ),
      }, 'Book Admission')
    )
  );

  const listCard = el('section', { class: 'cf-card' },
    el('h3', {}, `My Timed Admission Orders (${state.tickets.length})`),
    el('div', { class: 'cf-list', id: 'cf-ticket-list' },
      ...sortedTickets.slice(0, 12).map((t) => el('article', { class: 'cf-item', 'data-ticket': t.ticket_id },
        el('div', { class: 'cf-item-head' },
          el('h4', { class: 'cf-art-title' }, `${fmtDateHuman(t.visit_date)} · ${t.arrival_window} (${t.ticket_id})`),
          el('span', { class: `cf-badge ${t.derived_status === 'confirmed' ? 'ok' : 'muted'}` }, `${t.derived_status} · ${fmtMoney(t.total_cents)}`)
        ),
        el('div', { class: 'cf-meta' },
          el('span', {}, t.venue === 'cloisters' ? 'The Cloisters (includes Fifth Ave)' : 'Fifth Avenue (includes Cloisters)'),
          el('span', {}, (t.visitors || []).map((v) => `${v.quantity}x ${humanCategory(v.category)}`).join(', '))
        ),
        el('div', { class: 'cf-actions' },
          el('button', {
            class: 'cf-btn secondary',
            disabled: true,
            title: t.refund_policy_note,
            'data-refund-disabled': t.ticket_id,
          }, 'Refund / Exchange (Not Permitted)'),
          el('span', { class: 'cf-meta' }, t.refund_policy_note)
        )
      ))
    )
  );

  return el('div', {}, bookCard, listCard);
}

function renderMembershipTab() {
  const m = state.membership;
  return el('section', { class: 'cf-card' },
    el('h3', {}, 'Museum Membership & Auto-Renew'),
    el('div', { class: 'cf-note-box' },
      'Rate Schedule Note: Historical 2025 invoices reflect archived $110 Individual / $210 Dual rates. Active 2026 enrollments and renewals starting January 1, 2026 reflect the current published schedule ($90 Global outside 200 mi, $120 Individual, $220 Dual, $230 Family, $600 Enthusiast).'
    ),
    m ? el('div', { class: 'cf-item', id: 'cf-membership-card' },
      el('div', { class: 'cf-item-head' },
        el('h4', { class: 'cf-art-title', style: 'font-size:15px' }, `${m.membership_id} · ${m.tier.toUpperCase()} Membership`),
        el('span', { class: `cf-badge ${m.derived_status === 'active' ? 'ok' : 'err'}` }, m.derived_status)
      ),
      el('div', { class: 'cf-meta' },
        el('span', {}, `Annual Fee: ${fmtMoney(m.annual_fee_cents)}`),
        el('span', {}, `Guest Allowance: ${m.guest_allowance} guest(s)`),
        el('span', {}, `Expires: ${m.expires_on}`),
        el('span', {}, `Auto-Renew: ${m.auto_renew ? 'Enabled' : 'Disabled'}`)
      ),
      el('div', { class: 'cf-actions' },
        el('button', {
          id: 'cf-autorenew-btn', class: 'cf-btn secondary',
          onClick: async () => {
            try {
              const r = await writeCall('curatorfolio.membership.set_autorenew', { auto_renew: !m.auto_renew }, 'mem-ar');
              await refreshAll();
              setStatus(`Membership auto-renew set to ${r.auto_renew}.`, 'ok');
            } catch (err) { setStatus(err.message, 'err'); }
          },
        }, m.auto_renew ? 'Disable Auto-Renew' : 'Enable Auto-Renew'),
        m.tier === 'individual' ? el('button', {
          id: 'cf-upgrade-dual-btn', class: 'cf-btn',
          onClick: () => openConfirmGuard(
            'Upgrade to Dual Membership',
            'Upgrade from Individual ($120, 1 guest) to Dual ($220, 2 guests) for a prorated difference of $100.00?',
            async () => {
              const r = await writeCall('curatorfolio.membership.enroll_or_upgrade', { tier: 'dual', auto_renew: true }, 'mem-upg');
              await refreshAll();
              setStatus(`Upgraded membership to ${r.tier} (${r.membership_id}, charged ${fmtMoney(r.charged_cents)}).`, 'ok');
            }
          ),
        }, 'Upgrade to Dual ($220 · 2 Guests)') : null
      )
    ) : el('p', {}, 'No active membership.')
  );
}

function renderWorkspaceTab() {
  let studyDate = '2026-11-24';
  let studyPurpose = 'Compare ink stroke technique on Van Gogh 335537 and Durer 336228.';

  const itnCard = el('section', { class: 'cf-card' },
    el('h3', {}, `My Gallery Itineraries (${state.itineraries.length})`),
    el('div', { class: 'cf-list', id: 'cf-itinerary-list' },
      ...state.itineraries.map((it) => el('article', { class: 'cf-item', 'data-itn': it.itinerary_id },
        el('div', { class: 'cf-item-head' },
          el('h4', { class: 'cf-art-title' }, `${it.itinerary_id}: ${it.name}`),
          el('span', { class: `cf-badge ${it.status === 'archived' ? 'muted' : it.has_closed_or_loaned_stops ? 'err' : 'ok'}` },
            it.has_closed_or_loaned_stops ? `${it.status} · Closure Alert` : it.status
          )
        ),
        el('div', { class: 'cf-meta' },
          el('span', {}, `Stops: ${(it.object_ids || []).join(', ')}`),
          it.notes ? el('span', {}, it.notes) : null
        ),
        (it.flagged_closures || []).length > 0
          ? el('div', { class: 'cf-note-box' },
              `Flagged Closure: ${it.flagged_closures.map((f) => `Object ${f.object_id} (Gal ${f.gallery_number || 'N/A'}): ${f.reason}`).join(' | ')}`
            )
          : null,
        it.status !== 'archived' ? el('div', { class: 'cf-actions' },
          el('button', {
            class: 'cf-btn danger',
            'data-archive-itn': it.itinerary_id,
            onClick: () => openConfirmGuard('Archive Itinerary', `Archive itinerary ${it.itinerary_id} (${it.name})? Archived itineraries are read-only.`, async () => {
              await writeCall('curatorfolio.itinerary.archive', { itinerary_id: it.itinerary_id }, 'itn-arch');
              await refreshAll();
              setStatus(`Archived itinerary ${it.itinerary_id}.`, 'ok');
            }),
          }, 'Archive Itinerary')
        ) : null
      ))
    )
  );

  const studyCard = el('section', { class: 'cf-card' },
    el('h3', {}, 'Drawings & Prints Study Room Appointments'),
    el('div', { class: 'cf-note-box' },
      'Published Study Room Policy: Open Monday, Tuesday, Thursday, and Friday; closed Wednesdays, weekends, holidays, and August. Minimum 14 calendar days advance notice required (max 5 objects per request).'
    ),
    el('div', { class: 'cf-row', style: 'margin-bottom:14px' },
      el('div', { class: 'cf-field', style: 'max-width:170px' },
        el('label', {}, 'Visit Date (>= 14 days)'),
        el('input', { id: 'cf-study-date', class: 'cf-input', value: studyDate, onInput: (e) => { studyDate = e.target.value; } })
      ),
      el('div', { class: 'cf-field' },
        el('label', {}, 'Research Purpose (Objects 335537 & 336228)'),
        el('input', { id: 'cf-study-purpose', class: 'cf-input', value: studyPurpose, onInput: (e) => { studyPurpose = e.target.value; } })
      ),
      el('button', {
        id: 'cf-study-request-btn', class: 'cf-btn',
        onClick: async () => {
          try {
            const r = await writeCall('curatorfolio.study.request', {
              visit_date: studyDate,
              time_slot: '14:00-15:30',
              object_ids: [335537, 336228],
              research_purpose: studyPurpose,
            }, 'study-req');
            await refreshAll();
            setStatus(`Requested Study Room appointment ${r.appointment_id} for ${studyDate}.`, 'ok');
          } catch (err) { setStatus(err.message, 'err'); }
        },
      }, 'Request Study Room (335537 & 336228)')
    ),
    el('div', { class: 'cf-list', id: 'cf-study-list' },
      ...state.studies.map((s) => el('article', { class: 'cf-item', 'data-study': s.appointment_id },
        el('div', { class: 'cf-item-head' },
          el('h4', { class: 'cf-art-title' }, `${s.appointment_id} · ${s.visit_date} (${s.time_slot})`),
          el('span', { class: `cf-badge ${s.derived_status === 'approved' || s.derived_status === 'completed' ? 'ok' : s.derived_status === 'requested' ? 'warn' : 'muted'}` }, s.derived_status)
        ),
        el('div', { class: 'cf-meta' },
          el('span', {}, `Objects: ${(s.object_ids || []).join(', ')}`),
          s.room_assignment ? el('span', {}, `Room: ${s.room_assignment}`) : null,
          s.decision_note ? el('span', {}, `Note: ${s.decision_note}`) : null
        )
      ))
    )
  );

  return el('div', {}, itnCard, studyCard);
}

function render() {
  root.innerHTML = '';
  const tabs = [
    ['overview', 'Overview & Hours'],
    ['collection', 'CC0 Collection'],
    ['exhibitions', 'Exhibitions & Previews'],
    ['tickets', 'Timed Tickets'],
    ['membership', 'Membership'],
    ['workspace', 'Itineraries & Study Room'],
  ];

  const hero = el('section', { class: 'cf-hero' },
    el('div', {},
      el('h2', {}, 'Art Museum Visitor, Membership & Study Room Workspace'),
      el('p', {}, 'Browse 60 real CC0 public-domain artworks with detail photographs, monitor gallery closures and dual-venue schedules, manage memberships and Member Previews, and schedule Drawings and Prints Study Room viewings.'),
      el('div', { class: 'cf-metrics' },
        el('div', { class: 'cf-metric' }, el('div', { class: 'cf-metric-num' }, state.totalArtworks), el('div', { class: 'cf-metric-lbl' }, 'CC0 Artworks')),
        el('div', { class: 'cf-metric' }, el('div', { class: 'cf-metric-num' }, state.exhibitions.length), el('div', { class: 'cf-metric-lbl' }, 'Exhibitions')),
        el('div', { class: 'cf-metric' }, el('div', { class: 'cf-metric-num' }, state.membership ? state.membership.tier.toUpperCase() : 'NONE'), el('div', { class: 'cf-metric-lbl' }, 'Membership')),
        el('div', { class: 'cf-metric' }, el('div', { class: 'cf-metric-num' }, state.studies.length), el('div', { class: 'cf-metric-lbl' }, 'Study Requests'))
      )
    ),
    el('div', {},
      el('img', { class: 'cf-hero-img', src: '/assets/venues/met-central-park.jpg', alt: 'Metropolitan Museum of Art exterior view from Central Park by Hugo Schneider, CC BY-SA 2.0' }),
      el('div', { class: 'cf-cap' }, 'Metropolitan Museum of Art from Central Park (Photo: Hugo Schneider, CC BY-SA 2.0)')
    )
  );

  let view;
  if (state.tab === 'collection') view = renderCollectionTab();
  else if (state.tab === 'exhibitions') view = renderExhibitionsTab();
  else if (state.tab === 'tickets') view = renderTicketsTab();
  else if (state.tab === 'membership') view = renderMembershipTab();
  else if (state.tab === 'workspace') view = renderWorkspaceTab();
  else view = renderOverviewTab();

  root.appendChild(el('div', { class: 'cf-shell' },
    el('div', { class: 'cf-topbar' },
      el('span', {}, 'Fifth Avenue & The Cloisters · New York'),
      el('span', {}, `${fmtDateHuman(state.virtualToday)} · Eastern Time`)
    ),
    el('header', { class: 'cf-header' },
      el('div', { class: 'cf-header-inner' },
        el('div', { class: 'cf-brand' },
          el('img', { class: 'cf-logo', src: '/assets/ui/logo.png', alt: 'CuratorFolio icon' }),
          el('div', {},
            el('h1', { class: 'cf-title' }, 'CuratorFolio'),
            el('p', { class: 'cf-subtitle' }, 'Art Museum Visitor, Collection & Study Room Portal')
          )
        ),
        el('nav', { class: 'cf-nav', 'aria-label': 'Primary Navigation' },
          ...tabs.map(([id, label]) => el('button', {
            class: `cf-nav-btn${state.tab === id ? ' active' : ''}`,
            'data-tab': id,
            onClick: () => { state.tab = id; window.scrollTo(0, 0); render(); },
          }, label))
        )
      )
    ),
    el('main', { class: 'cf-main' },
      el('div', { class: 'cf-status-bar' },
        el('span', { id: 'cf-status', class: `cf-status-msg ${state.statusKind}` }, state.statusText),
        el('button', {
          class: 'cf-btn secondary',
          onClick: async () => { await refreshAll(); setStatus('Visitor schedule and gallery status refreshed.', 'ok'); },
        }, 'Refresh')
      ),
      state.tab === 'overview' ? hero : null,
      view
    ),
    el('footer', { class: 'cf-footer' },
      el('div', { class: 'cf-footer-inner' },
        'CuratorFolio is an independent museum companion portal and is not affiliated with or endorsed by The Metropolitan Museum of Art. Public-domain artwork records and photographs are sourced from The Metropolitan Museum of Art Open Access Collection under CC0 1.0.'
      )
    )
  ));

  if (state.confirmModal) {
    const m = state.confirmModal;
    root.appendChild(el('div', { class: 'cf-modal-backdrop', id: 'cf-confirm-modal' },
      el('div', { class: 'cf-modal' },
        el('h4', {}, m.title),
        el('p', { style: 'font-size:13px;color:#44403c;line-height:1.5' }, m.message),
        el('div', { class: 'cf-actions', style: 'justify-content:flex-end' },
          el('button', { id: 'cf-modal-cancel', class: 'cf-btn secondary', onClick: () => { state.confirmModal = null; render(); } }, 'Cancel'),
          el('button', {
            id: 'cf-modal-confirm', class: 'cf-btn danger', disabled: !m.ready,
            onClick: async () => {
              if (!m.ready || Date.now() < m.armedAt) return;
              const fn = m.onConfirm;
              state.confirmModal = null;
              render();
              try { await fn(); } catch (err) { setStatus(err.message, 'err'); }
            },
          }, m.ready ? 'Confirm Action' : 'Confirming...')
        )
      )
    ));
  }
}

async function boot() {
  await initSession();
  await refreshAll();
  setStatus('Fifth Avenue & The Cloisters visitor services ready.', 'ok');
}

boot().catch((err) => setStatus(`Startup error: ${err.message}`, 'err'));
