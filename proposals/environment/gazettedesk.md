# Environment Track proposal

**PR title format:** `[Environment Proposal] [<Domain>] <App or website name>`

Example: `[Environment Proposal] [Work & business] Google Calendar`

Copy this template to `proposals/environment/<slug>.md`. Keep the overview concise. The construction plan defines the scope, deliverables, quality checks and effort that reviewers will follow through implementation and merge in this same PR.

## 1. App and domains

- **Authors / GitHub handles (required):** Haoyang Su (`@Hoyant-Su`)
- **Reference app or website / URL (required):** GazetteDesk — an independent simulated federal regulatory monitoring, effective-date compliance, and public-meeting workspace (`apps/gazettedesk`, `app_id: "gazettedesk"`, tools `gazettedesk.*`) grounded in real 2025–2026 Federal Register documents, agencies, CFR citations, effective dates, and Sunshine Act meeting notices from the official U.S. Federal Register Public REST API (`https://www.federalregister.gov/api/v1/documents.json`) and published APA/CRA/Sunshine Act statutory rules (`https://www.federalregister.gov`). *GazetteDesk is a simulated research environment and is not affiliated with or endorsed by the Office of the Federal Register, NARA, or the U.S. Government Printing Office; Federal Register records are works of the U.S. federal government in the public domain under 17 U.S.C. § 105.*
- **Primary domain (required):** Public service & law
- **Secondary domains (optional):** News & information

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

`gazettedesk` (**GazetteDesk**) is an independent, fictional federal regulatory tracker and compliance companion web app and MCP plugin (`apps/gazettedesk`, tools `gazettedesk.*`, events `gazettedesk.*`). Every page displays a visible footer notice: *"GazetteDesk is a simulated regulatory monitoring workspace for research and is not affiliated with or endorsed by the Office of the Federal Register or NARA. Public regulatory notices and citations are sourced from the U.S. Federal Register Public API (U.S. Government public domain)."* GazetteDesk never uses federal agency seals or branding; all real regulatory documents—Final Rules, Proposed Rules, Presidential Documents, and Agency Notices across `2025-01-01` through `2026-12-31`—retain their real Federal Register document numbers, agency slugs, CFR parts, publication dates, effective dates, and comment-close dates from `https://www.federalregister.gov/api/v1/documents.json`, while the user's personal CFR/agency watchlists, compliance checklists, Sunshine Act public-meeting RSVPs, and document binders are private synthetic records seeded per task.

Core reusable workflows (entities, state transitions, and confirm/modify/cancel/error paths):

1. **Federal Register search & CFR/effective-date inspection (read-only):** Search real 2025–2026 documents by keyword, document number (`2026-xxxxx`), document type (`RULE`, `PRORULE`, `NOTICE`, `PRESDOCU`), agency slug (e.g., `fcc`, `epa`, `fda`, `sec`, `osha`, `dot`), CFR title/part, `significant` / CRA major-rule status, publication date range, and upcoming effective-date or comment-close window.
2. **Agency & CFR watchlist subscriptions:** Entity `subscription` (`active` -> `paused` -> `active` or `deleted`).
   - Users create, edit (agencies, CFR titles/parts, document types, digest cadence `immediate` / `daily` / `weekly`), pause, resume, or delete regulatory alert subscriptions.
   - Error paths: duplicate identical filter criteria (`DUPLICATE_SUBSCRIPTION`), unrecognized agency slug or CFR title outside `1–50` (`INVALID_FILTER`), or mutating a deleted subscription (`NOT_FOUND`).
