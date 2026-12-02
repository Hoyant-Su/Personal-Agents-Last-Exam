# ShelfMark Public Library (`apps/shelfmark-library`) — Delivery Evidence Index

Captured completely offline via `npm run test:browser` (`node apps/shelfmark-library/examples/browser-evidence.cjs`) using real Chromium (`HeadlessChrome/153.0.8010.12`, `0` page errors, `env.reset` HTTP `403`) on the **delivered full-window dataset** (`fixtures/full-window.json`, 238 records loaded via Infra `env.load_seed`, default fixture clock `2026-11-18T09:00:00+00:00` UTC).

## 1. Side-by-Side Reference Comparison & Quantitative Layout Score

Measured via `pale-env:gui-layout-compare` (`1336×950`, Chromium `153.0.8010.12`, facts v9): **[layout 0.78 -> pass](layout/report/index.html)** (open `apps/shelfmark-library/evidence/layout/report/index.html` from a local checkout; full commands and facts in [`layout/README.md`](layout/README.md) and [`layout/layout-compare.txt`](layout/layout-compare.txt)).

| Workflow | Real Public Reference | ShelfMark Implemented (Full-Window Dataset, `1280×900`) | Layout |
|---|---|---|---:|
| **Catalog Search, Covers, Facets & Hold Placement (`#/catalog`)** | Live `https://openlibrary.org/search?q=algorithms` (2026-12-02) & ![BiblioCommons SFPL Reference](screenshots/01-ref-bibliocommons.png) | ![ShelfMark Catalog Full Window](screenshots/01-catalog-full-window.png)<br>*Per-title typographic cover thumbnails, format/year/call number, row-level Place Hold, format facets with counts, Available Now toggle, cardholder filter* | **0.81** |
| **Branch Locations & Room Time-Slot Availability Grid (`#/rooms`)** | Live `https://sfpl.org/locations` (2026-12-02) & ![LibCal Reference](screenshots/02-ref-libcal.png) | ![ShelfMark LibCal Slot Grid](screenshots/05-rooms-slot-grid.png)<br>*4-across branch cards with illustrations, date selector, clickable daily time-slot availability buttons per room, and separate My Bookings tab* | **0.74** |
| **Patron Borrowing & Fines (`#/borrowing`, `#/fines`)** | *N/A — behind patron library-card sign-in* | `03-borrowing-current-full-window.png`, `04c-fines-paid-receipt.png` | **N/A** |

*Navigation & persistence checks:* Direct hash routes (`#/catalog`, `#/borrowing`, `#/fines`, `#/rooms`), full page reload (`Page.reload()`), and browser Back/Forward (`history.back()` / `history.forward()`) are verified automatically in `examples/browser-evidence.cjs` with `0` console/page errors.

## 2. Ordered Write-Workflow Sequences (Start → Action → Result)

All screenshots below were captured on the **delivered 238-record `fixtures/full-window.json` dataset**:

1. **Catalog & Empty Search State**
   - `screenshots/01-catalog-full-window.png` — Catalog results with 24 distinguishable title-bearing covers, facets with counts, `Available Now` toggle, and row-level `Place Hold`.
   - `screenshots/01b-catalog-empty-state.png` — Empty search state (`No matching titles found`).
2. **Place Hold Sequence (`start → dialog → result`)**
   - `screenshots/02-hold-place-dialog.png` — Row-level `Place Hold` opens modal with Library Card & Pickup Branch selectors.
   - `screenshots/02b-hold-placed-result.png` — Confirmed hold placement (`Hold placed on "The Brass Astrolabe" for pickup at Westside Neighborhood Branch (Position #1)`).
3. **My Borrowing (Current vs. History Split + Pause / Cancel Hold)**
   - `screenshots/03-borrowing-current-full-window.png` — Concise `Current (8)` list separated from `History (147)` with `2 due soon` and `1 ready for pickup` summary badges and human-readable dates on every row.
   - `screenshots/03b-hold-pause-dialog.png` → `screenshots/03c-hold-paused-state.png` — Pause Hold dialog → confirmed `Paused` state with `Resume Hold` button.
   - `screenshots/03d-hold-cancel-dialog.png` — Cancel Hold confirmation modal.
   - `screenshots/03e-borrowing-history-returned.png` — `History (147)` returned loan detail hiding `"blocks renewal"` and showing full branch names (zero raw `br-*` IDs).
4. **Fines & Fees (Appeal + Payment Preview + Payment Receipt)**
   - `screenshots/04-fines-appeal-dialog.png` — Appeal / Dispute Fine modal.
   - `screenshots/04b-fines-pay-preview.png` → `screenshots/04c-fines-paid-receipt.png` — Payment preview modal showing card unblock status → confirmed payment with persisted receipt ID in status bar.
5. **LibCal-Style Room & Pass Booking Sequence**
   - `screenshots/05-rooms-slot-grid.png` → `screenshots/05b-rooms-book-dialog.png` — Daily time-slot bar → click slot → Reserve modal pre-filled with room/date/time.
   - `screenshots/05c-rooms-my-bookings.png` → `screenshots/05d-rooms-cancel-dialog.png` — Separate `My Bookings` view (Upcoming vs. collapsed Past Booking History) → Cancel Reservation confirmation dialog.
6. **Mobile Responsive Layout (`390×844`)**
   - `screenshots/06-mobile-390px.png` — All four navigation items (`Catalog`, `Borrowing`, `Fines`, `Rooms`) visible within `322px <= 390px`, zero clipping.

## 3. Dataset Realism & Zero Future Leakage (`fixtures/full-window.json`)

- **238 total records** (`loans: 109`, `holds: 45`, `fines: 13`, `room_bookings: 34`, plus 37 static catalog/branch/room/card records).
- Generated from per-cardholder borrowing habits (Maya, Nora, Leo) across opening days avoiding library holidays, with natural monthly volume variation (school terms, summer reading peak, quiet December) and **zero** fixed day-of-month templates, equal-step fines, `"Synthetic"` labels, or `br-*` IDs in notes.
- **Causal integrity:** Historical `checked_out` holds link to matching loans; all 12 historical overdue fines link via `loan_id` to genuinely late-returned loans at `$0.25/day` (or `$0.50/day` for equipment); 22/34 room bookings are normally completed (`confirmed`, `end_at < clock`) with realistic cancellations and no-shows recording full multi-entry `history`.
- **Zero future leakage:** Every checkout, return, hold placement, fine assessment/payment, and booking `created_at` is strictly `<= 2026-11-18T09:00:00+00:00` (and Leo's `blocked_fines` card has zero checkouts after `2026-10-28`). Two realistic advance reservations created on Nov 14 & Nov 16 are scheduled for Dec 2026.
