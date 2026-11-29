# Trailhead Parks & Rec — Visual Comparison & Browser Walkthrough Evidence

Captured via `node apps/trailhead-rec/examples/browser-evidence.cjs` using real Chromium (`HeadlessChrome/153.0.8010.12`) against PALE's shared Web Host (`runtime/web/server.cjs`, default fixture clock `2026-11-18T12:00:00+00:00` UTC, `0` console/page errors).

## 1. Side-by-Side Reference vs. Implemented Views

| Workflow | Public Municipal Reference | Trailhead Implemented View | Structural Alignment Notes |
|---|---|---|---|
| **Activity & Program Registration** | ![Portland Parks & Rec Activity Registration](ref-01-municipal-programs.png)<br>*Source: `https://www.portland.gov/parks/register` (captured 2026-11-29 UTC)* | ![Trailhead Seasonal Programs](01-programs-catalog.png)<br>*1280×820 desktop via PALE Web Host* | Searchable catalog with category, facility, schedule, age range, seat availability tags, resident/non-resident fee breakdown, refund cutoffs, and active household member selector. |
| **Athletic Court Reservations** | ![Portland Parks & Rec Tennis Courts](ref-02-municipal-courts.png)<br>*Source: `https://www.portland.gov/parks/sports/tennis` (captured 2026-11-29 UTC)* | ![Trailhead Courts & Bookings](05-courts-bookings.png)<br>*1280×820 desktop via PALE Web Host* | Confirmed reservations paired with available indoor/outdoor slots, session times, free-cancellation cutoffs, direct cancellation, and inline rescheduling control. |

*Note on resident account views:* Public municipal ActiveNet portals keep household rosters, signed waivers, and family pass balances behind authenticated resident sign-in; `02-household-passes.png` models the standard post-login household roster & facility pass layout without scraping private accounts.

## 2. Ordered Workflow Walkthrough (Real Chromium Session)

1. **Seasonal Programs Catalog (`01-programs-catalog.png`)** — Sidebar navigation with live counts, active household member picker (`Elena Vargas`, `Marcus Vargas`, `Leo Vargas`), search toolbar, structured program list with human-readable `.tag` badges (`1 seat open`, `Ages 6–12`), and full fee/cutoff detail pane.
2. **Household Roster & Facility Passes (`02-household-passes.png`)** — Clean member rows and pass rows using PALE Host stylesheet classes (`.app-shell`, `.collection`, `.record`, `.tag`, `.metadata-line`); zero raw internal IDs, `snake_case` tokens, `key=value` strings, or raw ISO timestamps. Shows `Expired` vs `Active` pass badges and signed waivers.
3. **24-Hour Waitlist Offer Pending (`03-enrollments-offer-pending.png`)** — Displays Leo Vargas's pending waitlist offer (`Confirmation TH-ENR-205`) with human-readable deadline (`Thu, Nov 19, 2026 · 3:00 PM UTC`) and `Accept waitlist offer` / `Decline offer` actions.
4. **Offer Accepted + Inline Transfer (`04-enrollments-accepted-transfer.png`)** — After clicking `Accept waitlist offer`, status updates to `Enrolled`, fee paid updates to `$65.00`, and the detail pane exposes `Withdraw enrollment` and the `Transfer to another open program` selector + button.
5. **Athletic Courts & Rescheduling (`05-courts-bookings.png`)** — Shows confirmed reservations alongside open slots, with inline `Reschedule to an open slot` selector and `Cancel booking` action.
6. **Mobile Responsive Layout (`06-mobile-programs.png`)** — Verified at `390×844` with clean stacked navigation, active member selector, search toolbar, and detail card.
