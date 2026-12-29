'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const plugin = require('../plugin.cjs');
const view = require('../gui/src/view.js');

const loadJson = (rel) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8'));
const BINDING = loadJson('fixtures/binding.json');
const CLOCK = loadJson('fixtures/clock.json');
const freshMin = () => loadJson('fixtures/minimal.json');
const freshFull = () => loadJson('fixtures/full-window.json');

test('1. seed validates cleanly and read operations are side-effect free', () => {
  const data = freshFull();
  const snap = JSON.stringify(data);
  const ctx = { virtual_now: CLOCK.initial_time, binding: BINDING };
  plugin.validateSeed(ctx, data);
  assert.ok(plugin.handleTool(ctx, data, 'bayride.route.search', { mode: 'subway' }).result.items.length >= 3);
  assert.ok(plugin.handleTool(ctx, data, 'bayride.stop.search', { wheelchair_accessible: true }).result.items.length >= 180);
  assert.ok(plugin.handleTool(ctx, data, 'bayride.schedule.get', { route_id: 'Red' }).result.items.length >= 1);
  assert.ok(plugin.handleTool(ctx, data, 'bayride.trip.history', {}).result.items.length >= 200);
  assert.equal(JSON.stringify(data), snap, 'Read tools must never mutate state');
});

test('2. dated MBTA fare rules: Express Bus pilot, 50% CR monthly promo, and transfer policy', () => {
  const data = freshMin();
  // Pre-pilot (Aug 2026): Express Bus $4.25/$2.10, CR Zone 4 monthly 50% off ($140.50), Zone 1A stays $90.00
  const augCtx = { virtual_now: '2026-08-15T10:00:00-04:00', binding: BINDING };
  const augExp = plugin.handleTool(augCtx, data, 'bayride.fare.lookup', { mode: 'express_bus' }).result.fare;
  assert.equal(augExp.one_way_cents, 425);
  assert.equal(augExp.express_bus_reduced_cents, 210);
  assert.equal(augExp.fall_fare_pilot_active, false);

  const augCr4 = plugin.handleTool(augCtx, data, 'bayride.fare.lookup', { mode: 'commuter_rail', zone: '4' }).result.fare;
  assert.equal(augCr4.one_way_cents, 875);
  assert.equal(augCr4.monthly_pass_cents, 14050);
  assert.equal(augCr4.standard_monthly_pass_cents, 28100);
  assert.equal(augCr4.cr_50pct_promo_active, true);

  const augCr1A = plugin.handleTool(augCtx, data, 'bayride.fare.lookup', { mode: 'commuter_rail', zone: '1A' }).result.fare;
  assert.equal(augCr1A.monthly_pass_cents, 9000);
  assert.equal(augCr1A.cr_50pct_promo_active, false);

  // Fall Fare Pilot + Post-Promo Dec 2026: Express Bus $1.70/$0.85, CR Zone 4 back to $281.00
  const decCtx = { virtual_now: '2026-12-05T10:00:00-05:00', binding: BINDING };
  const decExp = plugin.handleTool(decCtx, data, 'bayride.fare.lookup', { mode: 'express_bus' }).result.fare;
  assert.equal(decExp.one_way_cents, 170);
  assert.equal(decExp.express_bus_reduced_cents, 85);
  assert.equal(decExp.fall_fare_pilot_active, true);

  const decCr4 = plugin.handleTool(decCtx, data, 'bayride.fare.lookup', { mode: 'commuter_rail', zone: '4' }).result.fare;
  assert.equal(decCr4.monthly_pass_cents, 28100);
  assert.equal(decCr4.cr_50pct_promo_active, false);
});