3. **Rule compliance checklists & effective-date tracking:** Entity `compliance_item` (`open` -> `in_progress` -> `completed`, or `open`/`in_progress` -> `waived` / `superseded`).
   - Users attach a compliance checklist item to a published Final Rule or Presidential Document, inheriting its statutory effective date (`effective_on`, respecting APA `>= 30-day` delayed effective date for non-major rules and CRA `>= 60-day` delay for major rules unless good-cause/immediate exception is recorded on the document) and assigning an internal review deadline (`due_date <= effective_on`).
   - When an agency publishes a correction, stay, or effective-date delay event (`gazettedesk.document.amended`), linked compliance items automatically surface the revised `effective_on` and flag outdated internal deadlines.
   - Error paths: setting an internal compliance due date after the rule's binding `effective_on` (`DUE_AFTER_EFFECTIVE_DATE`), marking a superseded rule item complete without acknowledging the superseding document (`DOCUMENT_SUPERSEDED`), or duplicate active item for the same `(document_number, cfr_part)` (`DUPLICATE_COMPLIANCE_ITEM`).
4. **Sunshine Act public-meeting RSVP & speaker-slot registration:** Entity `meeting_rsvp` (`registered` -> `confirmed` / `waitlisted` -> `cancelled` or `expired`).
   - Tracks real Federal Register agency public-meeting notices (published with Sunshine Act `>= 7 calendar days` advance notice). Users register for attendance or request a public-comment speaker slot before the meeting's published `rsvp_cutoff`, edit attendance mode (`virtual` vs `in_person`), or cancel before cutoff.
   - Error paths: registering after `rsvp_cutoff` (`RSVP_CLOSED`), requesting a speaker slot after the earlier speaker-registration cutoff (`SPEAKER_CUTOFF_PASSED`), or modifying a cancelled/past meeting RSVP (`MEETING_FINALIZED`).
5. **Research binders & annotated regulatory dossiers:** Entity `binder` (`active` -> `archived`) with clipped `document_number` entries and user annotations (`impact_level`, `notes`). Supports clipping, tagging, detaching, and exporting a structured summary for a household business, clinic, or compliance team.

### Published Federal Register / Statutory Rules vs. GazetteDesk App Rules

Every rule carries explicit effective dates across `2025-01-01` through `2026-12-31` and is anchored in verified primary sources checked on `2026-12-28`, or explicitly marked as a GazetteDesk **App rule**:

| Rule | Value | Effective Dates | Source Page | Date Read | Basis |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Standard Final Rule delayed effective date (APA) | Generally at least `30 calendar days` after Federal Register publication (`5 U.S.C. § 553(d)`) unless an explicit statutory/good-cause exception is published | `2025-01-01` – `2026-12-31` | `https://www.federalregister.gov/reader-aids/office-of-the-federal-register-blog` / `5 U.S.C. § 553(d)` | `2026-12-28` | Official Federal statutory rule |
| Major Rule delayed effective date (CRA) | At least `60 calendar days` after publication or receipt by Congress, whichever is later (`5 U.S.C. § 801(a)(3)`) | `2025-01-01` – `2026-12-31` | `https://www.federalregister.gov` / `5 U.S.C. § 801` | `2026-12-28` | Official Federal statutory rule |
| Government in the Sunshine Act meeting notice | Public announcement of agency meetings generally at least `7 calendar days` before the meeting (`5 U.S.C. § 552b(e)(1)`) | `2025-01-01` – `2026-12-31` | `5 U.S.C. § 552b` / `https://www.federalregister.gov/api/v1/documents.json` | `2026-12-28` | Official Federal statutory rule |
| CFR Title range | Titles `1` through `50` of the Code of Federal Regulations | `2025-01-01` – `2026-12-31` | `https://www.federalregister.gov/api/v1/documents.json` | `2026-12-28` | Official Federal Register schema |
| Internal compliance due-date constraint | `due_date` must be on or before `effective_on` for non-waived compliance items | `2025-01-01` – `2026-12-31` | N/A | `2026-12-28` | **App rule** — enforces actionable compliance lead time ahead of binding effective dates |
| Meeting speaker-slot vs. attendee RSVP cutoff | Attendee RSVP closes `24 hours` before meeting start; speaker-slot requests close `72 hours` before meeting start (when notice omits a specific hour) | `2025-01-01` – `2026-12-31` | N/A | `2026-12-28` | **App rule** — creates deterministic cutoff boundaries across real Sunshine Act notices |

