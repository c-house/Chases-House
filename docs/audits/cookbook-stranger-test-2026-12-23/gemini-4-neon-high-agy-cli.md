## 1. Verdict

All eight tasks can be completed, and none hit a hard blocker, but several data, layout, and touch-target defects get in the way during normal kitchen use. The worst issues are `Wanda's Lasagna` doubling an already huge recipe when scaled to 10 servings, the absence of any cook-time filter or sort, clipped sticky ingredients on a 1280×720 laptop screen, and undersized touch targets (16×19 px save hearts and 46×10 px cooking step bars) on phone and tablet.

## 2. Problems

1. **[major] `Wanda's Lasagna` base serving count (`serves 5`) causes 2× over-scaling for 10 people**
   - **What I did:** Opened `Wanda's Lasagna` and clicked `+` (`More servings`) from `5` to `10`.
   - **What happened:** The unscaled `serves 5` recipe already calls for 3 lb lean ground beef, 3 lb ricotta cheese, 2 lb scamorza (mozzarella), 4 eggs, 2 large cans tomato paste, 2 large cans tomato sauce, and 1 lb lasagna noodles. Scaling to `10` doubled those to 6 lb beef, 6 lb ricotta, 4 lb mozzarella, 8 eggs, 4 large cans paste, 4 large cans sauce, and 2 lb noodles.
   - **What I expected:** Base servings to reflect the actual pan yield (~10–12 servings) so scaling for 10 people produces realistic amounts.
   - **Screen size:** All sizes (1280×720, 768×1024, 390×844).
   - **Fix:** Update `Wanda's Lasagna` base `servings` in the recipe data from `5` to its real yield (10 or 12).

2. **[major] No filter or sort by cook time, and duration searches match step text instead of total time**
   - **What I did:** Tried to find a beef recipe under an hour using the `ingredients` filter (`beef`), category tabs, and the search box (`beef`, `30 min`).
   - **What happened:** There is no time filter or sort control. Filtering by `beef` returns 9 recipes (5 Mains from 2 hr to 8 hr 10 min, 2 Soups & Chilis from 1 hr 15 min to 4 hr 5 min, and only 2 Sauces under an hour: `Au Jus` 15 min and `Easy Au Jus Sauce` 5 min), requiring manual scanning of every card. Searching `"beef"` also pulls in `Grandma's Yorkshire Pudding` (40 min) and `Horseradish Sauce` (5 min) from description mentions. Searching `"30 min"` returned `Garlic Herb-Rubbed Rib Roast` (3 hr 15 min), `Three-Cheese Baked Mac` (45 min), and `Brown Butter Chocolate Chip Cookies` (32 min) from step text while omitting actual 30-minute recipes (`One-Skillet Inside-Out Chicken Cordon Bleu`, `Cauliflower Polonaise`).
   - **What I expected:** A time filter (e.g., under 30 min / under 1 hr) or sort-by-time control, and duration queries matching recipe total time.
   - **Screen size:** All sizes (1280×720, 390×844).
   - **Fix:** Add a total-time filter (e.g., `under 30 min`, `under 1 hr`) or a sort-by-time toggle alongside `ingredients` and `saved`.

3. **[major] Sticky Ingredients sidebar overflows and clips bottom ingredients on laptop**
   - **What I did:** Scrolled through Directions on `Wanda's Lasagna`, `Lemon Garlic Baked Tenderloin`, and `Mom's London Broil with Yorkshire Pudding`.
   - **What happened:** The sticky Ingredients container (`position: sticky; top: 20px; max-height: none; overflow-y: visible`) exceeds the 720 px viewport height (`1081 px` on `Wanda's Lasagna`, `727 px` on `Mom's London Broil`), cutting off the bottom ingredients (e.g., olive oil through lasagna noodles on `Wanda's Lasagna`, lemon/thyme/wine on `Tenderloin`, flour on `London Broil`) below the bottom edge until scrolling past the entire right column.
   - **What I expected:** To scroll and check off every ingredient while reading Directions.
   - **Screen size:** Laptop (1280×720).
   - **Fix:** Set `max-height: calc(100vh - 40px); overflow-y: auto;` on the sticky Ingredients container in the two-column layout.