test('3. alert subscriptions CRUD, duplicate guard, unknown route/stop, and temporal cutoff', () => {
  let data = freshFull();
  const ctx = { virtual_now: '2026-11-18T08:00:00-05:00', binding: BINDING };

  // Temporal cutoff: December 2026 alerts must NOT leak at Nov 18
  const novAlerts = plugin.handleTool(ctx, data, 'bayride.alert.list', { include_historical: true }).result.items;
  assert.ok(novAlerts.every((a) => Date.parse(a.created_at) <= Date.parse(ctx.virtual_now)));
  const decCtx = { virtual_now: '2026-12-30T12:00:00-05:00', binding: BINDING };
  const decAlerts = plugin.handleTool(decCtx, data, 'bayride.alert.list', { include_historical: true }).result.items;
  assert.ok(decAlerts.length > novAlerts.length, 'Post-clock Dec alerts appear once clock advances');

  // Create, duplicate error, unknown route error, pause/resume, delete
  const created = plugin.handleTool(ctx, data, 'bayride.subscription.create', {
    label: 'Blue Line Airport',
    route_id: 'Blue',
    stop_id: 'place-state',
    window: 'weekday_pm',
    accessibility_only: false,
  });
  data = created.data;
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.subscription.create', {
    label: 'Duplicate Blue Line',
    route_id: 'Blue',
    stop_id: 'place-state',
    window: 'weekday_pm',
  }), (e) => e.code === 'DUPLICATE_SUBSCRIPTION');
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.subscription.create', {
    label: 'Bad Line',
    route_id: 'Purple-Fake',
    window: 'all_day',
  }), (e) => e.code === 'NOT_FOUND');

  data = plugin.handleTool(ctx, data, 'bayride.subscription.update', { id: created.result.id, status: 'paused' }).data;
  assert.equal(data.subscriptions.find((s) => s.id === created.result.id).status, 'paused');
  data = plugin.handleTool(ctx, data, 'bayride.subscription.delete', { id: created.result.id }).data;
  assert.equal(plugin.handleTool(ctx, data, 'bayride.subscription.list', {}).result.items.some((s) => s.id === created.result.id), false);
});

test('4. Auto-pay 22nd 17:00 ET cutoff, non-Auto-pay 15th-14th window, non-refundable guard, and clock-only pass activation', () => {
  let data = freshMin();
  // 16:59 ET on Nov 22 -> allowed!
  const beforeCutoff = { virtual_now: '2026-11-22T16:59:00-05:00', binding: BINDING };
  const enrolled = plugin.handleTool(beforeCutoff, data, 'bayride.pass.schedule', {
    card_id: 'card-charlie-main',
    pass_type: 'commuter_rail_monthly',
    zone: '4',
    valid_month: '2026-12',
    auto_pay: true,
  });
  data = enrolled.data;
  assert.equal(enrolled.result.price_cents, 28100);
  assert.equal(enrolled.result.pass_status, 'scheduled');

  // 17:00 ET on Nov 22 -> rejected with AUTO_PAY_CUTOFF_PASSED (for signup AND tier switch!)
  const atCutoff = { virtual_now: '2026-11-22T17:00:00-05:00', binding: BINDING };
  assert.throws(() => plugin.handleTool(atCutoff, data, 'bayride.pass.schedule', {
    card_id: 'card-charlie-main',
    pass_type: 'monthly_linkpass',
    valid_month: '2026-12',
    auto_pay: true,
  }), (e) => e.code === 'AUTO_PAY_CUTOFF_PASSED');

  // Non-Auto-pay outside 15th-to-14th window (e.g., Nov 14 buying Dec pass -> PASS_WINDOW_CLOSED)
  const tooEarly = { virtual_now: '2026-11-14T12:00:00-05:00', binding: BINDING };
  assert.throws(() => plugin.handleTool(tooEarly, data, 'bayride.pass.schedule', {
    card_id: 'card-charlie-main',
    pass_type: 'monthly_linkpass',
    valid_month: '2026-12',
    auto_pay: false,
  }), (e) => e.code === 'PASS_WINDOW_CLOSED');

  // Requesting a refund on pass.cancel -> PASS_NON_REFUNDABLE
  assert.throws(() => plugin.handleTool(beforeCutoff, data, 'bayride.pass.cancel', {
    pass_id: 'pass-2026-11',
    request_refund: true,
  }), (e) => e.code === 'PASS_NON_REFUNDABLE');

  // Clock-only pass activation: advance clock to Dec 1 00:05 ET with NO rollover event!
  const dec1 = { virtual_now: '2026-12-01T00:05:00-05:00', binding: BINDING };
  const cardsDec = plugin.handleTool(dec1, data, 'bayride.card.list', {}).result;
  const novPass = cardsDec.passes.find((p) => p.id === 'pass-2026-11');
  const decPass = cardsDec.passes.find((p) => p.id === enrolled.result.pass_id);
  assert.equal(novPass.status, 'expired');
  assert.equal(decPass.status, 'active');
});

