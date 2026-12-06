# Reader Experience Release — what changed

**Scope:** all 26 standalone volumes + the master index. Every volume was re-embedded into the index, so the single-file offline bundle and the standalone files are byte-identical.

## 1. Search — the real fix

A floating dock sits at the bottom right of every volume:

| Control | What it does |
|---|---|
| 🔍 | Opens the search row. Also opens with `/` or **Ctrl+F / ⌘F** (browser find previously could not see hidden descriptions). |
| Input | Full-text search over year, title, short line, full explanation **and the quotation text** — not just what happens to be rendered on screen. |
| ↑ / ↓ | Jump to the previous / next matching incident. **Enter** = next, **Shift+Enter** = previous. |
| `n / N` | Match counter, plus a preview of the current hit (`1777 · Saratoga`). |
| Result list | Up to eight matches, clickable. Hidden when there is only one match. |
| × / Esc | Closes search and restores the view mode and category filter you had before. |

Searching automatically opens **Full explanations**, clears any active category filter, outlines every match and rings the current one, then scrolls it to the centre. That means the phrase you typed is actually visible — previously the descriptions were not in the DOM at all in the default view.

**The index gets the same engine**, but across all 26 volumes (5,460 events, via the embedded `COMPARE` data). Results show volume · year · title; ↑/↓ cycle them; Enter opens that volume in the frame, jumps to the year, and passes the query into the volume's own dock so the incident is highlighted there too. The index dock hides itself while a volume is open, so the two docks never overlap.

Localised labels and placeholders in EN / ES / JA / ZH; the Spanish volume switches them live with the language toggle.

## 2. Front matter — first event now above the fold

Measured at 1440×900, before → after the timeline starts:

| Volume | Before | After |
|---|---:|---:|
| America | 987 px | **586 px** |
| Hispanic World | 1514 px | **831 px** |
| Chinese through-axis | 1189 px | **676 px** |
| Britain | 793 px | **521 px** |

All 26 volumes now start between **521 and 831 px** — none pushes the first event below the fold.

What produced it: the long archival note is collapsed behind a **Sources** toggle; a single-line desktop hint replaces the phone-oriented instructions; period buttons became one horizontally scrollable row with a "Scroll →" cue instead of a three-row wall; redundant section headings and pinch instructions were removed; header and toolbar spacing tightened. A **"Read the timeline ↓"** button jumps straight to the axis.

The Sources panel still contains the full source list — one click, nothing deleted.

## 3. Index — a menu that shows everything

- **☰ All volumes** opens a full-screen grouped menu: all 26 titles visible at once, grouped by period, with a filter field (`唐`, `1861`, `English`…). Esc or click-outside closes it.
- The 28-tab overflow strip is gone. Only **Overview** and **Compare** remain as tabs; the quick-jump `<select>` is now visible.
- The home page is **one grid of all 26 cards** (5 across at 1440 px) instead of one lonely 260 px card per group with an empty right half. Group chips filter it.
- Long intro and the "notes / source conventions" block are collapsed behind toggles.
- The two dead grey buttons ("Open in new tab", "Download this volume") are **hidden whenever they are disabled**; they appear only when a volume is actually open.
- **PageDown / PageUp / Space / ↑ / ↓ / Home / End now scroll** the active panel. Previously only the mouse wheel over the content area moved anything.
- ← / → still switch volumes, Esc returns home.

## 4. − / + text size

Always visible at the bottom right, beside the magnifier. Range 0.85×–1.5× in 0.1 steps, persisted in `localStorage`. It scales event titles, explanations, quotations, notes and footers, and recomputes row heights in expanded view so nothing clips. The index has its own pair for card and menu text.

## 5. Three typos

| File | Before | After |
|---|---|---|
| America intro | `…papers come first;foreign and domestic…` | `…papers come first; foreign and domestic…` |
| Hispanic intro | `…counting basis named;named case registers…` | `…counting basis named; named case registers…` |
| Hispanic footer | `…from a citable text.Ceremonial visits…` | `…from a citable text. Ceremonial visits…` |

Fixed in the static HTML **and** in the Spanish volume's EN/ES header/footer dictionaries, so they stay fixed after a language switch.

## Verification

- 27 HTML files, 27 embedded scripts: `node --check` clean; zero `</script>` breaks.
- Chrome headless: **27/27 pages, zero console errors / page errors**.
- All 26 volumes: dock present, Sources collapsed, axis above the fold.
- Search: single and multi-match, ↑/↓, result list, Ctrl+F, `/`, Enter, Esc restore — verified in EN, ES (after switching), JA and ZH.
- Index: menu, filter, chips, picker, dead buttons, PageDown, global search → deep link into the UK volume with the hit outlined.
- EN ⇄ Español round trip still works; wiki links, quotation sources and the 17 quotes unaffected.
- `DATA` re-embedded: all 26 volumes byte-identical to their standalone files. `COMPARE` untouched — no event text changed.
- Historical data untouched: year rows, event counts, quotations, vote counts, institution names, dates and numbers all unchanged.

## Files

- `Reader_Edition_All26.zip` — all 26 volumes + the index (single-file, offline).
- `历史图解总目录.html` — the index on its own; open it directly to browse everything.
