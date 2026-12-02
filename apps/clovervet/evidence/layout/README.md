# CloverVet — GUI Layout Comparison Evidence

Measured using `pale-env:gui-layout-compare` (`skills/env/skills/gui-layout-compare/scripts/layout_facts.py` and `layout_compare.py`, facts version 9).

## Environment & Measurement Parameters
- **Host**: PALE shared Web Host (`runtime/web/server.cjs`, Node `v22.23.3`, profile `sandbox`)
- **Synthetic run**: `cv-layout-run` (default 24-month seed `fixtures/full-window.json`, virtual clock `2026-11-18T12:00:00+00:00` UTC)
- **Browser**: Chromium `153.0.8010.12` via Playwright `1.56.0` (`--browser chromium`)
- **Viewport**: `1336×950` (CSS px, `device_scale_factor: 1`)
- **Settle time**: `1200 ms` (default `--settle-ms 1200`)
- **Reference capture date**: `2026-12-02` UTC

## Measured Pairs

| Pair | Reference URL (Live) | Candidate View | Score | Notes |
| --- | --- | --- | ---: | --- |
| `pet-travel` | `https://www.aphis.usda.gov/pet-travel` | CloverVet — `Vaccinations & Clearances` tab | **0.89** | Top bar `197 vs 197` (100%), 3-across card grid (`3×297×360` vs `3×332×416`), content width `845 vs 927` (91%). Picture share (`27%` vs `14%`) is higher because each certificate/vaccine/lab card carries a status header graphic. |
| `state-to-state` | `https://www.aphis.usda.gov/pet-travel/state-to-state` | CloverVet — `Pets` clinical chart & travel readiness view | **0.52** | Top bar `197 vs 197` (100%), content width `884 vs 895` (99%), picture share `2% vs 4%` (71%). Intentional difference: the structured clinical ledger renders 4 full-width section containers (`cv-ledger-section`, detected as `list row width 878`, `height 224`) to keep vaccination, lab, certificate, and prescription records grouped per pet. |
| **Average** | 2/2 scored pairs | Pass mark `0.50` | **0.71 -> pass** | Report: [`report/index.html`](report/index.html) (open from a local checkout). |

*Unmeasured private reference note (`N/A`)*: Authenticated myVCA pet-owner account screens (appointments, prescription refills, private clinic charts) require an active VCA clinic client account and are recorded as `N/A` rather than substituted with unrelated public pages.

## Commands
```sh
# 1. Measure live public reference pages
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/clovervet/evidence/layout/reference.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/clovervet/evidence/layout/shots-ref \
  pet-travel=https://www.aphis.usda.gov/pet-travel \
  state-to-state=https://www.aphis.usda.gov/pet-travel/state-to-state

# 2. Measure CloverVet served by PALE's shared Web Host (run cv-layout-run, sandbox profile)
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/clovervet/evidence/layout/candidate.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/clovervet/evidence/layout/shots-app \
  --first "$ACCESS_URL" \
  --click "pet-travel=Vaccinations" \
  pet-travel="$BASE_URL" \
  state-to-state="$BASE_URL"

# 3. Compare and generate side-by-side HTML report
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/clovervet/evidence/layout/reference.json \
  apps/clovervet/evidence/layout/candidate.json \
  --title "CloverVet vs USDA APHIS Pet Travel" \
  --report apps/clovervet/evidence/layout/report \
  > apps/clovervet/evidence/layout/layout-compare.txt
```
