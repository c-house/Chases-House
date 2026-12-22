*Inspection method: Live browser review via Chrome DevTools MCP (`http://localhost:3030/cookbook/`, `/cookbook/garlic-herb-rib-roast`, `/cookbook/horseradish-sauce`, `/cookbook/wanda-lasagna`, and `/`) at phone (`390×844`, touch), tablet (`768×1024`, touch), and laptop (`1280×720`), cross-checked against [rustic.jsx](source/rustic.jsx), [recipe-lib.js](source/recipe-lib.js), [recipes.js](source/recipes.js), and [index.html](source/index.html).*

---

## 1. Verdict

**The Family Cookbook** has genuine editorial warmth: the Rustic Paper palette, serif typography, inline scaled ingredients (`{i:N}`), handwritten recipe scans, thermometer chart, and roast log make it feel like a real heirloom book rather than a generic recipe scraper. What holds it back are three structural gaps: **active kitchen usability** (Cook Mode has a step-unchecking bug, hides ingredients and the thermometer guide, and breaks Back navigation; the home page buries all recipes below a wall of 24 filter chips on phones), **data and contrast regressions** (at least two recipes scale to nonsensical fractions like `⅚ eggs` and `⅙ lb lasagna noodles`, wrong stock photos appear on cards, and muted ink/terracotta/gold fail WCAG AA contrast across key labels), and **isolation** (no navigation back to Chase's House, no cross-links between recipes that form a meal, and browser-only `localStorage` presented as if it were shared family state).

---

## 2. Findings (Most Important First)

### P0 — Broken Core Data & Kitchen Interactions

#### 1. Recipe scaling produces broken quantities on live recipes (and contradicts parentheticals)
- **Where:** Recipe detail & Cook Mode — `/cookbook/wanda-lasagna`, `/cookbook/lemon-garlic-tenderloin`, `/cookbook/pot-roast-for-two`, `/cookbook/horseradish-sauce`, `/cookbook/mississippi-pot-roast` ([recipes.js](source/recipes.js), [recipe-lib.js](source/recipe-lib.js#L13-L35)).
- **What happens:**
  - `wanda-lasagna` (`baseServings: 5`) was authored with per-serving numbers (following the stale header comment in `recipes.js`), while the app treats `amount` as a whole-batch value (`amount * (servings / baseServings)`). At default 5 servings it displays **`⅙ medium onion`**, **`⅙ clove garlic`**, **`⅝ lb lean ground beef`**, **`⅚ eggs`**, and **`⅙ lb lasagna noodles`**.
  - `lemon-garlic-tenderloin` (`baseServings: 4`) has the same drift: **`⅚ tsp salt`**, **`⅛ tsp black pepper`**, **`⅓ cup celery`**, **`⅜ lb mushrooms`**, **`½ sprigs fresh thyme`**.
  - `formatAmount` snaps within `0.04` to `1/6`, turning `1.15 lb` (`pot-roast-for-two`) into **`1⅙ lb chuck roast`**.
  - Units never pluralize (`3 cup baby carrots`, `4 cup half-and-half`, `½ sprigs`).
  - Hardcoded parentheticals break when scaled: doubling `horseradish-sauce` prints **`3 tbsp lemon juice (about half a lemon)`**; doubling `mississippi-pot-roast` prints **`1 cup salted butter (1 stick)`**.
  - Scaling `garlic-herb-rib-roast` from 10 to 5 servings changes the roast to `2½ lb`, while Step 1 still reads `Bake 2 hours` with no warning near the stepper (the caveat is buried at the bottom of Chef's Note).
- **Why it hurts:** A family member following Wanda's Lasagna or scaling the Christmas roast will ruin dinner.
- **Fix:**
  - Fix the comment in `recipes.js` to explicitly state whole-batch amounts and multiply `wanda-lasagna` (×5) and `lemon-garlic-tenderloin` back to real batch quantities.
  - Tighten `formatAmount` fraction matching (drop `1/6` and `5/6` from `FRACTIONS`, reduce tolerance from `0.04` to `0.025`, and format weights in decimals like `1.15 lb` or nearest quarter-pound).
  - Add simple unit pluralization (`cup/cups`, `clove/cloves`, `sprig/sprigs`, `can/cans`, `slice/slices`).
  - Add an optional `scaleNote` field on ingredients/recipes (e.g., hide parenthetical equivalents when `servings !== baseServings`, and show an inline banner under the stepper when scaled: *"Scaled to 5 servings — adjust bake time and pan size; use a thermometer."*).

#### 2. Cook Mode actively fights the cook at the counter
- **Where:** Cook Mode on `/cookbook/garlic-herb-rib-roast` and `/cookbook/horseradish-sauce`, all viewports ([rustic.jsx](source/rustic.jsx#L819-L896)).
- **What happens (all reproduced live):**
  - **"Next step" un-checks a completed step:** Clicking `MARK DONE` sets `checkedSteps[0] = true`. Clicking `NEXT STEP →` executes `toggleStep(current)` ([rustic.jsx:889](source/rustic.jsx#L889)), flipping step 0 back to `false`!
  - **No scroll-to-top on entry:** Clicking `Start cook mode →` from mid-page (`y=720` on 1280×720) renders Cook Mode still scrolled down, hiding `< EXIT COOK MODE` and the recipe title off-screen above the viewport.
  - **Missing reference drawer:** Step 2 of `garlic-herb-rib-roast` literally says *"see the thermometer guide and our notes below"*, yet Cook Mode hides the thermometer guide, chef's note, and full ingredients list. Exiting Cook Mode to check them resets `current` back to Step 1 (`useState(0)`).
  - **Browser Back kicks you out of the recipe:** `setView('cook')` never pushes history state, so pressing Back (or swiping back on iOS/Android) jumps straight to `/cookbook/` instead of the recipe page.
  - **Stale progress across cooks:** `checkedSteps` and `checkedIng` persist in `localStorage` forever with no "Reset / Clear" button, so steps stay marked done on your next cook.
  - **Fragile Wake Lock & no hands-friendly nav:** `navigator.wakeLock` is requested once on mount and never re-acquired on `visibilitychange` (mobile browsers drop wake locks when switching apps or locking). There are no keyboard arrow shortcuts (`←`/`→`), swipe gestures, or tappable countdown timers on times like `2 hours` or `15 minutes`.
- **Fix:**
  - Change `next step →` to call `markStepDone(current)` (idempotent `true`), never `toggleStep`.
  - Scroll to `(0, 0)` on Cook Mode enter/exit, push `#cook` (or `?cook=1`) to `history`, and keep `currentStep` lifted in `RusticApp` (or keyed by recipe) so peeking back preserves place.
  - Add a compact collapsible bottom/top drawer in Cook Mode with two tabs: **Ingredients** (with live check-offs) and **Reference** (Thermometer guide + Chef's note when present).
  - Add a `Reset checks` action next to Ingredients and in Cook Mode's header, re-acquire `wakeLock` on `visibilitychange === 'visible'`, and add `ArrowLeft`/`ArrowRight` + horizontal touch swipe support.

#### 3. Zero recipes appear above the fold on phones (and zero recipe titles on 1280×720 laptops)
- **Where:** Home screen (`/cookbook/`) at `390×844` and `1280×720` ([rustic.jsx](source/rustic.jsx#L477-L535)).
- **What happens:**
  - At `390×844` (phone), the masthead (`203px`), search input, full-width `favorites only` pill, 2 wrapped rows of category tabs, and a **7-row wall of 24 ingredient chips** push the `Mains` heading to `y = 876px` and the first card to `y = 961px`. The entire first viewport contains zero recipes.
  - At `1280×720` (laptop), `Mains` starts at `y = 519px`; only the top slice of row-1 photos is visible, with zero titles above the fold.
  - At `390×844`, wrapping `.rustic-tab` onto 2 rows floats the active `ALL` terracotta underline mid-container while the horizontal hairline sits below row 2.
- **Why it hurts:** Opening a family cookbook should immediately show food, not a form-heavy filter panel. At 100+ recipes, a flat chip wall will grow even taller.
- **Fix:**
  - Collapse **Filter by ingredient** behind a compact `Filters (0)` toggle pill next to the search bar (showing active chips inline only when selected).
  - Turn category tabs into a single horizontal scrollable rail (`display: flex; overflow-x: auto; white-space: nowrap; scrollbar-width: none;`) on `< 760px` so active underlines stay anchored to the rail border.
  - Tighten the mobile masthead (`font-size: 38px`, single-row eyebrow, padding `16px 16px 14px`) and put `favorites` as an icon+label chip inline with `Filters` so the first recipe cards land around `y = 280–340px` on phone and `y = 300px` on laptop.

---

### P1 — High-Impact Usability, Visual Design & Accessibility Issues

#### 4. Systematic WCAG AA contrast failures across muted ink, terracotta, gold, and borders
- **Where:** All screens, all viewports ([rustic.jsx](source/rustic.jsx#L24-L36)).
- **Measured contrast ratios (live DOM palette):**
  - `--ink-mute` (`#8a7354`) on `--paper` (`#f3ead8`) = **3.77:1** (fails AA `4.5:1` — tabs, card metadata, step titles, masthead labels, search placeholder).
  - `--ink-mute` (`#8a7354`) on `--paper-deep` (`#e2cfae`) = **2.95:1** (fails even large-text `3:1` — `10px` Roast Log field labels, Thermometer Guide footnote, no-photo placeholders).
  - `--terracotta` (`#b8502a`) on `--paper` (`#f3ead8`) = **4.16:1** (fails AA `4.5:1` — `13px` mono ingredient amounts, `Start cook mode →` and `+ add a cook` button text, `clear all` / `reset` links).
  - `--terracotta` (`#b8502a`) on `--paper-deep` (`#e2cfae`) = **3.26:1** (fails AA — `CHEF'S NOTE` header).
  - `--gold` (`#c08a2e`) on `--paper` (`#f3ead8`) = **2.54:1** (fails AA text and `3:1` non-text UI — star ratings).
  - `.rustic-chip .count` (`opacity: 0.55` over `#5a4630`) ≈ **2.2:1**.
  - `--line` (`#c9b48d`) on `--paper` (`#f3ead8`) = **1.69:1** (fails WCAG 1.4.11 `3:1` for input borders and chip outlines).
- **Why it hurts:** Kitchen tablets and phones sit at arm's length under bright overhead lights or glare; low-contrast 10–13px labels become unreadable.
- **Fix:** Darken the supporting ink and accent tokens while keeping the warm paper feel:
  - `--ink-mute: #6b553b` (**5.74:1** on `#f3ead8`; **4.50:1** on `#e2cfae`)
  - `--terracotta: #a3411e` (**5.36:1** on `#f3ead8`; **4.20:1** on `#e2cfae` — use `--terracotta-deep: #853316` on `--paper-deep` for **5.45:1**)
  - `--gold: #8c6112` (or remove star ratings entirely — see Finding 9)
  - `--line: #9a8360` (borders on inputs/chips ≥ `3.0:1`; keep lighter `#c9b48d` only for purely decorative rules)
  - Drop `.rustic-chip .count` opacity from `0.55` to `0.85` (or use `--ink-mute`).

#### 5. Wrong stock photos & uncoordinated imagery break trust in a personal family book
- **Where:** Home cards & Recipe hero (`/cookbook/`, `/cookbook/family-chili`, `/cookbook/lemon-garlic-tenderloin`).
- **What happens:**
  - **Weeknight Family Chili** (`photo-1547592180-85f173990554`) displays a top-down bowl of **salmon, rice, green beans, and cherry tomatoes** — not chili.
  - **Lemon Garlic Baked Tenderloin** (`photo-1432139509613-5c4255815697`) shows a dark seared steak with red-wine jus and broccolini.
  - Glossy Unsplash food photography sits directly beside candid home-kitchen stove shots (`Thomas Keller's Roast Chicken` on a white range) with inconsistent framing and white balance.
- **Why it hurts:** Seeing salmon on "Dad's Weeknight Family Chili" immediately signals placeholder data rather than a real family artifact.
- **Fix:** Replace the mismatched chili and tenderloin photos immediately. Longer-term, prefer honest family photos or an intentional warm typographic/illustrated fallback card (a refined `.rustic-no-photo` treatment, not plain muted Caveat) over generic stock placeholders, and apply a subtle uniform warm color-grade/shadow (`filter: saturate(0.95) contrast(1.02)`) so mixed kitchen lighting harmonizes on cream paper.

#### 6. Faceted filters create silent dead-ends, and `ginger` is unfilterable
- **Where:** Home screen (`/cookbook/`) — ingredient chips + category tabs ([rustic.jsx:424](source/rustic.jsx#L424), [recipes.js:995](source/recipes.js#L995)).
- **What happens:**
  - `tagCounts(RECIPES)` is memoized once across all 26 recipes. Switching to `Desserts` still shows `beef 9`, `pork 1`, `garlic 12`; clicking any of them lands on an empty screen.
  - `maple-ginger-salmon` has tag `'ginger'`, which isn't listed in `TAG_GROUPS`, so it never appears as a filter chip.
  - Search has no clear (`×`) button, no visible count of matching recipes (the masthead still reads `26 RECIPES` while showing 2 results), and no one-click "Clear all filters" when search + category + favorites + tags combine to 0 results.
- **Fix:** Compute dynamic tag counts against recipes filtered by `(category, query, favoritesOnly)` and disable/hide `0`-count chips (keeping selected chips visible so they can be deselected). Add `'ginger'` (or auto-derive ungrouped tags). Add a `×` clear button inside the search input, show `"Showing 4 of 26 recipes"` when any filter is active, and provide a single `Reset filters` button in the empty state.

#### 7. Local-only `localStorage` data masquerades as shared family records
- **Where:** Recipe detail — `Roast log`, `My notes`, `Save`, and Home `favorites only` ([rustic.jsx:588-625](source/rustic.jsx#L588-L625)).
- **What happens:**
  - Nothing tells the reader that Roast Log entries, personal notes, and saved favorites live only in *this browser on this device*. A family member logging "Christmas 2026" on the kitchen iPad won't see it on their phone or share it with relatives.
  - Seed entries in `Roast log` (`Christmas 2023`) render empty underlined slots (`ROAST WEIGHT`, `OVEN TEMP`, `TIME IN OVEN`, `REST TIME`) that look visually identical to editable inputs, but clicking them does nothing because they are read-only `<div>`s.
- **Fix:**
  - Label local state honestly: add a subtle caption next to `My notes` and `Roast log` (*"Saved in this browser — export or copy to share with the family"*), and offer a one-click `Copy entry` button on each Roast Log card so a cook can text/paste it to the site maintainer or family chat.
  - Style seed entries as compact read-only archival summaries (showing only populated fields, e.g., `Christmas 2023 · Pulled 142° → Peak 152° — From the handwritten note on the printout`), reserving the blank underlined form strictly for editable `+ add a cook` entries.

#### 8. Accessibility semantics, focus states, text sizes, and touch targets need cleanup
- **Where:** Across all three screens ([rustic.jsx](source/rustic.jsx)).
- **Specific issues found in DOM inspection:**
  - **Missing landmarks:** Home and Recipe pages have `0` `<main>` and `0` `<nav>` landmarks.
  - **Unlabeled form controls:** Search `<input>` has no `<label>`, `aria-label`, `id`, or `name` (triggers Chrome DevTools console issue); Roast Log `<label>`s lack `htmlFor`/`id` bindings (`0/16` linked); `My notes` `<textarea>` has no `<label>` or `aria-label`; servings stepper `–` / `+` buttons have no `aria-label`, and the serving count has no `aria-live="polite"`.
  - **Broken checkbox & toggle semantics:** Ingredient checkboxes are `<button aria-label="check off">` — screen readers announce `"check off, button"` 19 times without the ingredient name or checked state (`aria-checked`). Category tabs lack `role="tablist"`/`role="tab"`/`aria-selected` (or `aria-pressed`). Ingredient chips, `favorites only`, and Cook Mode `mark done` lack `aria-pressed`. Thermometer table `<th>` cells lack `scope="col"`.
  - **Sub-minimum text & targets:** Multiple uppercase labels (`Roast log` field labels, `Servings`, `Chef's note`, step titles, card category) are `10px` on tablet/laptop (unpatched by the `< 760px` `.smallcaps` override, and `.rustic-log-field label` isn't `.smallcaps`). On desktop, checkboxes are `22×22px` and card heart buttons are `16×19px` (below WCAG 2.2 `24×24px`). On touch (`pointer: coarse`), `.rustic-checkbox::after { inset: -12px }` expands to `46px` tall inside `~39px` rows, **overlapping adjacent ingredients**.
  - **Focus & motion:** `.rustic-input`, `.rustic-note`, and `.rustic-log-field input` set `outline: none` without a visible `:focus-visible` indicator on the search bar. Zero `@media (prefers-reduced-motion: reduce)` rules exist despite `.rustic-fade` translating `8px` on every view change.
- **Fix:**
  - Wrap page bodies in `<main>` and navigation bars in `<nav aria-label="...">`.
  - Replace ingredient checkbox buttons with native `<label><input type="checkbox" .../>...</label>` spanning the full ingredient row — eliminates the overlapping hit targets, solves messy-hand tapping, and gives native keyboard + screen-reader semantics for free.
  - Set minimum UI text size to `12px` (`0.75rem`) everywhere; make card heart buttons `36×36px` (desktop) / `44×44px` (touch) with `display: inline-flex; align-items: center; justify-content: center;`.
  - Add `:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 2px; }` on all inputs/textareas, add `aria-label`s to search/stepper/notes, link all Roast Log `htmlFor`/`id` pairs, add `aria-pressed` to toggle chips/buttons, and wrap animations in `@media (prefers-reduced-motion: reduce) { .rustic-fade, .rustic-card { animation: none; transition: none; } }`.

#### 9. Recipe detail layout & visual polish rough edges
- **Where:** Recipe detail & Home cards across `390×844`, `768×1024`, and `1280×720`.
- **What happens:**
  - **Primary CTA buried on mobile:** On `390×844`, the top bar stacks `< BACK TO BOOK` over `SHARE / PRINT / SAVE` (`98px` of boxed chrome), while `START COOK MODE →` sits `~1,100px` down below the hero photo and ingredients.
  - **Original scan interrupts the cooking flow:** On `garlic-herb-rib-roast`, `original.jpg` renders inline at `704×1008px` right between `Chef's note` and `Thermometer guide` — pushing the operationally critical Thermometer Guide a full screen below Step 2's reference to it.
  - **Broken card hover lift:** `RusticCard` sets inline `style={{ transform: rotate(...) }}` ([rustic.jsx:553](source/rustic.jsx#L553)), overriding `.rustic-card:hover { transform: translateY(-3px); }` via CSS specificity.
  - **Orphaned hairline on mobile:** On `390×844`, the flex divider `<span>` after `— from Family recipe printout` stays dangling at the end of line 1 (`— from Family recipe printout   |`) when `prep 15′ · cook 180′` wraps underneath.
  - **Awkward time formatting:** Uses prime symbols (`prep 15′ · cook 180′`, `cook 480′`, `cook 0′` on Horseradish Sauce) and raw minutes on cards (`195 min`, `490 min`).
  - **Misaligned ruled notebook lines:** `.rustic-note` has `padding: 16px 20px; line-height: 29px` over a `28px/29px` repeating gradient, so Caveat text sits across the horizontal rules instead of on them.
  - **Unquantified ingredient indentation:** On `horseradish-sauce`, `black pepper, to taste` still renders an empty `<span style={{ marginRight: 8 }}>`, indenting it `8px` off the column edge.
  - **Redundant/decorative noise:** `MAINS` smallcaps repeats on every card directly beneath the 42px `Mains` heading; a single translucent tape strip appears only on `idx === 0` of each section (looking like a layout glitch over light photos); hardcoded `4.5–5.0` star ratings are non-interactive synthetic clutter in a private family book.
- **Fix:**
  - Put `Start cook mode` in a sticky bottom bar on mobile (or directly beneath the recipe metadata) and simplify the top bar to a subtle text link `← Book` + compact icon-with-label actions.
  - Move `Thermometer guide` directly under `Directions` (before `Chef's note`), and collapse the original handwritten scan behind a thumbnail card or `<details>` ("View original handwritten page / printout") that opens full-size in a modal/lightbox.
  - Format times cleanly (`formatDuration`: `5 min`, `1 hr 30 min`, `8 hr`; omit `cook` when `cookMin === 0`).
  - Replace the literal `|` divider `<span>` with CSS gap/dot separators or `display: none` on `< 760px`; omit the amount `<span>` when `ing.amount == null`; pass `--tilt` as a CSS custom property so hover can compose `transform: rotate(var(--tilt)) translateY(-3px)`.
  - Align `.rustic-note` rules with `padding: 4px 20px 16px; background-position: 0 4px; background-size: 100% 29px;`.
  - Drop synthetic star ratings, drop the `idx === 0` tape strip, and show category labels on cards *only* when viewing ungrouped lists (e.g., Search results, Favorites, or Collections).

#### 10. Share, Print & Runtime Loading Polish
- **Where:** Recipe detail actions & [index.html](source/index.html#L25-L31).
- **What happens:**
  - **Silent share failure:** `RusticShareButton` wraps `navigator.share` / `navigator.clipboard.writeText` in an empty `catch {}`. On HTTP LAN testing or restricted browsers, clicking Share gives zero feedback.
  - **Print stylesheet gaps:** `@media print` uses non-standard `zoom: 0.8` (inconsistent in Firefox) and leaves `--paper-deep` (`#e2cfae`) shaded boxes on `Chef's note`, `Thermometer guide`, and `Roast log` despite the button tooltip promising *"a clean, ink-friendly copy"*.
  - **Dev React + in-browser Babel:** `index.html` ships `react.development.js`, `react-dom.development.js`, and `@babel/standalone` (~2MB+ parse/transpile on every direct recipe link hit), causing a noticeable blank-paper delay on mobile phones.
  - **Scroll restoration:** Clicking `back to book` always jumps to `window.scrollTo(0, 0)` instead of restoring the user's position in the recipe list.
- **Fix:**
  - Add a visible fallback on share failure (select-and-copy modal/toast or `execCommand('copy')` fallback), and on `pointer: coarse` fall back to clipboard copy if `navigator.share` throws anything other than `AbortError`.
  - In `@media print`, replace `zoom: 0.8` with explicit print font-size/spacing (`font-size: 10.5pt`), set `.rustic-panel, .rustic-chef-note { background: transparent !important; border: 1px solid #999; }`, and hide `Start cook mode` / checkboxes cleanly.
  - Switch to `react.production.min.js` + `react-dom.production.min.js`, and either precompile `rustic.jsx` into plain JS (a 1-line commit hook / script still keeps zero runtime build infra) or remove JSX from the single file.
  - Save `homeScrollY` before navigating into a recipe and restore it on `back to book`.

---

### Theme Critique: Rustic Paper vs. Chase's House

1. **Does Rustic Paper hold together?**
   Yes — the emotional metaphor works well. Warm cream paper (`#f3ead8`), espresso ink (`#2b1e14`), terracotta (`#b8502a`), Cormorant Garamond + Lora + IBM Plex Mono genuinely feel like a well-loved kitchen book. Notice that `http://localhost:3030/` already shares key DNA in its `:root` palette (`--text-primary: #f0e6d3`, `--terracotta: #b05a3a`, `--bark: #3a2a1c`). What weakens Rustic Paper right now is washed-out secondary contrast (`--ink-mute`, `--gold`, `--line`), slightly rigid rectangular ghost buttons on the recipe toolbar, and overusing `Caveat` for multi-field form inputs and long placeholder sentences (keep `Caveat` for short marginalia/signatures and use `Lora` italic or regular for typed inputs so they remain legible).
2. **How should it relate to Chase's House and link back?**
   Right now clicking `Cookbook` from the dark pine-forest cabin (`#0d1410` / `#152821`, Fraunces + Bricolage Grotesque) dumps the user onto a full-bleed cream page with **zero mention of Chase's House and no way back** to `Home`, `Games`, or `Files`.
   - **Recommended bridge:** Add a slim, `40px` **Cabin Header strip** at the very top of `/cookbook/` (hidden in `@media print` and Cook Mode) styled in Chase's House's own surface tokens: `#152821` background, `#f0e6d3` text, Fraunces wordmark `Chase's House` (`/` on the left), and the matching site links `Home · Games · Cookbook (active, #e8b75a gold dot) · Files` on the right (collapsing cleanly on mobile to `← Chase's House` + compact section menu). That frames Rustic Paper as *"the cream cookbook lying open on the cabin table"* instead of an orphaned microsite.
   - Keep the masthead (`The Family Cookbook`) cleanly below the strip, and remove `"Hello my friends —"` from the top-right eyebrow unless it's a recognized family inside joke (it currently reads like a stray Chef Jean-Pierre quote in the header chrome).
3. **Should the cookbook offer a dark variant?**
   **Yes — as an optional `Paper / Hearth` toggle in the header strip, defaulting to Rustic Paper.** Cooking late in the evening or coming straight from Chase's House makes a dark mode genuinely useful, and Cook Mode in particular benefits from a low-glare dark surface at night. Do **not** auto-invert colors; define a deliberate **Hearth** palette rooted in Chase's House's dark surfaces:
   - `--paper: #151b17` (deep cabin slate-pine) or warm hearth `#1b1713`
   - `--paper-2: #222923` / `#25201a`
   - `--paper-deep: #2b322b` / `#2f2820`
   - `--ink: #f0e6d3` (contrast ~13.8:1)
   - `--ink-soft: #c7bba6` (~9.2:1)
   - `--ink-mute: #9c907b` (~5.4:1)
   - `--terracotta: #e07a52` (~5.8:1 on `#1b1713`)
   - `--line: #5b5244`
   Store the user's choice in `localStorage`, and always print on white regardless of theme.

---

## 3. Organization Proposal (Scaling from 26 to 100+ Recipes)

Today's organization already strains at 26 recipes: **Mains holds 13 of 26 recipes (50%)** — mixing soups, chilis, roasts, weeknight skillets, salmon, and lasagna — while **Appetizers has 1 recipe**, and the **8-recipe Christmas roast dinner cluster** (`Rib Roast`, `London Broil`, `Yorkshire Pudding`, `Cauliflower Polonaise`, `Candied Carrots`, `Au Jus`, `Easy Au Jus Sauce`, `Horseradish Sauce`) is scattered across three categories with zero links between them.

### 1. Categories & Display Order (8 balanced buckets)
Replace the current 6 categories with 8 meal-shaped categories that stay balanced past 100+ recipes:
1. **Mains** — meats, poultry, seafood, baked pastas/casseroles (`Rib Roast`, `London Broil`, `Sunday Roast Chicken`, `Keller's Chicken`, `Pot Roast for Two`, `Mississippi Pot Roast`, `Lemon Garlic Tenderloin`, `Cordon Bleu`, `Maple-Ginger Salmon`, `Wanda's Lasagna`)
2. **Soups & Chilis** — currently hidden inside Mains (`Weeknight Family Chili`, `Kroll's Chili`, `Broccoli Cheddar Soup`; grows fast in family books)
3. **Sides** — vegetables, starches, breads/Yorkshires (`Three-Cheese Baked Mac`, `Candied Carrots`, `Cauliflower Polonaise`, `Grandma's Yorkshire Pudding`)
4. **Sauces & Condiments** — pan sauces, dips, rubs (`Au Jus`, `Easy Au Jus Sauce`, `Horseradish Sauce`, `Yum Yum Sauce`)
5. **Appetizers & Snacks** — starters, party food (`Fried Artichoke Hearts`)
6. **Breakfast & Brunch** — (`Tall Buttermilk Pancakes`, `Banana Bread`)
7. **Baking & Breads** *(activate once 3+ loaves/rolls/biscuits exist; until then keep `Banana Bread` in Breakfast or Baking)*
8. **Desserts** — (`Brown Butter Chocolate Chip Cookies`, `Blueberry Ice Cream`)

*Rule:* Hide any empty category tab automatically, and show the count next to each tab (`Mains 10`, `Soups & Chilis 3`) so readers see the shape of the book immediately.

### 2. Collections & Menus (First-Class Layer Above Categories)
Add a `COLLECTIONS` array in `recipes.js` (each recipe can belong to 0..N collections via `collections: ['christmas-roast']` or collection-owned recipe ID lists). Two types:
- **Menus (complete meals cooked together):**
  - **Christmas Roast Dinner** — `Garlic Herb-Rubbed Rib Roast` (or `Mom's London Broil`), `Grandma's Yorkshire Pudding`, `Cauliflower Polonaise`, `Candied Carrots`, `Easy Au Jus Sauce` / `Au Jus`, `Horseradish Sauce`. Displays a menu landing view grouped by course (*The Roast → The Sides → The Sauces*) with a combined prep-timeline note.
  - **Sunday Chicken Dinner** — `Thomas Keller's Roast Chicken` or `Sunday Roast Chicken` + `Three-Cheese Baked Mac` + `Candied Carrots`.
- **Curated Collections (browse by mood or provenance):**
  - **From the Family Box** — recipes attributed to relatives or carrying original handwritten scans (`Mom's London Broil`, `Wanda's Lasagna`, `Lemon Garlic Tenderloin`, `Kroll's Chili`, `Tall Buttermilk Pancakes`, `Brown Butter Cookies`, `Three-Cheese Baked Mac`, `Weeknight Family Chili`).
  - **Weeknight ≤ 40 Min** — `Maple-Ginger Salmon`, `Inside-Out Cordon Bleu`, `Broccoli Cheddar Soup`, `Fried Artichoke Hearts`.
  - **Low & Slow** — `Mississippi Pot Roast`, `Pot Roast for Two`, `Kroll's Chili`, `Mom's London Broil`.

### 3. Tags & Structured Filters (Replacing the 24-Chip Wall)
Split unstructured `tags` into three clean, orthogonal filter axes inside a collapsible **Filter drawer / popover** (keeping the home page clean):
- **Primary ingredient (pick 1+):** `beef`, `chicken`, `pork`, `fish`, `pasta`, `vegetables`, `dairy/cheese`, `chocolate/fruit` (stop tagging pantry staples like `flour`, `sugar`, `salt`, `onion`, `garlic`, `butter` as primary browse chips — nobody browses a 100-recipe cookbook by "has flour" or "has garlic"; leave pantry items searchable via text search!).
- **Time:** `Under 30 min`, `30–60 min`, `1 hr+` (derived automatically from `prepMin + cookMin`).
- **Method / Occasion:** `oven`, `stovetop`, `slow-cooker`, `grill`, `no-cook`, `make-ahead`, `holiday`, `has-original-scan`.

All chip counts update dynamically against the active category/search/filters, and `0`-match options dim/disable.

### 4. Sorting
Add a compact `Sort:` dropdown beside the filter button (defaulting to **Category view** on `All`, or **Title / Time** inside a single category):
- **By Category** (default when browsing `All`)
- **Quickest first** (`prepMin + cookMin` ascending — best at 5:30 PM on a Tuesday)
- **Recently added** (add an `added: 'YYYY-MM-DD'` field to each recipe)
- **A – Z**
- **Saved first** (lifts bookmarked recipes to the top without hiding everything else)
*(Remove rating sort and hardcoded star ratings.)*

### 5. Search
Upgrade `matchesSearch` from raw substring `.includes(needle)` to **tokenized multi-word AND matching** (`"pork lemon"` matches `Lemon Garlic Baked Tenderloin` even when the words aren't adjacent) with weighted ranking:
1. Title match
2. Author / family attribution match (`"Mom"`, `"Wanda"`, `"Keller"`)
3. Ingredient name match
4. Tags / cuisine / blurb / notes match
Show a tiny match hint on cards when a query matches something not visible in the title (e.g., `Matched ingredient: prepared horseradish`), plus a `×` clear button and `"4 recipes"` live count.

### 6. What the Home Screen Shows First (Vertical Rhythm)
1. **Slim Chase's House top bar** (`40px`, dark cabin theme, links back to `Home · Games · Cookbook · Files` + `Paper / Hearth` theme toggle).
2. **Compact Masthead** (`The Family Cookbook` + subtle recipe count, ~90px desktop / ~75px mobile).
3. **Single Sticky Utility Row:** Search input (with `×`) + `Filters` button (with active badge) + `Saved` toggle + `Sort` select.
4. **Horizontal Category Rail:** `All · Mains · Soups & Chilis · Sides · Sauces · Appetizers · Breakfast · Desserts` (single scrollable line on mobile).
5. **Featured Menus / Collections Strip** (only when unfiltered on `All`): 3–4 compact horizontal cards (*Christmas Roast Dinner · 7 recipes*, *From the Family Box · 8 recipes*, *Weeknight ≤ 40 min · 4 recipes*, plus *Recently Viewed* if the user has visited recipes).
6. **Recipe Grid** — immediately visible above the fold on laptop and tablet, and starting right at the top half of a phone screen once you clear the compact header. At 100+ recipes, switch the `All` view from rendering all 100 cards vertically to either paginated/virtualized sections ("Show all 28 Mains →") or a flat sortable grid.

### 7. Cross-Linking Related Recipes
Add two optional fields to `recipes.js`:
- `pairsWith: ['horseradish-sauce', 'easy-au-jus-sauce', 'grandmas-yorkshire-pudding', 'candied-carrots']`
- `seeAlso: ['moms-london-broil']` (for variations/alternatives, e.g., `Sunday Roast Chicken` ↔ `Thomas Keller's Roast Chicken`; `Au Jus` ↔ `Easy Au Jus Sauce`; `Weeknight Family Chili` ↔ `Kroll's Chili`; `Mom's London Broil` ↔ `Grandma's Yorkshire Pudding`).

Render a compact **"Make a meal of it" / "Related recipes"** strip at the bottom of each recipe page (and show a small badge like `Part of: Christmas Roast Dinner →` right under the hero metadata) using mini horizontal cards (`photo + title + time`).

---

## 4. Top Ten Changes (Ranked)

| Rank | Change | Effort | Impact |
| :--- | :--- | :---: | :---: |
| **1** | **Fix broken ingredient data & scaling math** (`wanda-lasagna` ×5, `lemon-garlic-tenderloin`, tighten `formatAmount`, pluralize units, add scaling warning banner for bake times). | S | **High** |
| **2** | **Fix Cook Mode bugs & add Reference drawer** (fix `next step` un-checking done steps, scroll to top on enter, push history state so Back returns to recipe, add Ingredients + Thermometer/Notes drawer, reset checks button, `visibilitychange` Wake Lock). | M | **High** |
| **3** | **Collapse the 24-chip filter wall & make category tabs single-row** so recipe cards appear above the fold on `390×844` phones and `1280×720` laptops, with dynamic scoped tag counts. | S | **High** |
| **4** | **Fix WCAG AA contrast & typography floor** (darken `--ink-mute` to `#6b553b`, `--terracotta` to `#a3411e`, `--line` to `#9a8360`, raise all `10px` labels to `≥12px`, remove synthetic gold stars). | S | **High** |
| **5** | **Add the Chase's House return bar & optional Hearth dark theme** (`40px` cabin-green site nav strip linking back to `/`, `/games/`, `/files/`, plus a `Paper / Hearth` toggle). | M | **High** |
| **6** | **Re-enable full accessibility semantics & full-row ingredient checkboxes** (native `<label>`+checkbox rows eliminating overlapping touch targets, `<main>`/`<nav>` landmarks, `aria-label`s, `htmlFor` on Roast Log, `:focus-visible`, `prefers-reduced-motion`). | M | **High** |
| **7** | **Add Menus, Collections & `pairsWith` cross-links** (create *Christmas Roast Dinner*, *From the Family Box*, *Weeknight ≤ 40 min*; split out *Soups & Chilis*; cross-link paired roasts, sides, and sauces). | M | **High** |
| **8** | **Replace mismatched stock photos & clean up recipe detail hierarchy** (fix salmon photo on `Weeknight Family Chili` and steak photo on `Lemon Garlic Tenderloin`; move Thermometer Guide above the `1008px` original scan and collapse the scan into an expandable preview; format times as `3 hr` / `8 hr` and omit `cook 0′`). | S | **Medium** |
| **9** | **Clarify local-only notes/logs & fix seed Roast Log affordance** (render seed entries as compact read-only history cards instead of fake blank inputs; label browser-only storage honestly; add a `Copy entry` button; align `My notes` ruled lines). | S | **Medium** |
| **10** | **Upgrade search, sort, print & production runtime** (multi-word tokenized search + clear `×`, sort dropdown, precompile JSX + production React builds, ink-free print panel styles, clipboard fallback on Share, restore home scroll position on Back). | M | **Medium** |

---

## 5. What I Could Not Check

- **Actual print / PDF output:** Per brief rules I did not click Print or open the system print dialog; print findings are based on auditing the `@media print` CSS rules in [rustic.jsx](source/rustic.jsx#L276-L291).
- **Native mobile OS behaviors:** `navigator.share` native share sheet, actual `navigator.wakeLock` screen-sleep behavior across lock/app-switch, and real finger ergonomics on greasy screens (only emulated `pointer: coarse` touch viewports in desktop Chrome).
- **Real assistive technology output:** Live VoiceOver (iOS/macOS) or NVDA announcement order (semantics were audited via DOM attributes, ARIA roles, and computed accessibility properties).
- **Other Chase's House sections (`/games/`, `/files/`):** Only `/` and `/cookbook/*` were inspected, so shared header styling on sibling sections was inferred from `/` rather than verified on `/games/` or `/files/`.
- **Production GitHub Pages `404.html` deep-link redirect:** Localhost returned a console `404` before forwarding `/cookbook/<id>` to `/cookbook/?r=<id>`; live GitHub Pages caching/SEO/social-preview unfurling (`og:title` / `og:image` when sharing a recipe link in iMessage/WhatsApp) was not tested, though static `index.html` has no per-recipe Open Graph tags so shared recipe links will currently unfurl with a generic title and no photo.
