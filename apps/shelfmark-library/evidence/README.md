# ShelfMark Public Library (`apps/shelfmark-library`) — Delivery Evidence Index

This index documents the real Chromium GUI comparison, desktop (`1280×900`) and mobile (`390×844`) workflow sequences, full-window 2025–2026 synthetic dataset coverage, and portable Mail 1.3.0 integration evidence per [`docs/submission-evidence.md`](../../../docs/submission-evidence.md).

## 1. Environment & Capture Metadata

- **Browser:** `HeadlessChrome/153.0.8010.12` (Google Chrome for Testing, real Chromium CDP)
- **Viewports:** Desktop `1280×900` and Mobile `390×844` (verified mobile search input width: `193px`)
- **Web Host:** `runtime/web/server.cjs` (PALE runtime `1.6.0`, Core API `1.2.0`), started at `fixtures/clock.json` `initial_time: "2026-11-18T09:00:00+00:00"`
- **Synthetic run / account:** `sm-browser-evidence` / `acct-maya` (`person-maya`, managing `card-maya`, `card-leo`, `card-nora`)
- **Reproducible browser command:**
  ```bash
  CHROMIUM_BIN=/path/to/chrome-headless-shell node apps/shelfmark-library/examples/browser-evidence.cjs
  ```
- **Observed browser checks:** `0` uncaught `pageerror`s, `403` on direct browser `POST /api/call` to `env.reset`, lost-response retry `request_id` reuse, and stale-version conflict detection + auto-refresh.

## 2. Reference Product Comparison

| Reference | Source URL | Capture Date (UTC) | Workflow Illustrated | Intentional Differences in ShelfMark |
| :--- | :--- | :--- | :--- | :--- |
| San Francisco Public Library (BiblioCommons) | https://sfpl.bibliocommons.com/v2/search?query=ocean&searchType=smart | 2026-11-28 | Multi-branch catalog search with format/location facets, availability, and Place Hold action ([`01-ref-bibliocommons.png`](screenshots/01-ref-bibliocommons.png)) | ShelfMark is an independently branded synthetic municipal library portal using PALE's shared stylesheet. It adapts the BiblioCommons catalog/hold flow into a two-column master-detail workspace with per-branch copy status, synthetic cover & floorplan cards, linked household cards, and virtual-time hold suspension. |
| University of Arizona Libraries (LibCal) | https://libcal.library.arizona.edu/reserve | 2026-11-28 | Space search filtered by branch location, room type, and capacity ([`02-ref-libcal.png`](screenshots/02-ref-libcal.png)) | ShelfMark integrates both study rooms and museum pass pools in one view with branch/kind/capacity/amenity filters, date/time pickers defaulted relative to `virtual_now`, and cancellation cutoff warnings. |

![BiblioCommons reference](screenshots/01-ref-bibliocommons.png)
![LibCal reference](screenshots/02-ref-libcal.png)

## 3. Ordered Chromium GUI Workflow Sequences

1. **Catalog & Per-Branch Availability (`03-catalog-detail.png`):** Two-column master-detail view with Format, Branch, and Available Now filters, per-branch copy status (`Checked Out`, `On Hold Shelf`), and rendered cover & branch-map PNG thumbnails.
   ![Catalog detail](screenshots/03-catalog-detail.png)
2. **Hold Placement & Blocked-Card Denial (`04-hold-blocked-and-place.png`):** Attempting to place a hold on Leo Lin's blocked child card (`card-leo`) shows a plain-language explanation inside the modal (`ACCOUNT_BLOCKED` — unpaid fines including disputed fines awaiting review have reached the $10.00 threshold). Switching to Maya Lin's active card commits the hold with a plain-language receipt.
   ![Hold blocked and place](screenshots/04-hold-blocked-and-place.png)
3. **Holds Redirect, Disabled Exhausted Renewal, & Queue-Blocked Renewal (`05-holds-loans-renewal-blocked.png`):** Redirected `hld-402` to Oakridge Tech & Study Annex via `hold.change_branch`, verified `Renew Loan` is disabled on exhausted loan `ln-304` (`1 of 1 used`), and clicked `Renew Loan` on `ln-303` (`Atlas of Watershed Restoration`), displaying the plain-language queue-blocked banner.
   ![Holds and loans renewal blocked](screenshots/05-holds-loans-renewal-blocked.png)
4. **Fine Payment Preview & Unblock Impact (`06-fines-payment-preview.png`):** Clicking `Preview Payment ($14.50)` on Leo Lin's card calls `shelfmark-library.fine.preview_payment` first, displaying itemized fines, total due, remaining balance (`$0.00`), and unblock impact before confirming payment (`fine.pay`) for a receipt.
   ![Fine payment preview](screenshots/06-fines-payment-preview.png)
5. **Study Room Reservation (`07-rooms-booked.png`):** LibCal-style filters (`All Branches`, `Rooms & Passes`, `Any Size`, `Any Amenity`), relative date defaulting to tomorrow (`2026-11-19`) from `virtual_now`, committing confirmation `SM-RM-203`.
   ![Room booked](screenshots/07-rooms-booked.png)
6. **Stale-Version Conflict & Auto-Refresh (`08-stale-version-conflict.png`):** An independent MCP write (`hold.suspend` on `hld-403`) advances the backend version while the browser holds a stale state; clicking `Renew Loan` surfaces the plain-language conflict banner and automatically refreshes the portal.
   ![Stale version conflict](screenshots/08-stale-version-conflict.png)
7. **Responsive Mobile Layout at `390×844` (`09-mobile-390px.png`):** Verified labeled search input stays `193px` wide with clean stacked navigation and cards.
   ![Mobile 390px view](screenshots/09-mobile-390px.png)

## 4. Full-Window Environment Dataset Coverage (2025-01-01 to 2026-12-31)

- **Delivered datasets (kept explicitly distinct):**
  - `fixtures/minimal.json` (manifest: [`contribution/dataset.json`](../contribution/dataset.json)): 54-record smoke fixture used by unit tests and `app:verify`.
  - `fixtures/full-window.json` (separate manifest: [`contribution/dataset.full-window.json`](../contribution/dataset.full-window.json)): **198 total 100% synthetic `authored` records** (SHA-256 `b65d81036fd844153dd5b199ad80f0bad06550aea424e3f1c2e5cb03b793b094`; 37 static catalog/branch/room/card records + 161 dated activity records: 54 loans, 53 holds, 27 fines, 27 room bookings) spanning **all 24 months (`2025-01`–`2026-12`)** with **160 global deduplicated distinct UTC dates** and **0 missing months**.
  - **As-of-clock boundary note:** `fixtures/full-window.json` covers the full 2025–2026 Environment window rather than an as-of snapshot at `fixtures/clock.json` (`2026-11-18T09:00:00+00:00`). Tasks reusing it for pre-session history should filter to a strict pre-session subset or stage later records via Infra events.
- **Reproducible calculation & live MCP load/query verification:**
  ```bash
  node apps/shelfmark-library/examples/coverage-report.cjs
  ```
  Verified live `env.load_seed` -> `status: "ready"`, followed by MCP queries returning 54 loans, 53 holds, 27 fines, and 27 room bookings.