4. **[major] Undersized touch targets on card Save buttons and Cooking Mode step bars**
   - **What I did:** Measured and tapped the Save heart (`♡`) buttons on recipe cards and the step-progress buttons (`step 1`–`step 7`) in Cooking Mode.
   - **What happened:** Every recipe card Save button is `16 × 19 px` on both phone and tablet, adjacent to the recipe link. In Cooking Mode, each step segment button is `46 × 10 px` on phone (and `10 px` tall on tablet), and tapping those 10 px bars is the only way to move forward without marking the current step done (`DONE · NEXT →` always marks the step done).
   - **What I expected:** At least 44×44 px hit areas on touch screens and a reliable way to step forward without marking done.
   - **Screen size:** Phone (390×844, touch) and Tablet (768×1024, touch).
   - **Fix:** Expand the card Save button hit box to `min-width: 44px; min-height: 44px;`, give each Cooking Mode step segment a 44 px tall clickable hit area (via vertical padding around the thin visual bar), and provide a separate non-marking Next action or skip button.

5. **[major] Expanded `ingredients` filter drawer pushes all recipe cards below the fold**
   - **What I did:** Opened `ingredients ▾` and tapped `beef 9`.
   - **What happened:** The ingredient drawer stayed open after selection (8 rows of chips before selecting, 5 rows after selecting `beef` on 390×844; 3 rows on 1280×720), pushing every recipe card out of the initial viewport until manually closing the drawer or scrolling past it.
   - **What I expected:** To see filtered recipe cards immediately after selecting an ingredient.
   - **Screen size:** Phone (390×844, touch) and Laptop (1280×720).
   - **Fix:** Cap the drawer height with internal scrolling (or add a compact "Done / Show N recipes" collapse button) so matching cards remain visible on screen.

