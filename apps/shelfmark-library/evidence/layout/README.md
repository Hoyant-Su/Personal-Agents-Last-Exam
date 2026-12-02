# ShelfMark Public Library — GUI Layout Evidence

Generated with the repository's `gui-layout-compare` workflow (`facts_version: 9`, viewport `1336×800`) against **Boston Public Library (BPL)** as a single unified public-library reference platform across all four core workflows (`catalog`, `borrowing`, `fines`, `rooms`).

## Reference & Candidate Pairs

| Page | Candidate Route | Live Reference URL (Boston Public Library) | Score | Verdict |
| --- | --- | --- | ---: | :---: |
| `catalog` | `#/catalog` | `https://bpl.bibliocommons.com/v2/search?query=science&searchType=smart` | `0.47` | — |
| `borrowing` | `#/borrowing` | `https://www.bpl.org/services-central-library/borrower-services/` | `0.68` | — |
| `fines` | `#/fines` | `https://www.bpl.org/faq/borrowing/` | `0.64` | — |
| `rooms` | `#/rooms` | `https://bpl.libcal.com/spaces` | `0.75` | — |
| **Average** | **4 pages** | **Boston Public Library (unified platform)** | **`0.64`** | **`pass` (>= 0.50)** |

## Real Book Records & Covers

- All 24 catalog entries (`ttl-901`–`ttl-924`) use real book records and their distinct photographic cover images collected from Open Library (`openlibrary.org` / `covers.openlibrary.org`), bundled directly for offline rendering with zero code-generated covers or external runtime requests.
- Raw downloaded source files were kept locally during authoring and are not committed to the repository.

## Artifacts

- [report/index.html](report/index.html) — interactive side-by-side HTML comparison report with all 4 paired screenshots (`report/shots/`).
- [layout-compare.txt](layout-compare.txt) — exact `layout_compare.py` terminal output (`average 0.64 over 4 page(s), pass mark 0.50 -> pass`).
- [reference.json](reference.json) & [candidate.json](candidate.json) — raw `facts_version: 9` measurements.
