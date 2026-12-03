# ShelfMark Public Library — GUI Layout Evidence

Generated with the repository's `gui-layout-compare` workflow (`facts_version: 9`, viewport `1336×800`) against **Boston Public Library (BPL)** (`bpl.bibliocommons.com` and `bpl.libcal.com`).

## Reference & Candidate Pairs

| Page | Candidate Route | Live Reference URL (Boston Public Library) | Score | Verdict |
| --- | --- | --- | ---: | :---: |
| `catalog` | `#/catalog` | `https://bpl.bibliocommons.com/v2/search?query=science&searchType=smart` | `0.54` | `>= 0.50` |
| `rooms` | `#/rooms` | `https://bpl.libcal.com/spaces` | `0.77` | `>= 0.50` |
| `borrowing` | `#/borrowing` | `N/A` — BPL's signed-in Checked Out & Holds pages (`bpl.bibliocommons.com/v2/checkedout`, `/v2/holds`) require a private BPL library card and PIN; omitted from scoring per `docs/gui-standard.md` §3 rather than substituting an informational/help page. | `N/A` | Justified N/A |
| `fines` | `#/fines` | `N/A` — BPL's signed-in Fines & Fees page (`bpl.bibliocommons.com/v2/fines`) requires a private BPL library card and PIN; omitted from scoring per `docs/gui-standard.md` §3 rather than substituting an FAQ page. | `N/A` | Justified N/A |
| **Average (scored)** | **2 public pages** | **Boston Public Library (unified platform)** | **`0.65`** | **`pass` (>= 0.50)** |

## Real Records & Real Photographs

- **19 books (`ttl-901`–`ttl-918`, `ttl-924`)**: Complete English bibliographic records collected from Open Library (`openlibrary.org`), including real titles, authors, ISBN-13s, subjects, descriptions, and distinct English-edition photographic book covers (`assets/covers/ttl-901.jpg`–`ttl-924.jpg`).
- **2 museum passes (`ttl-919` Museum of Science Pass, `ttl-920` Museum of Fine Arts Pass) & 3 Library of Things kits (`ttl-921` Kill A Watt Home Energy Monitor Kit, `ttl-922` Portable USB-C Document Scanner, `ttl-923` Birding Binoculars Field Kit)**: Authentic non-book lending records paired with real Wikimedia Commons photographs (`assets/covers/ttl-919.jpg`–`ttl-923.jpg`).
- All previous synthetic placeholder cover/map PNGs (`cover-print.png`, `cover-audio.png`, `cover-pass.png`, `map-central.png`, `map-westside.png`, `map-oakridge.png`) have been removed; only `asset-missing-map` remains declared missing to exercise the `ASSET_MISSING` fallback test. Raw downloaded files were kept locally and removed before commit.

## Artifacts

- [report/index.html](report/index.html) — interactive side-by-side HTML comparison report with paired screenshots (`report/shots/`).
- [layout-compare.txt](layout-compare.txt) — exact `layout_compare.py` output (`average 0.65 over 2 page(s), pass mark 0.50 -> pass`).
- [reference.json](reference.json) & [candidate.json](candidate.json) — raw `facts_version: 9` measurements.
