# RecallWatch — GUI Layout Comparison Evidence

Measured using `pale-env:gui-layout-compare` (`skills/env/skills/gui-layout-compare/scripts/layout_facts.py` and `layout_compare.py`, facts version 9).

## Environment & Measurement Parameters
- **Host**: PALE shared Web Host (`runtime/web/server.cjs`, Node `v22.23.3`, profile `sandbox`)
- **Synthetic run**: `rw-layout-run` (default 24-month seed, virtual clock `2026-11-18T12:00:00+00:00` UTC)
- **Browser**: Chromium `153.0.8010.12` via Playwright `1.56.0` (`--browser chromium`)
- **Viewport**: `1336×950` (CSS px, `device_scale_factor: 1`)
- **Settle time**: `1200 ms` (default `--settle-ms 1200`)
- **Reference capture date**: `2026-12-02` UTC

## Measured Pairs

| Pair | Reference URL (Live) | Candidate View | Score | Notes |
| --- | --- | --- | ---: | --- |
| `recalls-search` | `https://www.cpsc.gov/Recalls` | RecallWatch — `Safety Recalls` landing & search view | **0.97** | Top bar `209 vs 211` (99%), content width `1137 vs 1185` (96%), 6-across category filter cards (`6×187×102` vs `6×206×103`, 91–100%), picture share `7% vs 8%` (99%). Search action button sits directly adjacent to the `#recall-search` input; each recall card carries an original licensed vector product illustration and prominent severity/hazard callout. |
| **Average** | 1/1 scored pair | Pass mark `0.50` | **0.97 -> pass** | Report: [`report/index.html`](report/index.html) (open from a local checkout). |

*App-specific workflows (`N/A` for public CPSC layout comparison)*: Household inventory exposure matching (`03-inventory-view.png`), personalized watchlists (`04-watchlists-view.png`), and manufacturer remedy claim submission/decision states (`05-claims-proof-rejected.png`, `06-claims-proof-submitted.png`, `07-claims-infra-approved.png`) are RecallWatch-specific household/claim states with no public unauthenticated CPSC page; they are verified separately via the ordered browser interaction walkthrough with full reload persistence and MCP snapshot readback (`examples/browser-evidence.cjs`).

## Commands
```sh
# 1. Measure live public CPSC Recalls landing/search page
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/recallwatch/evidence/layout/reference.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/recallwatch/evidence/layout/shots-ref \
  recalls-search=https://www.cpsc.gov/Recalls

# 2. Measure RecallWatch served by PALE's shared Web Host (run rw-layout-run, sandbox profile)
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/recallwatch/evidence/layout/candidate.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/recallwatch/evidence/layout/shots-app \
  --first "$ACCESS_URL" \
  recalls-search="$BASE_URL"

# 3. Compare and generate side-by-side HTML report
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/recallwatch/evidence/layout/reference.json \
  apps/recallwatch/evidence/layout/candidate.json \
  --title "RecallWatch vs CPSC.gov Recalls" \
  --report apps/recallwatch/evidence/layout/report \
  > apps/recallwatch/evidence/layout/layout-compare.txt
```