test('5. card wallet cap ($100), freeze/unfreeze, atomic replace_and_transfer, and dynamic active_card trip routing', () => {
  let data = freshMin();
  const ctx = { virtual_now: '2026-11-18T08:00:00-05:00', binding: BINDING };

  // Exceeding $100 wallet cap -> BALANCE_LIMIT_EXCEEDED
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.card.add_value', {
    card_id: 'card-charlie-main',
    amount_cents: 7000, // 3450 + 7000 = 10450 > 10000
  }), (e) => e.code === 'BALANCE_LIMIT_EXCEEDED');

  // Loading onto frozen card -> CARD_INACTIVE
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.card.add_value', {
    card_id: 'card-charlie-backup',
    amount_cents: 500,
  }), (e) => e.code === 'CARD_INACTIVE');

  // Unauthorized transfer to another person -> CARD_NOT_OWNED
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.card.replace_and_transfer', {
    source_card_id: 'card-charlie-main',
    target_owner_person_ref: 'person-jordan',
  }), (e) => e.code === 'CARD_NOT_OWNED');

  // Schedule Dec pass, then freeze lost card -> verify NO_ACTIVE_CARD rejected_taps[] when all cards frozen!
  data = plugin.handleTool(ctx, data, 'bayride.pass.schedule', {
    card_id: 'card-charlie-main',
    pass_type: 'monthly_linkpass',
    valid_month: '2026-12',
    auto_pay: true,
  }).data;
  data = plugin.handleTool(ctx, data, 'bayride.card.freeze', { card_id: 'card-charlie-main', reason: 'Lost' }).data;
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-no-card-tap',
    at: '2026-11-18T08:10:00-05:00',
    operation: 'bayride.trip.recorded',
    payload: { trip_id: 'trp-rejected-1', card_selector: 'active_card', route_id: 'Red', stop_id: 'place-harsq' },
  });
  assert.equal(data.rejected_taps.length, 1);
  assert.equal(data.rejected_taps[0].reason, 'NO_ACTIVE_CARD');

  // Now replace_and_transfer -> moves BOTH balance (3450) AND both active (Nov) + scheduled (Dec) passes!
  const rep = plugin.handleTool(ctx, data, 'bayride.card.replace_and_transfer', {
    source_card_id: 'card-charlie-main',
    new_nickname: 'New Commuter Card',
  });
  data = rep.data;
  const newCardId = rep.result.replacement_card_id;
  assert.equal(rep.result.transferred_balance_cents, 3450);
  assert.equal(rep.result.transferred_pass_ids.length, 2);

  // Prewritten trip event with card_selector="active_card" hits the newly created replacement card!
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-rep-tap',
    at: '2026-11-18T08:30:00-05:00',
    operation: 'bayride.trip.recorded',
    payload: {
      trip_id: 'trp-rep-1',
      card_selector: 'active_card',
      route_id: 'Red',
      stop_id: 'place-harsq',
      fare_cents: 240,
      charged_from: 'stored_value',
      fare_error: true,
      error_reason: 'gate_double_charge',
    },
  });
  const t = data.trips.find((x) => x.id === 'trp-rep-1');
  assert.equal(t.card_id, newCardId);
  assert.equal(t.fare_error, true);
  assert.equal(data.cards.find((x) => x.id === newCardId).balance_cents, 3210);

  // Multiple active cards tie-breaker -> latest_active_card
  data = plugin.handleTool(ctx, data, 'bayride.card.unfreeze', { card_id: 'card-charlie-backup' }).data;
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-multi-active',
    at: '2026-11-18T08:50:00-05:00',
    operation: 'bayride.trip.recorded',
    payload: { trip_id: 'trp-multi-1', card_selector: 'active_card', route_id: 'Red', stop_id: 'place-sstat' },
  });
  const tm = data.trips.find((x) => x.id === 'trp-multi-1');
  assert.equal(tm.card_id, newCardId);
  assert.equal(tm.selector_resolution, 'latest_active_card');
});

