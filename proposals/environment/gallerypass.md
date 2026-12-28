# Environment Track proposal

**PR title format:** `[Environment Proposal] [<Domain>] <App or website name>`

Example: `[Environment Proposal] [Work & business] Google Calendar`

Copy this template to `proposals/environment/<slug>.md`. Keep the overview concise. The construction plan defines the scope, deliverables, quality checks and effort that reviewers will follow through implementation and merge in this same PR.

## 1. App and domains

- **Authors / GitHub handles (required):** Haoyang Su (`@Hoyant-Su`)
- **Reference app or website / URL (required):** GalleryPass — an independent simulated art museum visitor, membership, and collection workspace (`apps/gallerypass`, `app_id: "gallerypass"`, tools `gallerypass.*`) grounded in real CC0 public-domain artworks, departments, and gallery assignments from The Metropolitan Museum of Art Open Access Collection API (`https://collectionapi.metmuseum.org/public/collection/v1/`) and published visitor and membership policies from `https://www.metmuseum.org/plan-your-visit` and `https://www.metmuseum.org/join-and-give/membership`. *GalleryPass is a simulated research environment and is not affiliated with or endorsed by The Metropolitan Museum of Art; real CC0 public-domain artwork metadata and images are reused under CC0 1.0 Universal with attribution to The Metropolitan Museum of Art Open Access program.*
- **Primary domain (required):** Media & entertainment
- **Secondary domains (optional):** None

### Domain names