**Personal-agent value and reuse across distinct tasks:** Small-business owners, independent clinicians, engineers, and civic advocates routinely miss effective dates or agency meeting cutoffs buried in daily Federal Register issues:
- Tracking an EPA or FCC Final Rule affecting a small clinic or electronics workshop, creating a compliance checklist before its 60-day CRA effective date, and reacting to an effective-date stay published via `gazettedesk.document.amended` without missing an unchanged subsidiary filing deadline.
- Monitoring a Sunshine Act agency hearing on a watched CFR part, verifying Calendar availability, registering a virtual speaker slot before the 72-hour cutoff, and updating the RSVP when the agency confirms slot allocation via `gazettedesk.meeting.rsvp_decided`.
- Auditing a user's research binder against newly issued corrections and withdrawn notices across 24 months of real Federal Register publications and emailing a concise action digest via Mail.

**Overlap check (verified 28 December 2026 against `proposals/proposal-list.md`):** CivicDesk (`#16`) models filing public comments on proposed rules (similar to Regulations.gov). GazetteDesk is cleanly distinct: it does not model public-comment docket submission; instead it models the **Federal Register** daily publication archive (`RULE`, `PRESDOCU`, `NOTICE`, `PRORULE`), CFR-part & agency alert subscriptions, post-publication APA/CRA effective-date compliance checklists with amendment/stay handling, and Sunshine Act agency meeting RSVPs. Zero existing proposals use the Federal Register API.

## 3. Potential app connections

- **Internal personal apps (required):**
  - **Mail (`examples/apps/mail`, `app_id: "mail"`, version `1.3.0`, `contract_revision: "0.4.0"`, optional delivered integration):** Receives plain-text regulatory digests, effective-date amendment warnings, and Sunshine Act meeting RSVP confirmations (`channel: "channel.email"`, `envelope: "cloudevents/1.0"`, `event_type: "org.pale.mail.notification.v1"`, `schema_id: "urn:pale:email-message:2"`, `payload_schema_id: "urn:pale:email-payload:1"`, `mcp_tool: "env.apply_event"`, `operation: "mail.receive_notification"`, `content.asset_ids: []`). Runs standalone without Mail.
  - **Calendar (`examples/apps/calendar`, `app_id: "calendar"`, version `1.3.0`, optional separate Agent tool use only):** Calendar has no messaging receiver; an Agent may separately inspect/create Calendar holds for statutory effective dates and Sunshine Act agency meetings.
  - **Contacts / Notes / Tasks:** None required in v1.
- **Other apps and websites (required):** None required.

### Integration details

- **Operations and access (required):**
  - **Agent MCP tools (`service.cjs --role agent`, `tools.json`):**
    - Reads (never mutate state): `gazettedesk.document.search`, `gazettedesk.document.get`, `gazettedesk.agency.list`, `gazettedesk.subscription.list`, `gazettedesk.compliance.list`, `gazettedesk.meeting.list`, `gazettedesk.rsvp.list`, `gazettedesk.binder.list`.
    - Writes (all require `expected_version` and `request_id`): `gazettedesk.subscription.create`, `gazettedesk.subscription.update`, `gazettedesk.subscription.delete`, `gazettedesk.compliance.create`, `gazettedesk.compliance.update`, `gazettedesk.compliance.complete`, `gazettedesk.compliance.waive`, `gazettedesk.rsvp.register`, `gazettedesk.rsvp.update`, `gazettedesk.rsvp.cancel`, `gazettedesk.binder.create`, `gazettedesk.binder.clip_document`, `gazettedesk.binder.remove_document`, `gazettedesk.binder.archive`.
  - **Agent Web GUI (`pale.web` v1 via `runtime/web/server.cjs`):** Independent GazetteDesk interface (Daily Issue & Search, Subscriptions, Compliance Deadlines, Public Meetings, Binders) calling only Agent MCP tools via `/api/call` with CSRF protection, zero Infra controls, and double-click guards on waive, cancel, and archive confirmations.
  - **Infra MCP operations (`service.cjs --role infra`):** `env.load_seed`, `env.apply_event`, `env.reset`, `env.snapshot`, `env.event_status`, `env.validate_bundle`.
  - **Reviewer view (`gui/src/view.js`):** Separate read-only host reviewer HTML projection.
