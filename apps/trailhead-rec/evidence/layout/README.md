# Trailhead Parks & Rec — GUI Layout Comparison Evidence

Measured using `pale-env:gui-layout-compare` (`skills/env/skills/gui-layout-compare/scripts/layout_facts.py` and `layout_compare.py`, facts version 9).

## Environment & Measurement Parameters
- **Host**: PALE shared Web Host (`runtime/web/server.cjs`, Node `v22.23.3`, profile `sandbox`)
- **Synthetic run**: `th-layout-run` (default 24-month seed `fixtures/full-window.json`, virtual clock `2026-11-18T12:00:00+00:00` UTC)
- **Browser**: Chromium `153.0.8010.12` via Playwright `1.56.0` (`--browser chromium`)
- **Viewport**: `1336×950` (CSS px, `device_scale_factor: 1`)
- **Settle time**: `1200 ms` (default `--settle-ms 1200`)
- **Reference capture date**: `2026-12-02` UTC

## Measured Pairs

| Pair | Reference URL (Live) | Candidate View | Score | Notes |
| --- | --- | --- | ---: | --- |
| `programs-register` | `https://www.portland.gov/parks/register` | Trailhead — `Programs` seasonal activity registration view | **0.68** | Columns `2 vs 2` (100%), widest column `740 vs 760` (97%), content width `978 vs 976` (100%), list row width `698 vs 728` (96%). Worst rows: top bar (`36 vs 288`, because the stacked utility/brand/nav header exceeds the single-band 220 px heuristic) and richer 3-cell program rows (`120 px`, showing category, fee, schedule, seats, and age band). |
| `courts-sports` | `https://www.portland.gov/parks/sports` | Trailhead — `Courts & Bookings` 3-across court & reservation cards | **0.53** | Cards `3 vs 3` (100%), card width `351 vs 380` (92%), card height `250 vs 239` (96%), content starts at `139 vs 114` (82%). Worst rows: top bar (`36 vs 288`) and no secondary list below the card grid (`list row - vs 1140`, intentionally replaced by an interactive selected-booking detail & reschedule panel). |
| **Average** | 2/2 scored pairs | Pass mark `0.50` | **0.61 -> pass** | Report: [`report/index.html`](report/index.html) (open from a local checkout). |

*Unmeasured private reference note (`N/A`)*: Authenticated municipal resident account views (household member editing, credit balance checkout, waitlist offer acceptance, and private booking cancellation) sit behind resident login on CivicRec/ActiveNet portals and are recorded as `N/A`.

## Commands
```sh
# 1. Measure live public municipal parks & recreation reference pages
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/trailhead-rec/evidence/layout/reference.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/trailhead-rec/evidence/layout/shots-ref \
  programs-register=https://www.portland.gov/parks/register \
  courts-sports=https://www.portland.gov/parks/sports

# 2. Measure Trailhead served by PALE's shared Web Host (run th-layout-run, sandbox profile)
python3 skills/env/skills/gui-layout-compare/scripts/layout_facts.py \
  apps/trailhead-rec/evidence/layout/candidate.json \
  --width 1336 --height 950 --browser chromium \
  --shots apps/trailhead-rec/evidence/layout/shots-app \
  --first "$ACCESS_URL" \
  --click "courts-sports=Courts" \
  programs-register="$BASE_URL" \
  courts-sports="$BASE_URL"

# 3. Compare and generate side-by-side HTML report
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/trailhead-rec/evidence/layout/reference.json \
  apps/trailhead-rec/evidence/layout/candidate.json \
  --title "Trailhead Parks & Rec vs Portland Parks & Recreation" \
  --report apps/trailhead-rec/evidence/layout/report \
  > apps/trailhead-rec/evidence/layout/layout-compare.txt
```
