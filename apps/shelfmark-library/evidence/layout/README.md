# ShelfMark Public Library — GUI Layout Comparison Evidence

Measured using `pale-env:gui-layout-compare` (`skills/env/skills/gui-layout-compare/scripts/layout_facts.py` and `layout_compare.py`, facts version 9).

## Environment & Measurement Parameters
- **Host**: PALE shared Web Host (`runtime/web/server.cjs`, Node `v22.23.3`, profile `sandbox`)
- **Synthetic run**: `sm-layout-run` (default 24-month seed, virtual clock `2026-11-18T09:00:00+00:00` UTC)
- **Browser**: Chromium `153.0.8010.12` via Playwright `1.56.0` (`--browser chromium`)
- **Viewport**: `1336×950` (CSS px, `device_scale_factor: 1`)
- **Settle time**: `1200 ms` (default `--settle-ms 1200`)
- **Reference capture date**: `2026-12-02` UTC

## Measured Pairs

| Pair | Reference URL (Live) | Candidate URL (Direct Hash Route) | Score | Notes |
| --- | --- | --- | ---: | --- |
| `catalog` | `https://openlibrary.org/search?q=algorithms` | `http://127.0.0.1:PORT/#/catalog` | **0.81** | Top bar `44 vs 39` (89%), columns `2 vs 2` (100%), widest column `760 vs 798` (95%), content starts at `224 vs 211` (94%), content width `949 vs 876` (92%), list row width `722 vs 798` (90%). Every catalog row renders a bespoke cover thumbnail, format/availability badges, and row-level `Place Hold`. |
| `rooms` | `https://sfpl.org/locations` | `http://127.0.0.1:PORT/#/rooms` | **0.74** | Top bar `44 vs 46` (96%), columns `2 vs 2` (100%), 4-across branch cards (`4×277` vs `4×276`, 100%), content width `1032 vs 1181` (87%), list cells `6 vs 8` (75%). |
| **Average** | 2/2 scored pairs | Pass mark `0.50` | **0.78 -> pass** | Report: [`report/index.html`](report/index.html) (open from a local checkout). |

*Authenticated patron workflows (`N/A`)*: Patron Borrowing (`#/borrowing` — active checkouts, holds, pause/resume/cancel) and Fines & Fees (`#/fines` — fine appeals, payment preview, receipt generation) sit behind library-card sign-in on public library systems and are recorded as `N/A` for live layout comparison; all controls, reload persistence, and back/forward navigation are verified separately in `examples/browser-evidence.cjs`.

## Commands
```sh
# 1. Measure live public library catalog and branch-locations pages
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/shelfmark-library/evidence/layout/reference.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/shelfmark-library/evidence/layout/shots-ref \
  catalog="https://openlibrary.org/search?q=algorithms" \
  rooms="https://sfpl.org/locations"

# 2. Measure ShelfMark direct hash routes served by PALE's shared Web Host
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/shelfmark-library/evidence/layout/candidate.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/shelfmark-library/evidence/layout/shots-app \
  --first "$ACCESS_URL" \
  catalog="$BASE_URL/#/catalog" \
  rooms="$BASE_URL/#/rooms"

# 3. Compare and generate side-by-side HTML report
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/shelfmark-library/evidence/layout/reference.json \
  apps/shelfmark-library/evidence/layout/candidate.json \
  --title "ShelfMark Public Library vs Open Library & SFPL" \
  --report apps/shelfmark-library/evidence/layout/report \
  > apps/shelfmark-library/evidence/layout/layout-compare.txt
```
