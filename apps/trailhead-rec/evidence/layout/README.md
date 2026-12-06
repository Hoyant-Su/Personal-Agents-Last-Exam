# Trailhead Parks & Rec — GUI Layout Evidence

Generated with `gui-layout-compare` (`facts_version: 9`, `--shots` enabled, viewport `1440×900`) against **Seattle Parks & Recreation (ActiveNet)** (`anc.apm.activecommunities.com/seattle`).

## Reference & Candidate Pairs

| Page | Candidate Route | Live Reference URL (Seattle Parks & Recreation ActiveNet) | Score | Verdict |
| --- | --- | --- | ---: | :---: |
| `activity-search` | `#/programs` | `https://anc.apm.activecommunities.com/seattle/activity/search` | `0.80` | `>= 0.50` (`pass`) |
| `activity-detail` | `#/programs/prg-swim-l3-sat` | `https://anc.apm.activecommunities.com/seattle/activity/search/detail/101189` | `0.63` | `>= 0.50` (`pass`) |
| `facility-search` | `#/courts` | `https://anc.apm.activecommunities.com/seattle/reservation/search` | `0.92` | `>= 0.50` (`pass`) |
| `enrollments` | `#/enrollments` | `N/A` — ActiveNet's signed-in My Account / Enrollments & Waitlist pages require a private patron account; omitted from layout scoring per `docs/gui-standard.md` §3. | `N/A` | Justified `N/A` |
| `household` | `#/household` | `N/A` — ActiveNet's signed-in Household Members & Passes pages require a private patron account; omitted from layout scoring per `docs/gui-standard.md` §3. | `N/A` | Justified `N/A` |
| **Average (scored)** | **3 public business pages** | **Seattle Parks & Recreation ActiveNet (unified platform)** | **`0.78`** | **`pass` (>= 0.50)** |

## Artifacts

- [report/index.html](report/index.html) — side-by-side HTML comparison report with all 6 paired `--shots` images in `report/shots/` (3 reference + 3 candidate, zero orphan images).
- [layout-compare.txt](layout-compare.txt) — exact `layout_compare.py` output (`activity-detail: 0.63`, `activity-search: 0.80`, `facility-search: 0.92`, `average 0.78 over 3 page(s) -> pass`, zero cross-page similarity warnings).
- [reference.json](reference.json) & [candidate.json](candidate.json) — raw `facts_version: 9` measurements with `shot` paths wired.