test('6. mobile tickets: purchase, invalid route pair, 24h void window, irreversible 3h activation, 90d expiry', () => {
  let data = freshMin();
  const ctx = { virtual_now: '2026-11-18T08:00:00-05:00', binding: BINDING };

  // Invalid route pair -> INVALID_ROUTE_PAIR
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.ticket.purchase', {
    ticket_type: 'one_way',
    route_id: 'CR-Worcester',
    origin_stop_id: 'place-north', // North Station does not serve CR-Worcester!
    destination_stop_id: 'place-WML-0214',
  }), (e) => e.code === 'INVALID_ROUTE_PAIR');

  // Purchase valid Zone 5 one-way ($9.75)
  const p1 = plugin.handleTool(ctx, data, 'bayride.ticket.purchase', {
    ticket_type: 'one_way',
    route_id: 'CR-Worcester',
    origin_stop_id: 'place-sstat',
    destination_stop_id: 'place-WML-0214',
  });
  data = p1.data;
  assert.equal(p1.result.price_cents, 975);
  assert.equal(p1.result.zone, '5');

  // Void within 24h succeeds
  const v1 = plugin.handleTool(ctx, data, 'bayride.ticket.void', { ticket_id: p1.result.ticket_id });
  data = v1.data;
  assert.equal(v1.result.ticket_status, 'voided');

  // Void older ticket (> 24h, tkt-1003 purchased Oct 1) -> VOID_WINDOW_EXPIRED
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.ticket.void', { ticket_id: 'tkt-1003' }), (e) => e.code === 'VOID_WINDOW_EXPIRED');

  // Activate tkt-1001 -> valid 3h, irreversible (voiding fails with TICKET_ALREADY_ACTIVATED)
  const act = plugin.handleTool(ctx, data, 'bayride.ticket.activate', { ticket_id: 'tkt-1001' });
  data = act.data;
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.ticket.void', { ticket_id: 'tkt-1001' }), (e) => e.code === 'TICKET_ALREADY_ACTIVATED');

  // After 3 hours -> clock derives status='used'
  const plus3h = { virtual_now: '2026-11-18T11:05:00-05:00', binding: BINDING };
  const list3h = plugin.handleTool(plus3h, data, 'bayride.ticket.list', {}).result.items;
  assert.equal(list3h.find((x) => x.id === 'tkt-1001').status, 'used');

  // After 90 days -> unactivated tkt-1003 derives status='expired' and cannot be activated
  const plus95d = { virtual_now: '2027-01-05T10:00:00-05:00', binding: BINDING };
  assert.throws(() => plugin.handleTool(plus95d, data, 'bayride.ticket.activate', { ticket_id: 'tkt-1003' }), (e) => e.code === 'TICKET_EXPIRED');
});