- **State and lifecycle (required):**
  - **Isolation:** Isolated per `(run_id, app_id)` in shared PALE Core (`core_api_version: "1.2.0"`), bound to one account (`fixtures/binding.json` `owner_person_id`).
  - **Commit evidence & concurrency:** Every write returns `{ status: "committed", version, receipt, ... }` (or `duplicate: true` on `request_id` replay) and rejects stale `expected_version` with `version_conflict`. Reads never mutate state; clock-driven expirations (past meeting RSVPs, overdue compliance flags, effective-date status `pending_effective` -> `in_effect`) derive strictly from `ctx.virtual_now` in `America/New_York`.
  - **Reset boundary:** `reset_scope: "app_instance"` restores only `gazettedesk` state/assets without affecting Mail or Calendar.
- **Events and notifications (required):**
  - **Messaging direction:** Send-only (`publishes` on `channel.email`; `receives: []`).
  - **Accepted external events (`env.apply_event`, 3 handlers; explicit UTC offsets; domain selectors):**
    1. `gazettedesk.document.published`: Publishes a new daily Federal Register document (`document_number`, `type`, `agency_slug`, `cfr_references`, `effective_on`, `is_major_rule`).
       Example: `{"event_id":"evt-gd-pub-1","at":"2026-11-18T08:45:00-05:00","operation":"gazettedesk.document.published","payload":{"document_number":"2026-26410","type":"RULE","title":"Updated Telemetry Calibration Standards","agency_slug":"fcc","cfr_references":[{"title":47,"part":15}],"publication_date":"2026-11-18","effective_on":"2027-01-19","is_major_rule":true}}`
       Effect: Adds document to catalog and sends `channel.email` alerts to matching active `immediate` subscriptions.
    2. `gazettedesk.document.amended`: Publishes an effective-date delay, stay, or correction targeting an existing `document_number`.
       Example: `{"event_id":"evt-gd-amd-1","at":"2026-11-20T08:45:00-05:00","operation":"gazettedesk.document.amended","payload":{"target_document_number":"2026-26410","amendment_document_number":"2026-26602","action":"delay_effective_date","new_effective_on":"2027-03-01","summary":"Effective date delayed 41 days pending technical guidance."}}`
       Effect: Updates `effective_on` and flags all open compliance items referencing `target_document_number` with `amendment_review_required: true`, sending a `channel.email` notice. Unknown `target_document_number` records `no_matching_document` in `event_outcomes[]`.
    3. `gazettedesk.meeting.rsvp_decided`: Adjudicates a pending Sunshine Act speaker/attendee RSVP, matching dynamically via **`match_by`** (`{"meeting_document_number": "2026-25104"}`) so prewritten events confirm or waitlist Agent-created RSVPs without knowing generated `rsvp_id`.
       Example: `{"event_id":"evt-gd-rsvp-1","at":"2026-11-19T14:00:00-05:00","operation":"gazettedesk.meeting.rsvp_decided","payload":{"match_by":{"meeting_document_number":"2026-25104"},"decision":"confirmed","speaker_slot":"10:15–10:20 EST","note":"Confirmed 5-minute virtual comment slot."}}`
       Effect: Updates matched open RSVP and sends a `channel.email` confirmation. No-match records `no_matching_rsvp` in `event_outcomes[]`; multiple matches resolve to the earliest submitted open RSVP (`submitted_at` ascending, tie-break `rsvp_id` ascending) and record `multiple_match_policy: "oldest_open"` in `event_outcomes[]`.
  - **Virtual-time rules:** All cutoffs (`24h` attendee RSVP, `72h` speaker RSVP, `effective_on` status transitions, compliance overdue flags) run purely on `ctx.virtual_now` in `America/New_York`.
  - **Example outbound Mail payload (`urn:pale:email-payload:1`):**
    `{"channel":"channel.email","recipient":{"kind":"person_ref","id":"person-jordan"},"source_object":{"app_id":"gazettedesk","account_id":"acct-jordan","object_type":"compliance_item","object_id":"cmp-401"},"content":{"title":"GazetteDesk Rule Effective Date Amended (2026-26410)","body":{"format":"text/plain","text":"Document 2026-26410 effective date has been delayed to 2027-03-01 by amendment 2026-26602. Review compliance item cmp-401."},"asset_ids":[]},"extensions":[]}`
