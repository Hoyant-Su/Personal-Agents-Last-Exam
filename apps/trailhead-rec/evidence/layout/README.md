# Trailhead Parks & Rec — GUI Layout Evidence

Generated with `gui-layout-compare` (`facts_version: 9`, `--shots` enabled, viewport `1440×900`) against **Seattle Parks & Recreation (ActiveNet)** (`anc.apm.activecommunities.com/seattle`).

## Reference & Candidate Pairs

| Page | Candidate Route | Live Reference URL (Seattle Parks & Recreation ActiveNet) | Score | Verdict |
| --- | --- | --- | ---: | :---: |
| `activity-search` | `#/programs` | `https://anc.apm.activecommunities.com/seattle/activity/search` | `0.75` | `>= 0.50` (`pass`) |
| `activity-detail` | `#/programs/prg-swim-l3-sat` | `https://anc.apm.activecommunities.com/seattle/activity/search/detail/101189` | `0.64` | `>= 0.50` (`pass`) |
| `facility-search` | `#/courts` | `https://anc.apm.activecommunities.com/seattle/reservation/search` | `0.85` | `>= 0.50` (`pass`) |
| `enrollments` | `#/enrollments` | `N/A` — ActiveNet's signed-in My Account / Enrollments & Waitlist pages require a private patron account; omitted from layout scoring per `docs/gui-standard.md` §3. | `N/A` | Justified `N/A` |
| `household` | `#/household` | `N/A` — ActiveNet's signed-in Household Members & Passes pages require a private patron account; omitted from layout scoring per `docs/gui-standard.md` §3. | `N/A` | Justified `N/A` |
| **Average (scored)** | **3 public business pages** | **Seattle Parks & Recreation ActiveNet (unified platform)** | **`0.75`** | **`pass` (>= 0.50)** |

## Artifacts

- [report/index.html](report/index.html) — side-by-side HTML comparison report with all 6 full-page paired `--shots` images in `report/shots/` (3 reference + 3 candidate, zero orphan images).
- `shots-ref/` & `shots-app/` — full-page source JPEGs committed directly beside `reference.json` and `candidate.json` so every `shot` path resolves cleanly.
- [layout-compare.txt](layout-compare.txt) — exact `layout_compare.py` output (`activity-detail: 0.64`, `activity-search: 0.75`, `facility-search: 0.85`, `average 0.75 over 3 page(s) -> pass`, zero cross-page similarity warnings).
- [reference.json](reference.json) & [candidate.json](candidate.json) — raw `facts_version: 9` measurements with full-page `shot` paths wired.
