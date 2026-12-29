'use strict';

const TZ = 'America/New_York';
const WALLET_CAP_CENTS = 10000; // $100.00 BayRide app-level stored-value wallet cap

// Official MBTA Commuter Rail Zone fares (cents) verified 2026-12-28 on mbta.com/fares/commuter-rail-fares
const CR_ONE_WAY_CENTS = {
  '1A': 240,
  '1': 650,
  '2': 700,
  '3': 800,
  '4': 875,
  '5': 975,
  '6': 1050,
  '7': 1100,
  '8': 1225,
  '9': 1275,
  '10': 1325,
};

// Standard CharlieTicket / LinkPass monthly pass pricing (cents); 50% promo applies to Zones 1-10 in 2026-06..2026-11
const CR_MONTHLY_STD_CENTS = {
  '1A': 9000,
  '1': 21400,
  '2': 23200,
  '3': 26100,
  '4': 28100,
  '5': 31100,
  '6': 34000,
  '7': 36000,
  '8': 38800,
  '9': 40600,
  '10': 42600,
};

const ZONE_ORDER = ['1A', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

function copy(x) {
  return JSON.parse(JSON.stringify(x));
}

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

function parseMs(iso) {
  if (typeof iso !== 'string' || !iso) fail('invalid_input', `Invalid timestamp: ${iso}`);
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) fail('invalid_input', `Unparseable ISO timestamp: ${iso}`);
  return ms;
}

function nyParts(iso) {
  const ms = parseMs(iso);
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const map = {};
  for (const part of fmt.formatToParts(new Date(ms))) {
    if (part.type !== 'literal') map[part.type] = part.value;
  }
  const hour = map.hour === '24' ? 0 : Number(map.hour);
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour,
    minute: Number(map.minute),
    second: Number(map.second),
    ym: `${map.year}-${map.month}`,
    ymd: `${map.year}-${map.month}-${map.day}`,
  };
}

function prevMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  if (m === 1) return `${y - 1}-12`;
  return `${y}-${String(m - 1).padStart(2, '0')}`;
}

function nextMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  if (m === 12) return `${y + 1}-01`;
  return `${y}-${String(m + 1).padStart(2, '0')}`;
}

function addHoursIso(iso, hours) {
  const ms = parseMs(iso) + hours * 3600 * 1000;
  return new Date(ms).toISOString().replace('Z', '+00:00');
}

function addDaysIso(iso, days) {
  const ms = parseMs(iso) + days * 24 * 3600 * 1000;
  return new Date(ms).toISOString().replace('Z', '+00:00');
}

function assertAccountBinding(ctx, data) {
  const b = (ctx && ctx.binding) || {};
  const acc = Array.isArray(b.accounts) ? b.accounts.find((a) => a.app_id === 'bayride') : b;
  if (acc && acc.account_id && data.account_id !== acc.account_id) {
    fail('invalid_seed', `Seed account_id ${data.account_id} does not match binding ${acc.account_id}`);
  }
  if (acc && acc.owner_person_id && data.owner_person_id !== acc.owner_person_id) {
    fail('invalid_seed', `Seed owner_person_id ${data.owner_person_id} does not match binding ${acc.owner_person_id}`);
  }
}

function isFallFarePilot(ymd) {
  return ymd >= '2026-09-01' && ymd <= '2026-12-31';
}

function isCrPromoMonth(ym) {
  return ym >= '2026-06' && ym <= '2026-11';
}

function isCrPromoDate(ymd) {
  return ymd >= '2026-06-01' && ymd <= '2026-11-30';
}

function zoneRank(z) {
  const idx = ZONE_ORDER.indexOf(String(z || '1A'));
  return idx === -1 ? 0 : idx;
}

function higherZone(z1, z2) {
  const a = String(z1 || '1A');
  const b = String(z2 || '1A');
  return zoneRank(a) >= zoneRank(b) ? a : b;
}

function computePassPriceCents(passType, zone, validMonth) {
  const promo = isCrPromoMonth(validMonth);
  if (passType === 'monthly_linkpass') return 9000;
  if (passType === 'local_bus_monthly') return 5500;
  if (passType === 'inner_harbor_ferry_monthly') return promo ? 1750 : 3500;
  if (passType === 'commuter_rail_monthly') {
    const z = String(zone || '1A');
    const std = CR_MONTHLY_STD_CENTS[z];
    if (std === undefined) fail('invalid_input', `Unknown Commuter Rail zone: ${z}`);
    // 50% off promo applies to Zones 1-10 in 2026-06..2026-11; excludes Zone 1A
    if (promo && z !== '1A') return Math.round(std / 2);
    return std;
  }
  fail('invalid_input', `Unknown pass_type: ${passType}`);
}

