# ADR-015: Cookbook

**Status**: Accepted
**Date**: 2026-04-23

## Context

The Family Cookbook was designed and built as a standalone prototype in `~/Downloads/Family Cookbook/` — a React-via-CDN, no-build app with a warm "rustic kitchen" aesthetic. It contains seven family recipes (lemon garlic tenderloin from Genevieve Pavlik, Wanda Hankus's lasagna, Sunday roast chicken, weeknight chili, brown butter chocolate chip cookies, tall buttermilk pancakes, three-cheese baked mac) with features you don't get out of a PDF or a Notion page:

- Live serving-size scaling (stepper → all ingredient amounts recompute, step text inlines the scaled value)
- Ingredient-tag filter chips (protein / vegetable / pantry / brightness) and full-text search across title/author/ingredients/steps
- Favorites, personal notes, and checked-off ingredients/steps, all persisted per-recipe in `localStorage`
- Cook mode — one giant step at a time, wake-lock so the screen doesn't dim, progress bar across the bottom

Goal: bring it into `chases.house` as a first-class section alongside Games and Files, without disturbing its paper-and-ink aesthetic and without introducing a build step.

## Decision

Migrated the prototype verbatim into `cookbook/` at the repo root. No code refactor — the source already matches the site's conventions perfectly.

### Why it fits as-is

The prototype's shape maps one-to-one onto the chases.house architecture:

| chases.house convention | Family Cookbook prototype |
|---|---|
| Static HTML/CSS/JS, no build | React + Babel-standalone via CDN, no build |
| IIFE or `window.GameName` modules | `window.RECIPES` / `window.RLib` / `window.RusticApp`, rustic.jsx wrapped in IIFE |
| Inline CSS per game | Rustic styles injected into `<head>` at runtime under `.rustic` scope |
| Each section is a self-contained experience with its own aesthetic | Cookbook owns its cream-paper palette; site chrome doesn't leak in |
| Game directories carry their own `data/`, `lib/`, etc. (see Chess's multi-file pattern) | `cookbook/data/`, `cookbook/lib/`, `cookbook/directions/` preserved |

Because the stylesheet is scoped under a `.rustic` wrapper class, there's no style leakage back to the dark chases.house chrome on other pages — same insulation pattern the games already rely on.

### File mapping

| Source (`~/Downloads/Family Cookbook/`) | Destination (`chases.house/`) |
|---|---|
| `Family Cookbook.html` | `cookbook/index.html` |
| `data/recipes.js` | `cookbook/data/recipes.js` |
| `lib/recipe-lib.js` | `cookbook/lib/recipe-lib.js` |
| `directions/rustic.jsx` | `cookbook/directions/rustic.jsx` |

Skipped: `.design-canvas.state.json` (design-tool state), `uploads/*.md` (the source markdown the recipes were transcribed from — source material, not runtime artifacts).

### Site integration

- **Nav** — Added `Cookbook` link at position 2 (live routes grouped at the front) across `index.html`, `games/index.html`, and `files/index.html`; re-numbered the `--i` CSS variables so the staggered fade-in cadence stays smooth with the now-seven-item nav.
- **Home** — Added a second `.room-card` to the homepage "rooms" section. The section was previously block-layout with a single card; made it `display: flex; flex-wrap: wrap; gap` so multiple cards sit side-by-side on desktop and stack cleanly on mobile (the existing mobile media query already recenters, so responsive behavior is preserved).
- **No changes to cookbook internals** — `index.html`, `data/recipes.js`, `lib/recipe-lib.js`, `directions/rustic.jsx` are byte-for-byte the prototype.

### DNS

The cookbook lives at `chases.house/cookbook/`. Considered a `cookbook.chases.house` subdomain, rejected because:

1. **Matches existing pattern** — `/games/`, `/files/`, `/cookbook/`. Path-based across the board.
2. **Zero DNS work** — the apex `chases.house` CNAME already points to GitHub Pages; a subdomain would need a new A/CNAME record in GoDaddy and either (a) a second repo with its own Pages site or (b) a proxy, because user.github.io sites serve from one root only.
3. **One deploy, one domain** — KISS. Push to `main` and everything ships.
4. **Not a separate product** — it's Chase's family cookbook on Chase's site. Subdomains make sense for products with independent audiences; this is one house with many rooms.

If the cookbook ever warrants independent identity, promotion to a subdomain is a `CNAME` record + 301 redirect away.

## Files Changed

**New:**
- `cookbook/index.html` — Page shell (React 18 + Babel 7 via UMD CDN, Google Fonts for Cormorant Garamond / Lora / Caveat / IBM Plex Mono)
- `cookbook/data/recipes.js` — 7 recipes with normalized per-serving amounts and `{i:N}` ingredient-reference tokens in step text
- `cookbook/lib/recipe-lib.js` — Amount formatting (unicode fractions ½ ⅓ ¾), scaling, search, tag filtering, `useLocalState` hook
- `cookbook/directions/rustic.jsx` — Home / Recipe / Cook-mode screens, wrapped in an IIFE, exposes `window.RusticApp`
- `docs/adr/015-cookbook.md` — This document

**Modified:**
- `index.html` — Added Cookbook nav link + room card; made `.rooms` flex-wrap
- `games/index.html` — Added Cookbook nav link (re-indexed)
- `files/index.html` — Added Cookbook nav link (re-indexed)

## Addendum — 2026-04-23 (recipe expansion)

Three more recipes transcribed from `~/Downloads/*.docx.md` source files and folded into the cookbook. Two of them introduced categories the original four (Mains / Sides / Breakfast / Desserts) didn't cover:

- **Fried Artichoke Hearts with Garlic Aioli** (Tasty Kitchen) → new **Appetizers** category
- **Yum Yum Sauce** (Jason's BBQ Adventures) → new **Sauces** category
- **Blueberry Ice Cream with Optional Crisp** (Riverside Len / Food.com) → existing **Desserts**

### Category expansion

`Appetizers` and `Sauces` added to two places so the new recipes land in their own tab instead of the `Other` catch-all:

- `cookbook/directions/rustic.jsx:323` — `categories` array drives the tab strip
- `cookbook/lib/recipe-lib.js:99` — `groupByCategory` default `order` drives the grouping on the home view

Kept insertion order low-churn: `['All', 'Mains', 'Sides', 'Appetizers', 'Sauces', 'Breakfast', 'Desserts']`. Savory-savory-savory-light-sweet flow matches a menu.

### Image handling

The source `.docx.md` files embed the recipe photos as base64 `data:image/png;base64,...` references at the bottom of each file. Decoded once with a throwaway Python script (`base64.b64decode` per `[imageN]:` reference line) and written to `cookbook/images/<recipe-id>/image1.png`. Script was removed after use — it's a one-shot import, not a build step. Same image-folder convention the `keller-chicken` and `pot-roast` recipes already use; `photo` field on each recipe is a relative path.

### Verification

- `node --check` clean on `recipes.js` and `recipe-lib.js`
- Load-test via Node: all 13 recipes parse; new entries carry expected category / ingredient count / step count / photo path
- Dev server (`python -m http.server 3003`) returned 200 for `/cookbook/` and for each new `cookbook/images/<id>/image1.png`
- Did **not** click through the rendered UI (Chrome DevTools MCP wasn't reachable this session) — follow-up task if anything looks off in the browser

## Verification

- Page loads cleanly at `/cookbook/` — masthead renders, category tabs, filter chips, seven recipe cards populated across Mains / Breakfast / Sides / Desserts
- Opening a recipe: hero photo, ingredient list, numbered directions with ingredient references inlined, print / save / back affordances
- Serving-size stepper: decrement/increment recomputes every ingredient amount (and the inlined step references) live
- Cook mode: step-by-step view with progress bar, next/previous, mark-done, wake-lock acquired if browser supports it
- Search filters recipes across title/author/ingredients/steps; tag chips filter with AND logic
- Favorites, notes, checked ingredients, checked steps persist across reloads under `rustic:*` localStorage keys
- Zero console errors, zero failed network requests (Google Fonts, unpkg React/Babel, Unsplash photos all 200)
- Nav link on homepage, games, and files all point to `/cookbook/`; homepage room card renders alongside Games

## Addendum — 2026-12-21 (original handwritten pages)

Recipes can carry an optional `original` field — a relative path to a photo of the handwritten source page. When present, the recipe view (`cookbook/directions/rustic.jsx`) shows it in full beneath the chef's note, captioned with the author and linked to the full-size image; it is hidden in print. First use: **Mom's London Broil with Yorkshire Pudding** (`moms-london-broil`), whose `photo` is a landscape crop of the same page so the card thumb and hero also show her handwriting.

## Addendum — 2026-12-21 (roast dinner recipes, thermometer guide, cook log)

Six recipes added from photographed printouts: Garlic Herb-Rubbed Rib Roast, Cauliflower Polonaise, Grandma's Yorkshire Pudding, Au Jus, Easy Au Jus Sauce, Horseradish Sauce. New optional recipe fields, all rendered by `cookbook/directions/rustic.jsx`:

- `photo` is now optional — a recipe without one shows a paper tile with its title on the card and no hero.
- `originalCaption` — overrides the default caption under an `original` page photo.
- `tempGuide` (`intro`, `rows[{doneness, pull, final}]`, `footnote`) — a pull/final temperature table.
- `cookLog` (`title`, `hint`, `fields[]`, `seed[]`) — a fill-in card per cook. `seed` entries ship with the recipe and are read-only; the reader's own entries persist under the `rustic:cookLog` localStorage key, and print adds one blank card.

Three of the six have no photo yet (rib roast, cauliflower, easy au jus); the other three use low-resolution crops of the photo printed on the page. Generating replacements is handed off in `docs/handoff-cookbook-images.md`.

## Addendum — 2026-12-21 (shareable recipe URLs, tablet and touch layout)

**Shareable URLs.** Each recipe has its own address, `https://chases.house/cookbook/<recipe-id>` (the `id` in `cookbook/data/recipes.js`). GitHub Pages has no rewrites and the site has no build step, so there is no file behind that path: a direct visit lands on the new root `404.html`, which forwards `/cookbook/<id>` to `/cookbook/?r=<id>`; the app (`cookbook/directions/rustic.jsx`) opens the recipe and puts the clean path back with `history.replaceState`. Opening and closing recipes inside the app uses `pushState`, so Back and Forward work, and the tab title carries the recipe name. `cookbook/index.html` sets `<base href="/cookbook/">` so relative asset paths survive the deeper URL. The recipe page has a Share button (the share sheet on touch devices, copy-link elsewhere), and each card title is a real link.

Known limits: the first response for a shared link is an HTTP 404 that redirects in the browser, so chat apps show no photo-and-title preview for it; that would need a generated stub page per recipe. `python -m http.server` does not serve `404.html`, so a direct `/cookbook/<id>` load only works locally through `/cookbook/?r=<id>`. Any other missing path on the site now shows the `404.html` page instead of GitHub's default.

**Layout.** The two-column recipe page now collapses to one column at 960 px instead of 760 px (the directions column was about 260 px wide on a portrait tablet), with the ingredient list in two columns between 600 and 960 px. On touch screens (`pointer: coarse`) buttons, chips, tabs and the servings stepper are at least 40–44 px tall, and the small round controls (ingredient check, card heart, cook-mode progress segments) get an enlarged hit area. Small-caps labels are 12 px minimum on phones. Cook mode uses `100dvh`. Checked at 360, 390, 768, 1024, 1280 and 1920 px wide: no horizontal overflow on the cookbook, the site home page, the games gallery or the privacy page.

## Addendum — 2026-12-21 (changes agreed from the Astra and Neon critiques)

GPT Astra and Gemini 4 Neon each reviewed the live cookbook (`docs/audits/cookbook-ui-critique-2026-12-21/`). This addendum records what was applied: the points both raised and that held up against the code. Rustic Paper stays the theme.

**Cook mode.** "Done · next" marks the step done and never un-marks it (it used to toggle, so marking a step and then pressing Next cleared it); Finish marks the last step; Previous changes nothing. Cook mode opens at the first step not yet done, has its own history entry (Back returns to the recipe), keeps the Previous/Next bar on screen, re-requests the screen wake lock when the tab becomes visible again, and answers the arrow keys. Ingredients, the thermometer guide and the chef's note open in place under the step. "Start over" clears every check for the recipe.

**The book.** Ingredient chips sit behind an "ingredients" button, and on phones the category tabs are one scrolling row and the masthead is shorter, so the first recipes start about 530 px down a 390 px phone instead of about 960. Tabs and chips carry counts that follow the search and the other filters. A result line gives "Showing N of 26" with one "clear all filters". Search matches every word in any order and reads the chef's notes. Cards lost the tilt, the tape, the repeated category label and the star ratings (every rating was 4.5–5.0 and several were guesses). Categories and their order now live in one list, `CATEGORIES` in `cookbook/data/recipes.js`, with a new **Soups & Chilis** category. `MENUS` (same file) groups recipes served together by course; the first is the Christmas Roast Dinner, shown on the book and as "Part of the …" links on each of its recipes.

**The recipe page.** "Start cooking" and the serving count sit above the photo. The thermometer guide follows the directions that refer to it; the scan of the original page is behind "See the original page". Changing servings shows a note that times, pan sizes and amounts written into the text are not scaled. An ingredient row is one native checkbox (the whole row is the target). Times read "3 hr", not "180′". Returning to the book goes back in history, so its scroll position and filters are as they were left.

**Colour, type and access.** `--ink-mute` `#6b553b`, `--terracotta` `#a3411e` and `--terracotta-deep` `#853316` replace lighter values that failed 4.5:1 for small text; control borders use `--line-strong`. No text is under 12 px. Screens have a `main` landmark; search, stepper, notes and cook-log fields are labelled; toggles expose `aria-pressed`; text fields show a focus ring; `prefers-reduced-motion` turns the animation off. Print drops the shaded panels.

**Site link and honesty about storage.** A dark strip at the top links back to Chase's House (hidden in cook mode and print). Saved recipes, notes and cook-log entries say they are kept in this browser only. Share reports a failed copy.

**Data.** Weeknight Family Chili's stock photo (a salmon bowl) is replaced with a generated one. Amounts no longer round to sixths.

Not done, and why: a dark variant (both reviewers put it after everything above); a per-recipe link-preview page; production React builds and precompiled JSX (raised by Neon only); Wanda's Lasagna and Lemon Garlic Tenderloin, whose amounts look per-serving and so read wrong at the default serving count (they need the original recipes, not a guess); unit plurals ("3 cup").

## Addendum — 2026-12-23 (link previews, Hearth theme, lasagna amounts)

**Link previews.** A shared recipe link used to answer HTTP 404 and redirect in the browser, so chat apps found no title or photo to show. `tools/cookbook-pages.cjs` now writes `cookbook/<recipe-id>/index.html` for every recipe: a copy of `cookbook/index.html` with that recipe's `<title>`, description, canonical URL and Open Graph / Twitter tags (`og:image` is the recipe photo, made absolute). The app loads unchanged and reads the id from the path. Canonical recipe URLs gain a trailing slash (`/cookbook/<id>/`), which is the form GitHub Pages serves a folder at; the old form still works (Pages redirects it), and a recipe without a page still falls back through `404.html`. Run `node tools/cookbook-pages.cjs` after adding a recipe or changing its id, title, blurb or photo; `--check` fails if any page is missing, stale or orphaned. This is the site's only generated output, and it is committed.

**Hearth theme.** An optional dark theme (warm charcoal, cream ink, lighter terracotta; every text colour at least 4.5:1), switched from the site strip and kept in `localStorage` under `rustic:theme`. Paper stays the default and the theme never changes by itself; print always uses paper.

**Data.** Wanda's Lasagna had been entered per serving (following a header comment in `recipes.js` that contradicted how amounts are scaled), so it showed "⅙ clove garlic" at its own 5 servings. Its amounts are multiplied by 5, which gives whole numbers throughout (1 onion, 3 lb beef, 4 eggs, 1 lb noodles), and the comment now says amounts are for the whole recipe. Lemon Garlic Tenderloin is mixed (some amounts per batch, some per serving) and is left for the original recipe. Count units now take a plural above one ("2 cups", "3 cloves", "2 lg cans").

**Stranger tests (same day).** GPT Astra and Gemini 4 Neon each used the branch as a first-time visitor through eight tasks (`docs/audits/cookbook-stranger-test-2026-12-23/`). Applied: Wanda's Lasagna now serves about 12 (both found 5 implausible for 3 lb of beef and 3 lb of ricotta; the original gives no yield, so the note says it is an estimate), and its layering step says to split the cheese between layers instead of naming the whole amount; a total-time filter (any time / under 30 min / under 1 hr / under 2 hr); Back restores the scroll position of every page, the book's filters survive leaving the cookbook and coming back, and an opened menu stays open; the ingredient drawer has a "show N recipes" button; the sticky ingredient list scrolls on its own instead of running off a short laptop screen; the recipe button reads "Resume cooking · step N of M" mid-cook, Finish clears that cook's checks, and "start over" asks twice; a "see the original page" link sits under the attribution, cards with an original page say so, and the scan's caption says to tap it for full size; Share shows the link to copy when the share sheet and the clipboard both fail; the saved filter shows its count; the card heart is a 44 px target on touch; the current cook-mode step has an outline; the tab row fades at its edge on phones; focus moves to a recipe's title after an in-app move. Not applied: precompiling the JSX (raised before, still deferred), a theme switch inside cook mode, per-card adjusted serving counts, scans for recipes that have none.
