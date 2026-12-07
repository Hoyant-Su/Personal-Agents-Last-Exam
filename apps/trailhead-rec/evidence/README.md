# Trailhead Parks & Rec — Delivery Evidence Index

Captured completely offline via `node apps/trailhead-rec/examples/browser-evidence.cjs` using real headless Chromium (`0` console/page errors, sans-serif typography, full-page desktop captures at `1440px` width matching `ref-01..03`).

## 1. Reference Platform & Quantitative Layout Comparison (`gui-layout-compare`)

**Reference platform note (change from approved proposal):** The original proposal referenced `portland.gov` municipal park information pages. Under `docs/gui-standard.md` §3 (which requires live business-application pages from a single unified platform rather than informational pages), layout comparison and GUI design were aligned to **Seattle Parks & Recreation on ActiveNet** (`anc.apm.activecommunities.com/seattle`), which provides public, unauthenticated live business views for activity search, activity detail, and facility/resource search on one platform.

Measured via `gui-layout-compare` (`1440×900`, `facts_version: 9`, full-page `--shots` on both sides with `shots-app/` and `shots-ref/` committed beside the facts JSONs): **[average 0.75 over 3 page(s) -> pass](layout/report/index.html)** (full breakdown in [`layout/README.md`](layout/README.md) and [`layout/layout-compare.txt`](layout/layout-compare.txt)).

| Workflow | Live ActiveNet Reference (`1440px` full-page) | Trailhead Implemented (`1440px` full-page) | Layout Score |
| --- | --- | --- | ---: |
| **Activity Search (`#/programs`)** | [`ref-01-activity-search.png`](ref-01-activity-search.png) (`anc.apm.activecommunities.com/seattle/activity/search`) | [`01-programs-catalog.png`](01-programs-catalog.png)<br>*Content-width ActiveNet header & green nav bar, `WHEN / WHERE / AGE / ACTIVITY NAME OR NUMBER` search bar, filter pills, `Sort by` + `List / Map` toggle, clean text rows with numeric activity numbers (`#101204`), pin/calendar/clock icons, date ranges, 12-hour times, `View fee details` drawer, and favorite toggle* | **0.75** |
| **Activity Detail (`#/programs/<id>`)** | [`ref-02-activity-detail.png`](ref-02-activity-detail.png) (`.../activity/search/detail/101189`) | [`01b-program-detail.png`](01b-program-detail.png)<br>*Two-column detail layout with numeric `#101189` badge, icon-led metadata without text labels, Description / Activity meeting dates (12-hour times) / More Information sections, and right-hand `View fee details` registration card* | **0.64** |
| **Resource / Court Search (`#/courts`)** | [`ref-03-facility-search.png`](ref-03-facility-search.png) (`.../reservation/search`) | [`05-courts-bookings.png`](05-courts-bookings.png)<br>*Wide resource search bar, center/sport filter pills, full-width resource rows with matching real Wikimedia Commons facility thumbnails + author/license attribution, Eastern Time (ET) slots, and structured Household Reservations table* | **0.85** |
| **Enrollments & Waitlist (`#/enrollments`)** | **N/A** — ActiveNet My Account / Enrollments requires patron sign-in (omitted per `docs/gui-standard.md` §3) | [`03-enrollments-offer-pending.png`](03-enrollments-offer-pending.png), [`04-enrollments-accepted-transfer.png`](04-enrollments-accepted-transfer.png) | **N/A** |
| **Household & Passes (`#/household`)** | **N/A** — ActiveNet My Account / Household & Passes requires patron sign-in (omitted per `docs/gui-standard.md` §3) | [`02-household-passes.png`](02-household-passes.png) | **N/A** |
| **Mobile Responsive (`390×844`)** | — | [`06-mobile-programs.png`](06-mobile-programs.png) | Verified |

*Navigation & persistence checks:* Direct hash routes (`#/programs`, `#/programs/<id>`, `#/courts`, `#/enrollments`, `#/household`), full page reload (`Page.reload()`), and browser Back/Forward (`history.back()` / `history.forward()` via `history.pushState`) are verified automatically in `examples/browser-evidence.cjs` with `0` console/page errors.

## 2. Dataset Coverage & Provenance (`examples/coverage-report.cjs`)

- **Basis:** One authoritative timestamp per record in UTC (`programs.full_refund_cutoff_at`, `enrollments.created_at`, `court_slots.starts_at`, `court_bookings.starts_at`, `passes.expires_at`), covering `2025-01-01..2026-12-31`.
- **Full-window dataset (`fixtures/full-window.json`):** `24/24` months covered, `0` empty months, `0` year-over-year 2025/2026 twin repeats (every 2026 monthly court booking differs in day-of-month, hour, facility, sport, member, and fee from its 2025 counterpart), and all court slots scheduled within daytime Eastern park hours (`08:00–20:00 ET`).
- **Without `*-fw-*` series:** On the same one-date-per-record basis (`examples/coverage-report.cjs`), coverage is **17 of 24 months** without `bkg-fw-*`/`crt-fw-*` (`full_window_without_fw_series`) and **11 of 24 months** without every `*-fw-*` record across all collections.