function computeOneWayFareCents(mode, zone, ymd) {
  if (mode === 'subway' || mode === 'light_rail') return 240;
  if (mode === 'bus') return 170;
  if (mode === 'express_bus') return isFallFarePilot(ymd) ? 170 : 425;
  if (mode === 'ferry') return 370;
  if (mode === 'commuter_rail') {
    const z = String(zone || '1A');
    const v = CR_ONE_WAY_CENTS[z];
    if (v === undefined) fail('invalid_input', `Unknown Commuter Rail zone: ${z}`);
    return v;
  }
  return 240;
}

// Clock-only pass lifecycle in America/New_York (no rollover event!)
function derivePassStatus(pass, nowIso) {
  if (pass.cancelled_at) return 'cancelled';
  const { ym } = nyParts(nowIso);
  if (pass.valid_month > ym) return 'scheduled';
  if (pass.valid_month === ym) return 'active';
  return 'expired';
}

// Clock-only mobile ticket lifecycle
function deriveTicketStatus(ticket, nowIso) {
  if (ticket.status === 'voided' || ticket.voided_at) return 'voided';
  if (ticket.status === 'used') return 'used';
  const nowMs = parseMs(nowIso);
  if (ticket.activated_at) {
    const expMs = parseMs(ticket.activation_expires_at || addHoursIso(ticket.activated_at, 3));
    return nowMs >= expMs ? 'used' : 'activated';
  }
  if (nowMs >= parseMs(ticket.expires_at)) return 'expired';
  return 'active';
}

// Official MBTA Auto-pay signup & BayRide switch cutoff: strictly before 17:00 America/New_York on the 22nd of prior month
function checkAutoPayCutoff(validMonth, nowIso) {
  const now = nyParts(nowIso);
  const prior = prevMonth(validMonth);
  if (now.ym > prior) return false;
  if (now.ym < prior) return true;
  // now.ym === prior
  if (now.day < 22) return true;
  if (now.day > 22) return false;
  return now.hour < 17;
}

// Official MBTA non-Auto-pay monthly pass window: 15th of prior month through 14th of active month
function checkNonAutoPayWindow(validMonth, nowIso) {
  const now = nyParts(nowIso);
  const prior = prevMonth(validMonth);
  if (now.ym === prior && now.day >= 15) return true;
  if (now.ym === validMonth && now.day <= 14) return true;
  return false;
}

function passCoversRide(pass, mode, zone, nowIso) {
  if (derivePassStatus(pass, nowIso) !== 'active') return false;
  if (pass.pass_type === 'monthly_linkpass') {
    return mode === 'subway' || mode === 'light_rail' || mode === 'bus' || (mode === 'express_bus' && isFallFarePilot(nyParts(nowIso).ymd)) || (mode === 'commuter_rail' && String(zone || '1A') === '1A');
  }
  if (pass.pass_type === 'local_bus_monthly') {
    return mode === 'bus' || (mode === 'express_bus' && isFallFarePilot(nyParts(nowIso).ymd));
  }
  if (pass.pass_type === 'inner_harbor_ferry_monthly') {
    return mode === 'ferry';
  }
  if (pass.pass_type === 'commuter_rail_monthly') {
    if (mode === 'subway' || mode === 'light_rail' || mode === 'bus') return true;
    if (mode === 'commuter_rail') return zoneRank(zone || '1A') <= zoneRank(pass.zone || '1A');
    if (mode === 'express_bus' && isFallFarePilot(nyParts(nowIso).ymd)) return true;
  }
  return false;
}

module.exports = {
  TZ,
  WALLET_CAP_CENTS,
  CR_ONE_WAY_CENTS,
  CR_MONTHLY_STD_CENTS,
  ZONE_ORDER,
  copy,
  fail,
  parseMs,
  nyParts,
  prevMonth,
  nextMonth,
  addHoursIso,
  addDaysIso,
  assertAccountBinding,
  isFallFarePilot,
  isCrPromoMonth,
  isCrPromoDate,
  zoneRank,
  higherZone,
  computePassPriceCents,
  computeOneWayFareCents,
  derivePassStatus,
  deriveTicketStatus,
  checkAutoPayCutoff,
  checkNonAutoPayWindow,
  passCoversRide,
};
