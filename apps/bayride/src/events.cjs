'use strict';

const c = require('./common.cjs');

function resolveActiveCard(data, cardId = null) {
  if (cardId) {
    const found = (data.cards || []).find((x) => x.id === cardId);
    if (!found || found.status !== 'active') return { card: null, resolution: null };
    return { card: found, resolution: 'explicit_card_id' };
  }
  const active = (data.cards || []).filter((x) => x.status === 'active');
  if (active.length === 0) return { card: null, resolution: null };
  if (active.length === 1) return { card: active[0], resolution: 'active_card' };
  // Deterministic tie-breaker: most recently issued active card (created_at desc, id asc)
  active.sort((a, b) => {
    const cmp = c.parseMs(b.created_at) - c.parseMs(a.created_at);
    return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
  });
  return { card: active[0], resolution: 'latest_active_card' };
}

function applyEvent(ctx, data, event) {
  const op = event.operation;
  const p = event.payload || {};
  const at = event.at;
  const atMs = c.parseMs(at);
  const atNy = c.nyParts(at);
  data.event_outcomes = data.event_outcomes || [];
  data.rejected_taps = data.rejected_taps || [];

  // 1. bayride.alert.published
  if (op === 'bayride.alert.published') {
    const existing = (data.alerts || []).find((a) => a.id === p.alert_id);
    const isAcc = p.accessibility_related !== undefined
      ? Boolean(p.accessibility_related)
      : /ELEVATOR|ESCALATOR|ACCESS/i.test(`${p.effect} ${p.header}`);
    const rec = {
      id: p.alert_id,
      source_alert_id: p.alert_id,
      route_id: p.route_id,
      stop_ids: c.copy(p.stop_ids || []),
      effect: p.effect,
      severity: p.severity,
      accessibility_related: isAcc,
      header: p.header,
      description: p.description || p.header,
      status: 'active',
      created_at: existing ? existing.created_at : at,
      active_from: p.active_from || at,
      active_until: p.active_until ?? null,
      cleared_at: null,
      data_source: 'event',
    };
    if (existing) Object.assign(existing, rec);
    else data.alerts.push(rec);
    return data;
  }

  // 2. bayride.alert.cleared
  if (op === 'bayride.alert.cleared') {
    const existing = (data.alerts || []).find((a) => a.id === p.alert_id);
    if (!existing) {
      data.event_outcomes.push({
        event_id: event.event_id,
        operation: op,
        at,
        outcome: 'no_matching_alert',
        matched_claim_id: null,
        multiple_match_policy: null,
        detail: `No alert found with id ${p.alert_id}`,
      });
      return data;
    }
    existing.status = 'cleared';
    existing.cleared_at = at;
    return data;
  }

  // 3. bayride.trip.recorded (dynamic card_selector: "active_card" + fare_error billing-dispute modeling)
  if (op === 'bayride.trip.recorded') {
    const { card, resolution } = resolveActiveCard(data, p.card_id || null);
    if (!card) {
      data.rejected_taps.push({
        event_id: event.event_id,
        trip_id: p.trip_id,
        at,
        route_id: p.route_id,
        stop_id: p.stop_id,
        reason: 'NO_ACTIVE_CARD',
      });
      data.event_outcomes.push({
        event_id: event.event_id,
        operation: op,
        at,
        outcome: 'no_active_card',
        matched_claim_id: null,
        multiple_match_policy: null,
        detail: `Tap ${p.trip_id} recorded in rejected_taps with NO_ACTIVE_CARD`,
      });
      return data;
    }

    const route = (data.routes || []).find((r) => r.id === p.route_id);
    const stop = (data.stops || []).find((s) => s.id === p.stop_id);
    const mode = p.mode || (route ? route.mode : 'subway');
    const zone = (stop && stop.zone) || '1A';
    const fareError = Boolean(p.fare_error);

    let fareCents;
    let chargedFrom;
    if (fareError) {
      // Explicit fare-gate billing error stands until a fare_claim is decided
      fareCents = p.fare_cents !== undefined ? p.fare_cents : c.computeOneWayFareCents(mode, zone, atNy.ymd);
      chargedFrom = p.charged_from || 'stored_value';
      if (chargedFrom === 'stored_value') {
        card.balance_cents = Math.max(0, card.balance_cents - fareCents);
        card.updated_at = at;
      }
    } else {
      // Check active pass coverage first
      const cardPasses = (data.passes || []).filter((ps) => ps.card_id === card.id);
      const coveredByPass = cardPasses.some((ps) => c.passCoversRide(ps, mode, zone, at));
      if (coveredByPass) {
        fareCents = 0;
        chargedFrom = 'monthly_pass';
      } else {
        const baseFare = p.fare_cents !== undefined ? p.fare_cents : c.computeOneWayFareCents(mode, zone, atNy.ymd);
        // Check 2-hour transfer window on the same card
        const windowStartMs = atMs - 2 * 3600 * 1000;
        const priorTrips = (data.trips || []).filter(
          (t) => t.card_id === card.id && !t.fare_error && c.parseMs(t.tapped_at) >= windowStartMs && c.parseMs(t.tapped_at) <= atMs
        );
        const pilot = c.isFallFarePilot(atNy.ymd);
        let transferDiscount = 0;
        if (priorTrips.length > 0) {
          const maxPaid = Math.max(...priorTrips.map((t) => t.fare_cents));
          if (pilot) {
            // Fall Fare Pilot (2026-09-01..2026-12-31): unlimited transfers within 2h; pay highest-priced leg
            transferDiscount = Math.min(baseFare, maxPaid);
          } else {
            // Pre-pilot (2025-01-01..2026-08-31): up to 2 transfers, no free subway-to-subway re-entry
            const isSubwayReentry = (mode === 'subway' || mode === 'light_rail') && priorTrips.some((t) => t.mode === 'subway' || t.mode === 'light_rail');
            if (priorTrips.length <= 2 && !isSubwayReentry) {
              transferDiscount = Math.min(baseFare, maxPaid);
            }
          }
        }
        fareCents = Math.max(0, baseFare - transferDiscount);
        chargedFrom = transferDiscount > 0 && fareCents === 0 ? 'transfer_free' : 'stored_value';
        if (chargedFrom === 'stored_value' && fareCents > 0) {
          card.balance_cents = Math.max(0, card.balance_cents - fareCents);
          card.updated_at = at;
        }
      }
    }

    data.trips.push({
      id: p.trip_id,
      account_id: data.account_id,
      card_id: card.id,
      route_id: p.route_id,
      stop_id: p.stop_id,
      mode,
      tapped_at: at,
      fare_cents: fareCents,
      charged_from: chargedFrom,
      fare_error: fareError,
      error_reason: fareError ? (p.error_reason || 'fare_gate_overcharge') : null,
      selector_resolution: resolution,
    });
    if (resolution === 'latest_active_card') {
      data.event_outcomes.push({
        event_id: event.event_id,
        operation: op,
        at,
        outcome: 'latest_active_card',
        matched_claim_id: null,
        multiple_match_policy: 'latest_active_card',
        detail: `Resolved multiple active cards deterministically to ${card.id} for trip ${p.trip_id}`,
      });
    }
    return data;
  }

  // 4. bayride.claim.decided (dynamic match_by: trip_id OR charge_date+route_id+stop_id)
  if (op === 'bayride.claim.decided') {
    const mb = p.match_by || {};
    const openMatches = (data.claims || []).filter((cl) => {
      if (cl.status !== 'submitted') return false;
      if (mb.trip_id) return cl.trip_id === mb.trip_id;
      if (mb.charge_date && mb.route_id && mb.stop_id) {
        return cl.charge_date === mb.charge_date && cl.route_id === mb.route_id && cl.stop_id === mb.stop_id;
      }
      return false;
    });

    if (openMatches.length === 0) {
      data.event_outcomes.push({
        event_id: event.event_id,
        operation: op,
        at,
        outcome: 'no_matching_claim',
        matched_claim_id: null,
        multiple_match_policy: null,
        detail: `No open submitted claim matched ${JSON.stringify(mb)}`,
      });
      return data;
    }

    // Deterministic tie-breaker: oldest open claim (submitted_at asc, id asc)
    openMatches.sort((a, b) => {
      const cmp = c.parseMs(a.submitted_at) - c.parseMs(b.submitted_at);
      return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
    });
    const target = openMatches[0];
    const multiPolicy = openMatches.length > 1 ? 'oldest_open' : null;

    target.status = p.decision;
    target.decided_at = at;
    target.updated_at = at;
    target.decision_note = p.note || (p.decision === 'approved' ? 'Fare adjustment approved.' : 'Claim denied after fare review.');

    if (p.decision === 'approved') {
      const refund = p.refund_cents !== undefined ? p.refund_cents : target.amount_cents;
      target.refund_cents = refund;
      const { card } = resolveActiveCard(data);
      if (card) {
        // Agency refunds bypass the $100.00 self-load wallet cap
        card.balance_cents += refund;
        card.updated_at = at;
        card.history = card.history || [];
        card.history.push({ at, action: 'claim_refund', note: `Claim ${target.id} refund +$${(refund / 100).toFixed(2)}` });
      } else if ((data.cards || []).length > 0) {
        // Record pending credit if no active card exists
        data.cards[0].pending_credit_cents = (data.cards[0].pending_credit_cents || 0) + refund;
        data.cards[0].updated_at = at;
      }
    }

    data.event_outcomes.push({
      event_id: event.event_id,
      operation: op,
      at,
      outcome: `claim_${p.decision}`,
      matched_claim_id: target.id,
      multiple_match_policy: multiPolicy,
      detail: `Matched open claim ${target.id} (${p.decision})`,
    });
    return data;
  }

  c.fail('invalid_event', `Unknown BayRide event operation: ${op}`);
}

module.exports = { applyEvent };