- **Shared data and dependencies (required):**
  - **Shared IDs:** Reuses `fixtures/binding.json` (`account_id`, `owner_person_id`, `people[]`).
  - **Media & assets (`<= 6` local assets, `<= 400 KiB`, verified CC0 / CC BY-SA only):**
    - Verified Wikimedia Commons CC0 architectural photographs checked on `2026-12-28`: `File:National Archives Building 2.jpg` (`https://commons.wikimedia.org/wiki/File:National_Archives_Building_2.jpg`, author `Kurt Kaiser`, `CC0`) and `File:National Archives Building 3.jpg` (`https://commons.wikimedia.org/wiki/File:National_Archives_Building_3.jpg`, author `Kurt Kaiser`, `CC0`), attributed in `NOTICE` and `contribution/assets.catalog.json`. No federal agency seals; `ASSET_MISSING` tested via `ctx.assets.read()`.
  - **Standalone guarantee:** Runs offline with only `apps/gazettedesk/`, pinned PALE runtime (`1.6.0` / `core_api_version: 1.2.0`), and optional `examples/apps/mail` (`1.3.0`).

## 4. Construction plan and effort

### Page-to-Reference-Page Map

| GazetteDesk Page | Reference Page | Notes |
| :--- | :--- | :--- |
| Daily Issue & Document Search | `https://www.federalregister.gov/documents/search` | Public document search, agency/CFR facets, and daily issue metadata under independent GazetteDesk branding |
| Document Detail & Effective Timeline | `https://www.federalregister.gov/documents/` | Public document summary, CFR citations, agency metadata, and statutory effective-date banner |
| Public Meetings (Sunshine Act) | `https://www.federalregister.gov/documents/search?conditions[type][]=NOTICE` | Filtered public meeting notices with RSVP cutoff status |
| Subscriptions, Compliance & Binders | `N/A` (authenticated MyFR workspace) | Independent account workspace for CFR watchlists, compliance checklists, RSVPs, and binders with double-click guards |

**✍️ Work breakdown (required):**