test('7. dynamic fare_claim adjudication (trip_id + charge_date/route/stop), duplicate guard, no_matching_claim, and oldest_open', () => {
  let data = freshMin();
  const ctx = { virtual_now: '2026-11-18T08:00:00-05:00', binding: BINDING };

  // Submit claim for trp-0900 -> duplicate blocked
  const c1 = plugin.handleTool(ctx, data, 'bayride.claim.submit', {
    trip_id: 'trp-0900',
    charge_date: '2026-11-16',
    route_id: 'Red',
    stop_id: 'place-pktrm',
    amount_cents: 240,
    reason: 'gate_double_charge',
    notes: 'Initial note',
  });
  data = c1.data;
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.claim.submit', {
    trip_id: 'trp-0900',
    charge_date: '2026-11-16',
    route_id: 'Red',
    stop_id: 'place-pktrm',
    amount_cents: 240,
    reason: 'gate_double_charge',
  }), (e) => e.code === 'DUPLICATE_CLAIM');

  // Update notes while submitted
  data = plugin.handleTool(ctx, data, 'bayride.claim.update', { claim_id: c1.result.claim_id, notes: 'Updated supporting note' }).data;

  // Adjudicate by dynamic match_by: { trip_id } -> credits active card!
  const balBefore = data.cards.find((x) => x.id === 'card-charlie-main').balance_cents;
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-clm-trip',
    at: '2026-11-19T12:00:00-05:00',
    operation: 'bayride.claim.decided',
    payload: { match_by: { trip_id: 'trp-0900' }, decision: 'approved', refund_cents: 240, note: 'Refunded' },
  });
  assert.equal(data.claims.find((x) => x.id === c1.result.claim_id).status, 'approved');
  assert.equal(data.cards.find((x) => x.id === 'card-charlie-main').balance_cents, balBefore + 240);

  // Withdrawing finalized claim -> CLAIM_FINALIZED
  assert.throws(() => plugin.handleTool(ctx, data, 'bayride.claim.withdraw', { claim_id: c1.result.claim_id }), (e) => e.code === 'CLAIM_FINALIZED');

  // Multiple open claims on same (charge_date, route_id, stop_id) -> oldest_open tie-breaker
  const c2 = plugin.handleTool({ virtual_now: '2026-11-18T09:00:00-05:00', binding: BINDING }, data, 'bayride.claim.submit', {
    charge_date: '2026-11-17', route_id: 'Orange', stop_id: 'place-dwnxg', amount_cents: 240, reason: 'overcharge',
  });
  data = c2.data;
  const c3 = plugin.handleTool({ virtual_now: '2026-11-18T10:00:00-05:00', binding: BINDING }, data, 'bayride.claim.submit', {
    charge_date: '2026-11-17', route_id: 'Orange', stop_id: 'place-dwnxg', amount_cents: 240, reason: 'overcharge',
  });
  data = c3.data;
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-clm-multi',
    at: '2026-11-19T13:00:00-05:00',
    operation: 'bayride.claim.decided',
    payload: { match_by: { charge_date: '2026-11-17', route_id: 'Orange', stop_id: 'place-dwnxg' }, decision: 'denied', note: 'Denied' },
  });
  assert.equal(data.claims.find((x) => x.id === c2.result.claim_id).status, 'denied');
  assert.equal(data.claims.find((x) => x.id === c3.result.claim_id).status, 'submitted');
  assert.equal(data.event_outcomes.find((o) => o.event_id === 'evt-clm-multi').multiple_match_policy, 'oldest_open');

  // No-match claim & alert clear -> App-state event_outcomes[] without crashing
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-clm-nomatch',
    at: '2026-11-19T13:10:00-05:00',
    operation: 'bayride.claim.decided',
    payload: { match_by: { trip_id: 'trp-does-not-exist' }, decision: 'approved', refund_cents: 240 },
  });
  assert.equal(data.event_outcomes.find((o) => o.event_id === 'evt-clm-nomatch').outcome, 'no_matching_claim');
  data = plugin.applyEvent(ctx, data, {
    event_id: 'evt-alrt-nomatch',
    at: '2026-11-19T13:15:00-05:00',
    operation: 'bayride.alert.cleared',
    payload: { alert_id: 'alrt-unknown-999' },
  });
  assert.equal(data.event_outcomes.find((o) => o.event_id === 'evt-alrt-nomatch').outcome, 'no_matching_alert');
});

test('8. ASSET_MISSING warning and reviewer view HTML escaping', () => {
  const data = freshMin();
  data.stops[0].photo_asset_id = 'station-optional-missing';
  const ctx = {
    virtual_now: CLOCK.initial_time,
    binding: BINDING,
    assets: { read: () => { throw new Error('optional asset not materialized'); } },
  };
  const out = plugin.handleTool(ctx, data, 'bayride.stop.search', { query: data.stops[0].name }).result.items;
  assert.ok(out[0].asset_warning && out[0].asset_warning.startsWith('ASSET_MISSING:'));

  const html = view.render([{ id: 'x1', name: '<img src=x onerror=alert(1)>' }]);
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img'));
});