6. **[major] Original handwritten/printed pages are hard to locate and missing on some card/printout recipes**
   - **What I did:** Looked from `/cookbook/` for recipes with original pages, then opened `Kroll's Chili`, `Cauliflower Polonaise`, `Mom's London Broil with Yorkshire Pudding`, and `Garlic Herb-Rubbed Rib Roast`.
   - **What happened:** The index gives no badge or filter showing which recipes include an original page scan (only `Mom's London Broil` happens to use its handwritten page as its card photo). `Kroll's Chili` ("Off a well-worn recipe card" / `— from Family recipe card`) and `Cauliflower Polonaise` (Chef's Note cites "The printout") have no `SEE THE ORIGINAL PAGE` section. On recipes that do (`Rib Roast`, `Mom's London Broil`), `SEE THE ORIGINAL PAGE` is collapsed at the very bottom, the `— from ...` attribution at the top does not link to it, and on 390×844 phone the inline printout image (358 px wide) shows small text with no hint that tapping it opens the full-resolution image in a new tab.
   - **What I expected:** A clear indicator of which recipes have original scans, a link near the recipe header, and a tap-to-enlarge cue on phone.
   - **Screen size:** All sizes (1280×720, 390×844).
   - **Fix:** Mark cards with original scans on the index, link `— from ...` (or place a jump link near the top) to `SEE THE ORIGINAL PAGE`, add a "Tap image to open full size" caption, and add scans (or remove card/printout expectations) for `Kroll's Chili` and `Cauliflower Polonaise`.

7. **[major] Cooking Mode resume state, post-finish state, and one-tap reset cause friction**
   - **What I did:** Completed Steps 1–3 of `Wanda's Lasagna`, left and returned, later finished Step 7 via `FINISH · YOU DID IT ✓`, re-entered `START COOKING →`, and clicked `start over — clear every check`.
   - **What happened:** While paused at Step 4 of 7, the recipe page CTA still read `START COOKING →` with no progress indicator. After clicking `FINISH · YOU DID IT ✓`, clicking `START COOKING →` again reopened Step 1 with all 7 steps still marked `DONE` and all checked ingredients still checked. Clicking `start over — clear every check` immediately wiped every step and ingredient check with no confirmation or undo.
   - **What I expected:** A `RESUME COOKING (STEP 4 OF 7)` label when mid-cook, a clean state (or reset prompt) after finishing, and confirmation or undo on `start over`.
   - **Screen size:** All sizes (1280×720, 768×1024, 390×844).
   - **Fix:** Update the recipe button label when saved progress exists, reset (or offer to reset) checks on `FINISH`, and require a two-step confirm or offer an undo toast for `start over — clear every check`.

8. **[minor] Direct recipe URL loads briefly flash a blank page while compiling JSX from `unpkg.com`**
   - **What I did:** Opened `http://localhost:3030/cookbook/cauliflower-polonaise/` directly in a fresh tab.
   - **What happened:** The tab initially rendered an empty `RootWebArea` with no visible content while downloading `react.development.js`, `react-dom.development.js`, and `@babel/standalone` from `unpkg.com` and transpiling `rustic.jsx` in the browser (logging a Babel in-browser warning in DevTools).
   - **What I expected:** Immediate content without runtime JSX compilation or external CDN dependency.
   - **Screen size:** All sizes (observed blank frame on 390×844; same runtime scripts loaded on 1280×720).
   - **Fix:** Precompile `rustic.jsx` into a production JS bundle served from `localhost:3030` (and render an initial loading placeholder).

9. **[minor] No theme toggle inside Cooking Mode**
   - **What I did:** Switched to the dark theme, entered Cooking Mode, and tried to switch back to the light theme.
   - **What happened:** Cooking Mode hides the site header containing the `dark`/`light` button, forcing an exit via `BACK TO RECIPE` to change themes.
   - **What I expected:** To switch themes directly inside Cooking Mode.
   - **Screen size:** All sizes (1280×720, 390×844).
   - **Fix:** Add the `dark`/`light` toggle button to Cooking Mode's top banner.

10. **[minor] Unnatural default measurements and pluralization errors when scaling**
    - **What I did:** Scaled `Wanda's Lasagna` to 10 servings and viewed `Lemon Garlic Baked Tenderloin` at its default 4 servings.
    - **What happened:** `Wanda's Lasagna` displayed `2 medium onion, finely chopped` (singular `onion`). `Lemon Garlic Baked Tenderloin` at default `serves 4` displayed `0.8 tsp salt`, `⅜ lb fresh mushrooms`, `⅛ cup butter`, and `½ sprigs fresh thyme` (plural `sprigs` for `½`).
    - **What I expected:** Standard kitchen fractions (`¾ tsp`) and singular/plural noun agreement.
    - **Screen size:** All sizes (1280×720, 390×844).
    - **Fix:** Fix base ingredient quantities in `Lemon Garlic Baked Tenderloin` and update pluralization rules for unit/name pairs (`onion`/`onions`, `sprig`/`sprigs`).

11. **[minor] Clipped category tab strip and awkward wrapping in the Menu disclosure on phone**
    - **What I did:** Loaded `/cookbook/` at phone size.
    - **What happened:** The horizontal category bar hard-clipped `SIDES` to `SID` at the right edge with no fade or indicator that more categories scroll horizontally. In `MENU Christmas Roast Dinner`, `7 recipes` broke across two lines (`7` alone at the end of line 1, `recipes` on line 2).
    - **What I expected:** A visual cue that the tab row scrolls horizontally, and `7 recipes` kept together.
    - **Screen size:** Phone (390×844, touch).
    - **Fix:** Add a right-edge fade mask on the scrollable category row and apply `white-space: nowrap` to the `7 recipes` label.

12. **[minor] `saved` filter pill hides the saved count**
    - **What I did:** Saved `Kroll's Chili` and returned to `/cookbook/`.
    - **What happened:** Unlike `ingredients · 1`, the `saved` button stayed labeled `saved` with no count badge.
    - **What I expected:** A count such as `saved · 1` so saved items are visible before toggling the filter.
    - **Screen size:** All sizes (1280×720, 768×1024, 390×844).
    - **Fix:** Append the saved count (`saved · N`) when at least one recipe is saved.

13. **[minor] Current step is hard to distinguish from prior completed steps in Cooking Mode's progress bar**
    - **What I did:** Pressed `← PREVIOUS` from Step 3 back to already-completed Step 2 in Cooking Mode.
    - **What happened:** Segment 2 (done and active) rendered with the same rust fill as Segment 1 (done and inactive), making it hard to tell which segment was active.
    - **What I expected:** A distinct visual indicator for the currently viewed step even when it is marked done.
    - **Screen size:** All sizes (observed at 390×844 and 768×1024).
    - **Fix:** Style the active segment with a distinct outline, marker, or increased height independent of its done fill.

14. **[minor] Filters reset after Back from `← Chase's House`, and focus stays at the bottom after related-recipe clicks**
    - **What I did:** Filtered `/cookbook/` by `"beef"` + `MAINS`, clicked `← Chase's House`, and pressed browser Back; separately, clicked `Grandma's Yorkshire Pudding` from the `Part of the Christmas Roast Dinner` box at the bottom of `Cauliflower Polonaise`.
    - **What happened:** Returning via Back from `http://localhost:3030/` cleared the search and category filters (only in-app Back from recipes preserved them). Clicking a related recipe scrolled to `scrollY: 0` but left keyboard focus on the menu link at the bottom of the new page.
    - **What I expected:** Filters to persist across Back navigation and focus to move to the top heading of the newly opened recipe.
    - **Screen size:** All sizes (observed at 390×844).
    - **Fix:** Store filter state in URL query parameters (or `history.state`) and move focus to the recipe `<h1>` on SPA route changes.

## 3. Task results

1. **Find a beef recipe that takes under an hour:** **done with trouble** — No time filter or sort exists, `"30 min"` search matches step text instead of total time, and after filtering by `beef` only two sauces (`Au Jus` 15 min, `Easy Au Jus Sauce` 5 min) are under an hour (no beef mains or chilis).
2. **Find what goes with the rib roast for a holiday dinner, and open one of those dishes:** **done** — Located the 7-recipe `Christmas Roast Dinner` list from both `/cookbook/` and the rib roast page and opened `Grandma's Yorkshire Pudding` and `Cauliflower Polonaise` at laptop and phone sizes.
3. **Make Wanda's Lasagna for 10 people: check the amounts make sense, then cook it step by step, leave halfway, come back, and carry on:** **done with trouble** — Progress, done marks, and servings persisted across leaving, reloading, and fresh tabs, but `serves 5` doubled to unrealistic amounts for 10, sticky Ingredients clipped on 1280×720, step-bar targets were 10 px tall on touch, and `START COOKING →` neither showed resume state nor cleared checks after finishing.
4. **Look at the original handwritten or printed page behind a recipe:** **done with trouble** — Opened original scans on `Garlic Herb-Rubbed Rib Roast` and `Mom's London Broil`, but the index does not indicate which recipes have scans, `Kroll's Chili` and `Cauliflower Polonaise` reference a card/printout with no scan, and `SEE THE ORIGINAL PAGE` sits collapsed at the bottom with no tap-to-enlarge cue on phone.
5. **Share a recipe with someone, and save one to come back to later:** **done with trouble** — `SHARE` showed `link copied` and `SAVE` persisted and filtered via `saved`, but card Save hearts on phone and tablet are 16×19 px and the `saved` pill displays no count.
6. **Switch to the dark theme and back:** **done with trouble** — Switching via the header toggle persisted across pages and reloads at laptop and phone sizes, but the toggle is unavailable inside Cooking Mode.
7. **Use the back button at every point and see where you land:** **done with trouble** — Back returned to the expected prior view across book, recipes, related dishes, and Cooking Mode without loops, except filters reset after Back from `← Chase's House` and focus stayed at the bottom after related-dish navigation.
8. **Open a recipe address directly in a fresh tab:** **done with trouble** — Direct URLs (with and without trailing slash) loaded the recipe and `BACK TO BOOK` navigated to `/cookbook/`, but fresh loads briefly rendered blank while fetching React and `@babel/standalone` from `unpkg.com`.

## 4. What you could not check

- Printing (`PRINT` button was not clicked per instructions).
- Native mobile OS share sheets (`navigator.share` on a physical phone) and pasting the copied share link into another app (desktop Chrome emulation ran the `link copied` path without opening a native share sheet, and clipboard readback was not independently verified).
- Mobile screen wake-lock / auto-sleep behavior during extended hands-free cooking.
- Actual offline or slow kitchen Wi-Fi loading beyond observing external requests to `unpkg.com` and Google Fonts.
- Submitting the `Roast log` (`+ ADD A COOK`) or typing/persisting `My notes` across every recipe, and signing in anywhere.