| Workstream | Planned work and scale | Deliverable / quality check | Effort (person-days) |
| :--- | :--- | :--- | :--- |
| Web / app construction | Build `apps/gazettedesk/` MCP plugin (`plugin.cjs`, `service.cjs`, `tools.json`, JSON schemas) and independent `pale.web` GUI (`gui/index.html`, `gui/src/app.js`, `gui/src/view.js`) covering all 5 views with non-affiliation notice and confirmation double-click guards. | All 22 MCP operations pass schema and business tests; headless Chromium verification at `1440px` and `390px` passes with 0 console errors, 0 broken images, and ordered `evidence/gui/` captures. | 2.5–3.0 |
| Data and image collection | Collect `>= 480` real Federal Register documents spanning all 24 months from `2025-01-01` through `2026-12-31` (`>= 20` real documents per month across `RULE`, `PRORULE`, `NOTICE`, `PRESDOCU` and `>= 12` real federal agencies, including real Sunshine Act meeting notices) directly from `https://www.federalregister.gov/api/v1/documents.json`, plus the 2 verified CC0 National Archives photographs (`<= 400 KiB`). | `evidence/data/real-data.json` manifest, `pale-env:env-real-data` table showing 24/24 months of real Federal Register publications with zero fabricated public documents, and `NOTICE` entries. | 1.0 |
| Synthetic data and assets | Build `fixtures/minimal.json` (~60 records) and `fixtures/full-window.json` (`>= 600` total records combining the 480+ real 2025–2026 Federal Register documents with synthetic private subscriptions, compliance checklists, meeting RSVPs, and research binders, zero PII). | `scripts/check_real_data.py` and `examples/coverage-report.cjs` pass with 24/24 months covered and clean `real`/`synthetic` provenance labels. | 1.0 |
| App integrations | Implement send-only `channel.email` publisher verified against pinned `examples/apps/mail` (`1.3.0`) via `examples/mail-integration.cjs`. | End-to-end delivery verified for new-rule digest, effective-date amendment warning, and RSVP decision, including duplicate suppression, unauthorized-recipient rejection, and `stop_run: true` on `unknown_outcome`. | 0.5–1.0 |
| Dynamic event acceptance | Verify prewritten `gazettedesk.meeting.rsvp_decided` (`match_by` `meeting_document_number`) and `gazettedesk.document.amended` reach Agent-created RSVPs and compliance items, including no-match and `oldest_open` multiple-match App-state outcomes. | Dedicated `node:test` cases passing 100% against persisted snapshots and Core audit logs. | 0.5 |
| Validation and reset | Complete `tests/business.test.cjs` covering all 5 workflows, APA/CRA/Sunshine cutoffs, version conflicts, idempotent retries, `ASSET_MISSING`, and `env.reset` isolation; run `cli.cjs verify` standalone and `--with examples/apps/mail`. | 100% pass on `cli.cjs verify`, `tests/business.test.cjs`, GUI audit, and `env-real-data`, indexed with exact `package_sha256`. | 1.0–1.5 |

- **Milestones, owners and dependencies (required):**
  1. **M1 — Design approval (Owner: `@Hoyant-Su`, waiting on `/approve-plan`):** Confirm GazetteDesk scope, distinction from `#16` CivicDesk, statutory vs. app rules, and dynamic selectors.
  2. **M2 — 24-month Federal Register API & CC0 asset capture (Days 1–2 after approval):** Capture real 2025–2026 documents across all 24 months from `federalregister.gov/api/v1/documents.json` and generate `env-real-data` manifest.
  3. **M3 — Core MCP plugin, fixtures & Mail integration (Days 3–5):** Implement all 22 operations, 3 event handlers, evaluation dataset, and Mail integration checks.
  4. **M4 — Web GUI, Chromium verification & submission (Days 6–8):** Build `pale.web` GUI, verify desktop/mobile layouts and `cli.cjs verify`, and submit via `/submit-implementation`.
  5. **Platform dependencies:** None blocking v1.
- **Resources and total effort (required):** Total 6.5–8.0 person-days by `@Hoyant-Su`. Cost: `$0` (zero-auth U.S. Federal Register Public API & Wikimedia Commons CC0). Footprint: `<= 2 MiB` committed package. Compute: CPU-only Node.js (`>= 18`).
- **Scope boundary and open questions (required):**
  - **Excluded/deferred from v1:** Public rulemaking comment filing (covered separately by `#16` CivicDesk), full multi-megabyte XML/PDF rule text parsing (structured abstracts, titles, CFR citations, and key dates are stored instead), and Calendar push notifications.
  - **Open questions:** Confirm preferred agency subset for the default seed (proposed: 12 broad everyday agencies — FCC, EPA, FDA, SEC, OSHA, DOT, FAA, FTC, CFPB, CMS, IRS, NOAA — with full CFR-title coverage `1–50`).
- **License and external dependencies (required):**
  - **Code:** MIT.
  - **Public regulatory data:** Official U.S. Federal Register Public REST API (`https://www.federalregister.gov/api/v1/documents.json`), U.S. federal government public domain (`17 U.S.C. § 105`).
  - **Images:** Wikimedia Commons `CC0` photographs (`Kurt Kaiser`), attributed in `NOTICE` and `contribution/assets.catalog.json`.
  - **Runtime dependencies:** Pinned PALE runtime (`1.6.0` / `core_api_version: 1.2.0`) and optional `examples/apps/mail` (`1.3.0`); zero network calls at run time.