Use the exact names from the [homepage](../../README.md#environment-domains). Choose one primary domain and optional secondary domains; list the primary first in the PR title and join others with ` + `.

<table>
<tr><td>💳 <strong>Money &amp; insurance</strong></td><td>🛍️ <strong>Shopping &amp; groceries</strong></td><td>✈️ <strong>Travel &amp; commuting</strong></td></tr>
<tr><td>🩺 <strong>Health &amp; care</strong></td><td>🍽️ <strong>Food &amp; dining</strong></td><td>💬 <strong>Social &amp; communities</strong></td></tr>
<tr><td>🏠 <strong>Home &amp; utilities</strong></td><td>🏛️ <strong>Public service &amp; law</strong></td><td>🎬 <strong>Media &amp; entertainment</strong></td></tr>
<tr><td>📚 <strong>Learning &amp; research</strong></td><td>💼 <strong>Work &amp; business</strong></td><td>📰 <strong>News &amp; information</strong></td></tr>
<tr><td>🌤️ <strong>Weather &amp; outdoors</strong></td><td>🎮 <strong>Games &amp; play</strong></td><td>🏃 <strong>Fitness &amp; wellbeing</strong></td></tr>
</table>

## 2. What you plan to build

Briefly describe the main workflows and why this environment would be useful for personal-agent tasks.

**✍️ Your answer (required):**

`gallerypass` (**GalleryPass**) is an independent, fictional museum visitor, membership, and collection companion web app and MCP plugin (`apps/gallerypass`, tools `gallerypass.*`, events `gallerypass.*`). Every page displays a visible footer notice: *"GalleryPass is a simulated museum companion app for research and is not affiliated with or endorsed by The Metropolitan Museum of Art. Public-domain artwork records and photographs are sourced from The Metropolitan Museum of Art Open Access Collection under CC0 1.0."* GalleryPass never uses museum logos or trademarks; real CC0 artwork titles, artists, dates, departments, accession numbers, gallery numbers, and public-domain photographs come from `https://collectionapi.metmuseum.org/public/collection/v1/`, while the visitor's personal membership, admission orders, exhibition preview reservations, saved gallery itineraries, and study-room viewing appointments are private synthetic records seeded per task.

Core reusable workflows (entities, state transitions, and confirm/modify/cancel/error paths):

1. **Collection, exhibition, and gallery-status lookup (read-only):** Search real CC0 artworks by title, artist, department, medium, culture, period, and gallery number; inspect whether an artwork is currently on view, temporarily off view due to gallery renovation, or on loan; inspect exhibition schedules, Member Preview dates, and daily museum hours (Fifth Avenue and The Cloisters).
2. **Timed admission & Pay-What-You-Wish ticketing:** Entity `ticket_order` (`confirmed` -> `rescheduled` -> `checked_in`, or `confirmed`/`rescheduled` -> `cancelled` / `expired`).
   - Visitors select venue date, arrival slot, and visitor categories (`adult`, `senior_65_plus`, `student_out_of_state`, `student_ny_nj_ct`, `disability`, `care_partner`, `child_12_and_under`, `ny_resident_pwyw`).
   - Enforces published residency and channel rules: New York State residents and NY students may book Pay-What-You-Wish (`>= $0.01`) online when a verified NY billing ZIP is on file; New Jersey and Connecticut students are eligible for Pay-What-You-Wish **in person only** and cannot claim `$0.01` online (`IN_PERSON_ONLY_PWYW`); fixed rates apply to non-qualifying visitors (`$30` Adult, `$22` Senior/Disability, `$17` out-of-state Student, `$0` Children `<= 12` and Care Partners).
   - Supports one-click rescheduling to another open date/time slot before the visit date and self-service cancellation under GalleryPass's app-level cutoff (`>= 24 hours` before slot start). Error paths: booking on a closed museum day (Wednesdays at Fifth Avenue; `MUSEUM_CLOSED`), claiming online PWYW without NY billing residency (`RESIDENCY_NOT_ELIGIBLE`), rescheduling/cancelling past cutoff (`MODIFICATION_CUTOFF_PASSED`), or exceeding per-order group cap (`GROUP_LIMIT_EXCEEDED`).
3. **Membership, renewal & Member Preview guest reservations:** Entities `membership` (`active` -> `expired` -> `active`, or `active` -> `upgraded`) and `preview_reservation` (`confirmed` -> `cancelled` / `used`).
   - Manages published membership tiers (`global` `$90/yr` outside 200-mile radius, `individual` `$120/yr` 1 card + 1 guest, `dual` `$220/yr` 2 cards + 2 guests up to 9 total with children `<= 17`, `family` `$230/yr` 2 cards + 2 guests + family studio mornings, `enthusiast` `$600/yr` 2 cards + 4 guests).
   - Visitors enroll, upgrade tiers (paying prorated difference), toggle auto-renewal before expiration, or reserve limited-capacity Member Preview Day / Weekend Member Morning (`09:00–10:00`) slots for themselves and eligible guests.
   - Error paths: choosing `global` membership with an address inside 200 miles (`DISTANCE_INELIGIBLE`), reserving more guests than the active tier allowance (`GUEST_QUOTA_EXCEEDED`), booking a Member Preview slot with an expired membership (`MEMBERSHIP_EXPIRED`), or double-booking overlapping preview slots (`SLOT_CONFLICT`).
4. **Personal gallery itineraries & audio-guide routes:** Entity `itinerary` (`draft` -> `saved` -> `archived`).
   - Visitors assemble ordered lists of real artworks (`object_id`) for an upcoming visit, tag gallery numbers and audio-guide stops, and audit the itinerary against live gallery closures or artwork loans. When a gallery-closure event arrives (`gallerypass.gallery.status_changed`), affected stops are flagged automatically so an agent can swap in an open gallery or reschedule the visit.
5. **Study Room / Print-Viewing appointment requests:** Entity `study_appointment` (`requested` -> `approved` / `declined`, or `requested`/`approved` -> `cancelled`).
   - Researchers and collectors submit requests to view up to 5 works on paper or off-view objects from the collection, specifying a target weekday date at least 14 calendar days ahead (GalleryPass app rule reflecting curatorial retrieval lead time). Curatorial decisions arrive via `gallerypass.study.decided`.
   - Error paths: requesting fewer than 14 days ahead (`LEAD_TIME_TOO_SHORT`), exceeding 5 objects per appointment (`OBJECT_LIMIT_EXCEEDED`), requesting an artwork currently on external loan (`OBJECT_ON_LOAN`), or cancelling an already completed appointment (`APPOINTMENT_FINALIZED`).

### Published Museum Rules vs. GalleryPass App Rules

Every policy carries explicit effective dates across `2025-01-01` through `2026-12-31` and is grounded in verified primary pages checked on `2026-12-28`, or explicitly marked as a GalleryPass **App rule**:

| Rule | Value | Effective Dates | Source Page | Date Read | Basis |
| :--- | :--- | :--- | :--- | :--- | :--- |
| General admission prices | Adult `$30`, Senior (65+) `$22`, Disability `$22` (Care Partner free in person), Out-of-state Student `$17`, Children `<= 12` free, Members free | `2025-01-01` – `2026-12-31` | `https://www.metmuseum.org/plan-your-visit` | `2026-12-28` | Official Met policy |
| Pay-What-You-Wish eligibility & channel | NY State residents and NY students: online (with NY billing address) or in person (`>= $0.01`); NJ and CT students: **in person only** with valid student ID | `2025-01-01` – `2026-12-31` | `https://www.metmuseum.org/plan-your-visit` | `2026-12-28` | Official Met policy |
| Same-day dual-location entry | Admission tickets include same-day entry to both Fifth Avenue and The Cloisters plus special exhibitions | `2025-01-01` – `2026-12-31` | `https://www.metmuseum.org/plan-your-visit` | `2026-12-28` | Official Met policy |
| Weekly closure day | Main Fifth Avenue building closed Wednesdays (except designated holiday openings) | `2025-01-01` – `2026-12-31` | `https://www.metmuseum.org/plan-your-visit` | `2026-12-28` | Official Met policy |
| Membership tiers & annual fees | Global `$90` (outside 200 miles, 1+1 guest), Individual `$120` (1+1 guest), Dual `$220` (2+2 guests, up to 9 with children `<= 17`), Family `$230` (2+2 guests + studio mornings), Enthusiast `$600` (2+4 guests) | `2025-01-01` – `2026-12-31` | `https://www.metmuseum.org/join-and-give/membership` | `2026-12-28` | Official Met policy |
| Member Preview & Weekend Mornings | Active members get Member Preview Days before public opening and Weekend Member Mornings `09:00–10:00 America/New_York` | `2025-01-01` – `2026-12-31` | `https://www.metmuseum.org/join-and-give/membership` | `2026-12-28` | Official Met policy |
| Timed ticket self-service cancel / reschedule window | Free online reschedule or refund until `24 hours` before slot start; non-refundable within 24 hours | `2025-01-01` – `2026-12-31` | N/A | `2026-12-28` | **App rule** — provides deterministic modification/cancellation boundary tests |
| Study-room appointment advance lead time & object cap | Must be requested `>= 14 calendar days` ahead; max `5` collection objects per request | `2025-01-01` – `2026-12-31` | N/A | `2026-12-28` | **App rule** — models curatorial retrieval lead time and bounded multi-object conflicts |

**Personal-agent value and reuse across distinct tasks:** Museum visits combine personal residency/student eligibility, guest-count budgets, exhibition calendars, and dynamic gallery closures:
- Planning a Saturday family visit when a visiting cousin is a New Jersey university student: recognizing NJ students cannot book `$0.01` Pay-What-You-Wish online, comparing fixed `$17` online vs. upgrading an Individual membership (`1` guest) to Dual (`2` guests) before a Member Preview weekend.
- Detecting via `gallerypass.gallery.status_changed` that Gallery `822` (housing Van Gogh's *Wheat Field with Cypresses*, ID `436535`) closed for climate maintenance the morning of a guest tour, checking Calendar for an open afternoon, swapping in Gallery `638` (*The Harvesters*, ID `435809`), and emailing the updated itinerary.
- Preparing a researcher's Study Room request 16 days before a New York conference, filtering out an artwork on external loan, submitting the request, and processing curatorial approval delivered via `gallerypass.study.decided` and Mail.

**Overlap check (verified 28 December 2026 against `proposals/proposal-list.md`):** Zero existing proposals reference The Metropolitan Museum of Art or its CC0 Open Access Collection API. Portland Art Museum (`#453`) covers a small single-venue regional museum; GalleryPass uniquely models the dual-venue Fifth Avenue/Cloisters admission structure, NY/NJ/CT Pay-What-You-Wish channel eligibility, five-tier membership guest/preview quotas, CC0 artwork-level gallery closure tracking, and curatorial Study Room appointment workflows.

## 3. Potential app connections

- **Internal personal apps (required):**
  - **Mail (`examples/apps/mail`, `app_id: "mail"`, version `1.3.0`, `contract_revision: "0.4.0"`, optional delivered integration):** Receives plain-text notifications from `gallerypass` (timed-ticket confirmations/cancellations, membership renewal/upgrade receipts, gallery-closure alerts affecting saved itineraries, and Study Room adjudication notices) via the shared Messaging router (`channel: "channel.email"`, `envelope: "cloudevents/1.0"`, `event_type: "org.pale.mail.notification.v1"`, `schema_id: "urn:pale:email-message:2"`, `payload_schema_id: "urn:pale:email-payload:1"`, `mcp_tool: "env.apply_event"`, `operation: "mail.receive_notification"`, `content.asset_ids: []`). Runs completely standalone when Mail is not enabled.
  - **Calendar (`examples/apps/calendar`, `app_id: "calendar"`, version `1.3.0`, optional separate Agent tool use only):** Calendar has no messaging receiver; `gallerypass` does not publish to Calendar. An Agent may independently call `calendar.list`, `calendar.freebusy`, `calendar.create`, or `calendar.update` to coordinate timed museum slots and Member Preview mornings with travel and personal schedules.
  - **Contacts / Notes / Tasks:** None required in v1.
- **Other apps and websites (required):** None required.

### Integration details

- **Operations and access (required):**
  - **Agent MCP tools (`service.cjs --role agent`, `tools.json`):**
    - Reads (never mutate state): `gallerypass.artwork.search`, `gallerypass.artwork.get`, `gallerypass.exhibition.list`, `gallerypass.gallery.status`, `gallerypass.membership.get`, `gallerypass.ticket.list`, `gallerypass.preview.list`, `gallerypass.itinerary.list`, `gallerypass.study.list`.
    - Writes (all require `expected_version` and `request_id`): `gallerypass.ticket.book`, `gallerypass.ticket.reschedule`, `gallerypass.ticket.cancel`, `gallerypass.membership.enroll_or_upgrade`, `gallerypass.membership.set_autorenew`, `gallerypass.preview.reserve`, `gallerypass.preview.cancel`, `gallerypass.itinerary.create`, `gallerypass.itinerary.update`, `gallerypass.itinerary.delete`, `gallerypass.study.request`, `gallerypass.study.cancel`.
  - **Agent Web GUI (`pale.web` v1 via `runtime/web/server.cjs`):** Independent GalleryPass interface (Overview, CC0 Collection Browser, Exhibitions & Previews, Timed Tickets, Membership & Guest Passes, My Itineraries, Study Room) calling only Agent MCP tools via `/api/call` with CSRF protection, zero Infra controls, and double-click guards on booking, upgrade, and cancellation confirmation dialogs.
  - **Infra MCP operations (`service.cjs --role infra`):** `env.load_seed`, `env.apply_event`, `env.reset`, `env.snapshot`, `env.event_status`, `env.validate_bundle`.
  - **Reviewer view (`gui/src/view.js`):** Read-only host reviewer projection separate from the CUA Web GUI.
- **State and lifecycle (required):**
  - **Isolation:** Strictly isolated by `(run_id, app_id)` in shared PALE Core (`core_api_version: "1.2.0"`), bound to one visitor account (`fixtures/binding.json` `owner_person_id`).
  - **Commit evidence & concurrency:** Every write returns `{ status: "committed", version, receipt, ... }` (or `duplicate: true` on `request_id` replay) and rejects stale `expected_version` with `version_conflict`. Reads never mutate state; clock-driven transitions (membership expiration, past ticket/preview slot expiry) derive deterministically from `ctx.virtual_now` in `America/New_York`.
  - **Reset boundary:** `reset_scope: "app_instance"` restores only `gallerypass` state and assets to baseline without affecting Mail or Calendar.
- **Events and notifications (required):**
  - **Messaging direction:** Send-only (`publishes` on `channel.email`; `receives: []`).
  - **Accepted external events (`env.apply_event`, 3 handlers; explicit UTC offsets; domain selectors so prewritten events reach dynamically created Agent records):**
    1. `gallerypass.gallery.status_changed`: Closes or reopens a museum gallery (`gallery_number`) or places an `object_id` on external loan.
       Example: `{"event_id":"evt-gp-gal-1","at":"2026-11-14T08:30:00-05:00","operation":"gallerypass.gallery.status_changed","payload":{"gallery_number":"822","status":"closed","reason":"Climate system maintenance","reopen_date":"2026-11-22"}}`
       Effect: Updates gallery/artwork availability, flags impacted saved itineraries, and sends a `channel.email` alert if an itinerary or upcoming visit includes that gallery. Unknown gallery numbers record an App-state `event_outcomes[]` entry (`no_matching_gallery`) without crashing.
    2. `gallerypass.exhibition.capacity_updated`: Updates remaining capacity or adds a Member Preview slot for an exhibition (`exhibition_id`).
       Example: `{"event_id":"evt-gp-exh-1","at":"2026-11-15T10:00:00-05:00","operation":"gallerypass.exhibition.capacity_updated","payload":{"exhibition_id":"exh-2026-dutch-masters","slot_id":"prev-2026-11-21-0900","remaining_spots":4}}`
       Effect: Updates slot inventory in place; unknown IDs record `no_matching_exhibition` in `event_outcomes[]`.
    3. `gallerypass.study.decided`: Adjudicates an open Study Room appointment (`status === "requested"`), matching dynamically via **`match_by`** (`{"visit_date": "YYYY-MM-DD", "object_id": 436535}` or `{"visit_date": "YYYY-MM-DD"}`) so prewritten events decide Agent-submitted requests without knowing generated IDs.
       Example: `{"event_id":"evt-gp-study-1","at":"2026-11-10T15:00:00-05:00","operation":"gallerypass.study.decided","payload":{"match_by":{"visit_date":"2026-11-26","object_id":436535},"decision":"approved","room_assignment":"Drawings & Prints Study Room B","note":"Approved for 14:00 viewing."}}`
       Effect: Transitions matched appointment to `approved`/`declined` and sends a `channel.email` notice. No-match records `no_matching_appointment` in `event_outcomes[]`; multiple matches resolve deterministically to the earliest submitted open request (`submitted_at` ascending, tie-break `appointment_id` ascending) and record `multiple_match_policy: "oldest_open"` in `event_outcomes[]`.
  - **Virtual-time rules:** All date/time checks (`24h` ticket cutoff, `14-day` study-room lead time, Wednesday closure, membership expiry, preview-slot expiry) use `ctx.virtual_now` in `America/New_York`; never `Date.now()`.
  - **Example outbound Mail payload (`urn:pale:email-payload:1`):**
    `{"channel":"channel.email","recipient":{"kind":"person_ref","id":"person-maya"},"source_object":{"app_id":"gallerypass","account_id":"acct-maya","object_type":"study_appointment","object_id":"sty-201"},"content":{"title":"GalleryPass Study Room Approved (#sty-201)","body":{"format":"text/plain","text":"Your Study Room viewing request for 2026-11-26 has been approved in Drawings & Prints Study Room B."},"asset_ids":[]},"extensions":[]}`
- **Shared data and dependencies (required):**
  - **Shared IDs:** Reuses `fixtures/binding.json` (`account_id`, `owner_person_id`, `people[]`).
  - **Media & assets (verified CC0 1.0 & Wikimedia Commons CC BY-SA images only; `<= 16` local assets, `<= 750 KiB`):**
    - Verified real CC0 artwork photographs (`isPublicDomain: true`, CC0 1.0 Universal, fetched from `https://collectionapi.metmuseum.org/public/collection/v1/objects/{id}` on `2026-12-28`):
      - ID `436535` — *Wheat Field with Cypresses*, Vincent van Gogh (Gallery `822`, European Paintings).
      - ID `436121` — *A Woman Seated beside a Vase of Flowers*, Edgar Degas (Gallery `810`, European Paintings).
      - ID `459080` — *Erasmus of Rotterdam*, Hans Holbein the Younger (Gallery `953`, Robert Lehman Collection).
      - ID `11417` — *Washington Crossing the Delaware*, Emanuel Leutze (Gallery `760`, The American Wing).
      - ID `437879` — *Study of a Young Woman*, Johannes Vermeer (Gallery `614`, European Paintings).
      - ID `435809` — *The Harvesters*, Pieter Bruegel the Elder (Gallery `638`, European Paintings).
    - Exterior venue photograph: `File:Metropolitan_Museum_of_Art_(The_Met)_-_Central_Park,_NYC.jpg` (`https://commons.wikimedia.org/wiki/File:Metropolitan_Museum_of_Art_(The_Met)_-_Central_Park,_NYC.jpg`, author `Hugo Schneider`, license `CC BY-SA 2.0`).
    - All assets are stored locally, attributed per file in `NOTICE` and `contribution/assets.catalog.json`, with `ASSET_MISSING` fallback tested via `ctx.assets.read()`.
  - **Standalone guarantee:** Runs offline with only `apps/gallerypass/`, pinned PALE runtime (`1.6.0` / `core_api_version: 1.2.0`), and optional `examples/apps/mail` (`1.3.0`).

## 4. Construction plan and effort

### Page-to-Reference-Page Map

| GalleryPass Page | Reference Page | Notes |
| :--- | :--- | :--- |
| Overview & Hours | `https://www.metmuseum.org/plan-your-visit` | Public visitor hours, admission chart, and dual-venue overview under independent GalleryPass branding |
| CC0 Collection Browser | `https://www.metmuseum.org/art/collection` | Public collection search, department filter, and gallery status view using verified CC0 artworks |
| Exhibitions & Previews | `https://www.metmuseum.org/exhibitions` | Public exhibition schedule and Member Preview Day slot availability |
| Membership & Guest Passes | `https://www.metmuseum.org/join-and-give/membership` | Published five-tier membership comparison, upgrade, and auto-renew settings |
| Timed Tickets & PWYW Checkout | `N/A` (interactive checkout flow) | Independent visitor booking, reschedule, and 24-hour cancel flow with double-click guards |
| My Itineraries & Study Room | `N/A` (authenticated account workspace) | Saved artwork routes, closure warnings, and 14-day Study Room requests |

**✍️ Work breakdown (required):**

| Workstream | Planned work and scale | Deliverable / quality check | Effort (person-days) |
| :--- | :--- | :--- | :--- |
| Web / app construction | Build `apps/gallerypass/` MCP plugin (`plugin.cjs`, `service.cjs`, `tools.json`, JSON schemas) and independent `pale.web` GUI (`gui/index.html`, `gui/src/app.js`, `gui/src/view.js`) with all 6 views, non-affiliation notice, and confirmation double-click guards. Capture public reference comparisons and run `pale-env:gui-layout-compare`. | All 21 MCP operations pass schema and business tests; headless Chromium verification at `1440px` and `390px` passes with 0 console errors, 0 broken CC0 images, and ordered `evidence/gui/` captures. | 2.5–3.0 |
| Data and image collection | Collect `>= 180` real CC0 public-domain artworks across `>= 8` real departments and gallery numbers via `https://collectionapi.metmuseum.org/public/collection/v1/departments` and `/objects/{id}` (`isPublicDomain === true`), plus `<= 16` resized local CC0 artwork thumbnails and the verified Wikimedia Commons venue photo (`<= 750 KiB` total). | `evidence/data/real-data.json` manifest, `pale-env:env-real-data` table, verbatim preservation of real Met accession/title/artist/gallery metadata, and per-file license entries in `NOTICE` and `contribution/assets.catalog.json`. | 1.0–1.5 |
| Synthetic data and assets | Build `fixtures/minimal.json` (~60 records) and `fixtures/full-window.json` (`>= 450` records covering all 24 months `2025-01-01` – `2026-12-31`): exhibition schedules, historical gallery maintenance windows, and synthetic private visitor history (past ticket orders, membership renewals, preview reservations, saved itineraries, Study Room requests) with zero PII. | `scripts/check_real_data.py` and `examples/coverage-report.cjs` pass with 24/24 months covered and clean `real`/`synthetic` provenance separation. | 1.0 |
| App integrations | Implement send-only `channel.email` publisher verified against pinned `examples/apps/mail` (`1.3.0`) via `examples/mail-integration.cjs`. | End-to-end delivery verified for ticket booking, gallery-closure alert, and Study Room adjudication, including retry deduplication, unauthorized-recipient rejection, and `stop_run: true` on `unknown_outcome`. | 0.5–1.0 |
| Dynamic event acceptance | Verify prewritten `gallerypass.study.decided` (`match_by` visit_date/object_id) and `gallerypass.gallery.status_changed` reach Agent-created Study Room requests and itineraries, including no-match and `oldest_open` multiple-match App-state outcomes. | Dedicated `node:test` cases passing 100% against persisted snapshots and Core audit logs. | 0.5 |
| Validation and reset | Complete `tests/business.test.cjs` covering all 5 workflows, residency/PWYW channel rules, membership tier quotas, virtual-time cutoffs, version conflicts, idempotency, `ASSET_MISSING`, and `env.reset` isolation; run `cli.cjs verify` standalone and `--with examples/apps/mail`. | 100% pass on `cli.cjs verify`, `tests/business.test.cjs`, GUI audit, and `env-real-data`, indexed with exact `package_sha256`. | 1.0–1.5 |

- **Milestones, owners and dependencies (required):**
  1. **M1 — Design approval (Owner: `@Hoyant-Su`, waiting on `/approve-plan`):** Confirm GalleryPass scope, published vs. app rules, CC0 asset manifest, and dynamic selectors.
  2. **M2 — CC0 collection & asset capture (Days 1–2 after approval):** Fetch verified CC0 artworks and resized thumbnails from the Met Open Access API and generate `env-real-data` manifest.
  3. **M3 — Core MCP plugin, fixtures & Mail integration (Days 3–5):** Implement all 21 operations, 3 event handlers, 24-month evaluation dataset, and Mail integration checks.
  4. **M4 — Web GUI, Chromium verification & submission (Days 6–8):** Build `pale.web` GUI, verify desktop/mobile layouts and `cli.cjs verify`, and submit via `/submit-implementation`.
  5. **Platform dependencies:** None blocking v1 (Core `1.2.0`, `pale.web`, and `examples/apps/mail` `1.3.0` already exist on `main`).
- **Resources and total effort (required):** Total 6.5–8.5 person-days by `@Hoyant-Su`. Cost: `$0` (zero-auth Met Open Access API & Wikimedia Commons). Footprint: `<= 2 MiB` committed package (`<= 750 KiB` local CC0 images). Compute: CPU-only Node.js (`>= 18`).
- **Scope boundary and open questions (required):**
  - **Excluded/deferred from v1:** Real payment card processing, museum-store retail e-commerce, group-tour bus permitting (`>= 15` visitors), and Calendar push delivery.
  - **Open questions:** Confirm whether 8 departments (`>= 180` CC0 artworks) is the preferred default catalog size or if reviewers want a narrower 4-department focus.
- **License and external dependencies (required):**
  - **Code:** MIT.
  - **Public collection data & artwork images:** CC0 1.0 Universal via The Metropolitan Museum of Art Open Access Collection API (`https://collectionapi.metmuseum.org/public/collection/v1/`), restricted strictly to records where `isPublicDomain === true`.
  - **Venue photo:** Wikimedia Commons `CC BY-SA 2.0` (`Hugo Schneider`), attributed in `NOTICE` and `contribution/assets.catalog.json`.
  - **Runtime dependencies:** Pinned PALE runtime (`1.6.0` / `core_api_version: 1.2.0`) and optional `examples/apps/mail` (`1.3.0`); zero network calls at run time.
