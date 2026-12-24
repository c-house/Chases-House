# The Family Cookbook — UI/UX and design critique

**Review basis:** Supplied screenshots at 390, 768 and 1280 px, with an additional 360 px cook-mode check, and all four supplied source files. Chrome DevTools was unavailable because its tool approval could not be completed. I have distinguished screenshot observations from behavior established through source review. No files were changed.

## 1. Verdict

The cookbook has a recognizable identity, and the combination of family handwriting, original recipe scans and personal cooking records gives it a reason to exist beyond a conventional recipe website. Its biggest weakness is that the visual hierarchy serves the experience of *browsing a beautiful cookbook* better than it serves someone actively preparing dinner. On phones, the book spends an entire screen on controls before showing a recipe, while the recipe page buries its most useful cooking tools beneath introductory material. Cook mode is the right idea, but several interaction and information-design problems currently undermine its reliability.

---

## 2. Findings, most important first

### 1. Cook mode has a genuine progress-tracking bug

**Priority: Critical · All viewports · Confirmed in source**

`RusticCookMode` provides both **Mark done** and **Next step**. Both call `toggleStep(current)`.

That produces this sequence:

| Action | Step 1 state |
|---|---|
| Enter cook mode | Incomplete |
| Press Mark done | Complete |
| Press Next step | Incomplete again |
| Return to step 1 | Appears unfinished |

Going backward and forward can repeatedly reverse completed steps. Meanwhile, the final **Finish** button exits without automatically completing the last step.

The app also persists checked steps in local storage but initializes the current step to zero every time cook mode opens. A returning cook can arrive at step one with yesterday's recipe progress still marked.

**Fix**

Give each action one unambiguous job.

- **Done & next →** explicitly sets the current step to complete and advances.
- **Previous** changes position without changing completion.
- **Finish cooking** completes the last step and ends the session.
- Offer a secondary **Skip step** if advancing without completion is useful.
- When reopening an unfinished recipe, offer **Resume at step 3 of 6** or **Start over**.
- Starting over clears ingredient and step checks while preserving notes, saved status and historical cook logs.

Use explicit completion assignments instead of toggles for forward navigation.

This is the first change I would make.

### 2. Cook mode removes information the cook actually needs

**Priority: Critical · Rib roast · All viewports**

The roast's second direction tells readers to consult the thermometer guide and notes below. Cook mode renders only the individual step. Neither reference is available within that screen.

The reader must exit cook mode, locate the right section on a very long page, read it, and reopen cook mode, which starts at step one.

The normal recipe page compounds the problem by placing the thermometer guide after:

1. All directions.
2. A lengthy chef's note containing several different cooking approaches.
3. A full-width photograph of the original printout.

On the phone, the guide is several screens away from the direction that references it.

**Fix**

Make supporting information available where it is needed.

- Put **Thermometer guide** immediately beside or below the relevant direction.
- Make it expandable within cook mode without losing the current step.
- Provide persistent **Ingredients** and **Reference** controls in cook mode.
- Display the selected serving count in the cook-mode header.
- Separate the current cooking method, historical family observations and alternative preparation methods into clearly titled sections.
- Move the original scan into an expandable **See the original recipe** section lower down.

The family history is worth keeping. The reader should be able to consult it without interrupting the cooking workflow.

I am assessing the presentation and internal consistency of the temperature information here, not validating the underlying food-safety guidance.

### 3. The home screen hides the recipes behind the controls

**Priority: High · Home · Especially 390 × 844**

In the phone screenshot, the first recipe photograph begins at approximately **964 px**. Its title appears around **1,275 px**.

Someone opening the cookbook on a 390 × 844 phone sees:

- A two-line masthead.
- The establishment date and greeting.
- A handwritten tagline.
- Search.
- A full-width favorites button.
- Two rows of categories.
- Seven rows of ingredient chips.

They see zero recipes.

At 768 px wide, the first photographs begin around 697 px, with their titles near the bottom of the first tablet viewport. The laptop also devotes most of its initial vertical space to introductory content and filters.

There are currently 25 ingredient chips for 26 recipes. This balance will deteriorate as the collection grows.

**Fix**

Collapse ingredient selection behind a **Filters** button. Show active filters only after selection. Bring the collection itself into the first viewport.

A proposed phone layout:

```text
← Site home                         ♡ Saved

The Family Cookbook
recipes worth keeping

┌─────────────────────────────────────┐
│  Search recipes and ingredients     │
└─────────────────────────────────────┘

[ All categories ▾ ] [ Filters ] [ ⇅ ]

Continue cooking
┌─────────────────────────────────────┐
│ Rib Roast              Step 2 of 3  │
│                         Resume →    │
└─────────────────────────────────────┘

Recently viewed                 See all
┌──────────┐
│  Photo   │ Wanda's Lasagna
│          │ 2 hr · Serves 5
└──────────┘
```

When there is nothing to resume, replace that section with family favorites or recently added recipes.

**Target:** The first recipe title and useful metadata should be visible within the first 500–600 px on a phone.

### 4. Cook-mode navigation is unreliable at kitchen distances

**Priority: High · Cook mode · 360 px and 1280 × 720**

The 390 px screenshot fits the first roast step and bottom navigation reasonably well. The tablet has ample room.

The laptop screenshot tells a different story. The page shows a scrollbar, the **Mark done** button is near the bottom, and **Previous** and **Next step** are entirely below the fold. The 360 px capture also ends before the navigation appears.

The source explains why:

- The screen has a minimum height of `100dvh`, with unrestricted content growth.
- The main area has 60 px of vertical padding on larger screens.
- The decorative step numeral is 120 px.
- The title is 56 px.
- The footer is in normal document flow.

A long instruction will push navigation farther away. That is particularly frustrating with wet or flour-covered hands.

**Fix**

Use a three-part cook screen with a persistent header and footer, and an independently scrollable instruction area.

| Element | Recommended treatment |
|---|---|
| Header | 56–64 px, with Exit, recipe name and progress |
| Step indicator | “Step 2 of 6” alongside the heading |
| Instruction text | 22–24 px phone, 26–30 px tablet/laptop |
| Bottom controls | Minimum 56 px high, preferably 60–64 px |
| Primary action | Approximately 60–70% of available footer width |
| Footer | Sticky, with safe-area padding on phones |

Reduce the oversized numeral to 44–56 px or remove it where the header already communicates step position.

The existing screen wake-lock request is a useful feature. Add visible confirmation when it succeeds, a quiet fallback when unavailable, and reacquisition when the page becomes visible again.

### 5. The recipe page gives secondary actions more prominence than cooking

**Priority: High · Recipe · Phone and tablet**

On the 390 px roast page, **Back to book**, **Share**, **Print** and **Save** are all immediately visible. The dominant **Start cook mode** button appears approximately 1,240 px down the page, after the photograph and entire ingredient list.

Even the ingredients heading is just beyond the first 844 px screen.

The header gives considerable room to the category, cuisine, italic description, handwritten attribution, difficulty, rating and photograph. Yet the reader cannot immediately see how many people the recipe serves.

A five-minute sauce and a three-hour roast also share the same largely fixed presentation structure.

**Fix**

Reorder the introductory area around the questions people ask in a kitchen.

```text
← Cookbook                    ♡ Save    ⋯

Garlic Herb-Rubbed Rib Roast
From our family Christmas printout

15 min prep · 3 hr cook · Serves 10

[          Start cooking          ]

Ingredients   Directions   Temperature

[              Photo              ]
```

- Move Share and Print into a clearly labeled **More** menu on narrow screens.
- Keep Save visible.
- Show the serving count before the photograph.
- Add in-page links to ingredients, directions and relevant guides.
- Reduce phone hero photographs to approximately 200–230 px high.
- Use a compact layout for short recipes.
- Preserve a larger photographic treatment for editorial or menu pages.

On wide screens, place the title, summary and primary action alongside the hero photograph. The current full-width desktop hero consumes valuable vertical space before the two-column recipe layout begins.

### 6. Important text falls below accessible contrast levels

**Priority: High · All screens · Confirmed from CSS values**

The core brown-on-cream combination is excellent. Several supporting colors are substantially weaker.

These are calculated WCAG contrast ratios using the declared solid colors, before the paper texture and gradients.

| Foreground | Background | Ratio | Assessment |
|---|---|---:|---|
| Ink `#2b1e14` | Paper `#f3ead8` | **13.53:1** | Excellent |
| Soft ink `#5a4630` | Paper | **7.47:1** | Excellent |
| Muted ink `#8a7354` | Paper | **3.77:1** | Fails normal text |
| Terracotta `#b8502a` | Paper | **4.16:1** | Fails normal text |
| Paper | Terracotta button | **4.16:1** | Fails normal text |
| Gold `#c08a2e` | Paper | **2.54:1** | Fails |
| Deep terracotta `#8c3a1e` | Paper | **6.42:1** | Passes |
| Muted ink | Deep paper `#e2cfae` | **2.95:1** | Fails |
| Deep terracotta | Deep paper | **5.03:1** | Passes |

Normal-sized text should reach at least 4.5:1. Large text has a lower threshold of 3:1.

Particularly problematic uses include:

- Card preparation times and serving counts at 11 px.
- Gold numerical ratings at 11 px.
- Ingredient quantities at 13 px.
- Small step headings.
- The thermometer footnote at 13 px on deep paper.
- Ingredient chip counts at 10 px with an additional 55% opacity.
- Cook-log placeholders at 45% opacity.

Some of the faintest information is also the information a cook needs to read most accurately.

**Fix**

Use the existing palette more selectively.

- Adopt `#5a4630` for ordinary secondary information.
- Use `#8c3a1e` for small accent text, ingredient amounts and primary button backgrounds.
- Reserve the lighter gold for decoration. Set numerical ratings in dark ink.
- Remove reduced opacity from useful counts and form hints.
- Use muted brown for ornamental rules and genuinely secondary decoration.
- Test the finished colors against the actual textured background.

The visual identity survives these changes almost entirely intact.

### 7. Serving adjustments imply more precision than the recipe supports

**Priority: High · Recipe and cook mode · Confirmed in source**

The stepper scales ingredient quantities, including ingredient references within directions. That is a valuable design decision.

The problem is that the surrounding prose, cooking times and embedded quantities remain unchanged.

For example:

- Reducing the roast from 10 servings to five changes the displayed roast weight from 5 lb to 2½ lb, while the original timing instructions remain.
- The chef's note explains the timing limitation far below the stepper.
- The horseradish sauce contains an ingredient named “lemon juice (about half a lemon)”. Scaling the measured amount leaves “about half a lemon” unchanged.
- The saved serving count persists across visits without an obvious indication that the reader is viewing a modified recipe.
- The fraction formatter can turn small decimal quantities into approximate fractions without explaining the rounding.

**Fix**

Show a clear scaling state directly beside the control.

> **Serves 5** · Original recipe serves 10  
> Ingredients adjusted to ½ batch. Cooking times are unchanged.  
> **Restore original**

For applicable recipes, distinguish adjustable amounts from fixed instructions, approximate measures and ingredients that require judgment.

Offer quick presets such as **½×**, **1×** and **2×** alongside the stepper. For roasts, consider allowing the cook to scale by weight.

Print the selected yield and scaling warning. Show the selected yield in cook mode as well.

### 8. Keyboard and screen-reader support is incomplete

**Priority: High · All screens · Confirmed in markup**

There is useful groundwork: recipe titles are real links, card favorites have accessible pressed states, and the cook progress controls expose `aria-current`.

Several core workflows still lack enough semantic information.

| Current implementation | Consequence | Recommended change |
|---|---|---|
| Every ingredient button is labeled “check off” | Identical controls with no ingredient name or checked state | Native checkbox with a label containing the full ingredient |
| Plus and minus buttons contain symbols alone | Purpose depends on surrounding visual context | “Increase servings” and “Decrease servings” |
| Search relies on its placeholder | No persistent label | Associated label and `type="search"` |
| Category and ingredient buttons use visual active classes | Selection may be unclear to assistive technology | `aria-pressed`, or a radio group for single-choice categories |
| Favorites-only and detail Save lack pressed state | Toggle state is inconsistently exposed | `aria-pressed` with consistent names |
| Cook-log labels are separate from inputs without associations | Field names may be lost | Matching `htmlFor` and `id`, or wrapped inputs |
| Notes field relies on surrounding heading and placeholder | Weak programmatic association | Explicit label or `aria-labelledby` |
| Cook steps change in place | New instructions may go unannounced | Focus the new heading or announce a concise step update |
| Home and recipe lack a main landmark | Harder landmark navigation | One `<main>` per screen |

The search and notes inputs explicitly remove outlines. There is a focus-visible rule for buttons and recipe links, but the same treatment needs to cover text fields.

Use a consistent 2–3 px high-contrast focus ring with an offset, and restore focus meaningfully after screen transitions.

#### Touch targets

The coarse-pointer CSS already enlarges several hit areas, including checkboxes and progress bars. However, it relies partly on invisible pseudo-elements, and several controls remain small or difficult to identify.

- Ingredient chips have a 40 px minimum height.
- The stepper's mobile targets are 44 px.
- The visible progress bars are only 10 px tall.
- Card hearts are visually tiny.
- Reset and clear actions are small, unboxed text.

For this particular application, aim for **44–48 px minimum everyday touch targets**, with **56–64 px primary cooking controls**. Make the entire ingredient row tappable.

#### Motion

The screen entrance animation lasts 350 ms and moves content vertically by 8 px. Cards and buttons also animate.

Add `prefers-reduced-motion: reduce` handling that removes entrance movement, hover transforms and nonessential transitions. Cook-mode step changes should be immediate.

### 9. Search and filtering are less capable than the interface suggests

**Priority: High · Home · Confirmed in source**

The search placeholder promises recipes, ingredients and stories. The implementation searches titles, descriptions, authors, categories, cuisines, tags, ingredients and step text. It excludes the chef's notes, which contain some of the richest family stories.

It also uses a contiguous substring match. Someone searching for **chicken garlic** may miss a recipe containing both words in different places.

The ingredient filters are editorial tags rather than a complete ingredient index. For example, Horseradish Sauce is tagged only with lemon and herbs. It contains black pepper, yet the pepper filter will not find it.

Additional problems:

- Multiple ingredient filters use AND logic without explaining it.
- Chip counts are calculated across all recipes and do not respond to other filters.
- “Clear all” clears ingredient tags only.
- The empty state suggests removing filters but provides no direct reset.
- The collection count in the masthead remains the total number of recipes.

**Fix**

- Match individual search terms across fields, allowing them to occur in different places.
- Rank title matches above ingredient matches and story matches.
- Include family notes and source descriptions where appropriate.
- Display **6 of 26 recipes** near the results.
- Explain multi-ingredient behavior with **Contains all selected ingredients**.
- Calculate counts against the current result context.
- Provide **Clear all filters** that actually clears query, category, ingredients and saved-only state.
- Show a one-click reset in the empty state.

At 100 recipes, a small in-memory search index is sufficient. This does not require a search server.

### 10. Save, share, print and browser history have inconsistent expectations

**Priority: High · Recipe and navigation · Confirmed in source**

#### Save

The heart represents a favorite on the home screen, while the recipe page calls the same action **Save**. Notes, ingredient checks, servings, favorites and cooking records live in browser-local storage.

A family member may reasonably assume that saving a recipe on their phone makes it available as a saved recipe on their tablet. Personal notes can also disappear if browser data is cleared. Storage failures are silently ignored.

**Fix:** Use **Save recipe** and **Saved recipes** consistently. Show a quiet explanation such as “Saved in this browser” and “Your notes stay on this device.” Provide a simple export/import mechanism for notes and cooking records before introducing accounts or synchronization.

#### Share

Touch devices attempt native sharing. Other devices copy a canonical recipe URL and briefly show confirmation.

That is a sensible baseline, but failures are swallowed, and the shared URL does not include adjusted servings or personal notes.

**Fix:** Offer **Share recipe** and **Copy link** explicitly. Provide a selectable URL fallback when clipboard access fails. Preserve the privacy of personal notes. Consider an optional **Include serving count** setting.

#### Print

The print stylesheet hides the hero, controls and original scan, and prints the selected serving count. Those are sensible decisions.

However, the implementation also:

- Prints nonempty personal notes automatically.
- Prints personal cook-log entries and an additional blank entry.
- Retains checked ingredient styling, including strikethrough.
- Uses `zoom: 0.8`, potentially reducing already-small ingredient quantities to uncomfortable print sizes.
- Uses a two-column grid that could fragment awkwardly across pages.

**Fix:** Default to a clean cooking copy with all ingredient lines readable and unchecked. Offer optional checkboxes for **Family notes**, **My notes**, **Cooking log** and **Original scan**. Use explicit print typography, approximately 11–12 pt body text, without globally shrinking the layout.

#### Back and forward

The recipe URL structure is good. The route handling needs refinement.

- Opening a recipe pushes a history entry.
- **Back to book** pushes another entry instead of returning to the previous book entry.
- The app explicitly scrolls to the top on that action.
- Cook mode changes React state without creating a history entry.
- Browser Back from cook mode can therefore leave the recipe altogether.
- Search and filter state survives in memory during ordinary in-app navigation but is absent from the URL.

A user can get caught in a book → recipe → book → browser Back → recipe sequence.

**Fix:** Preserve book position, filters and focus when returning. Give cook mode a distinct history state, while keeping the canonical recipe URL available for sharing. Use a direct book fallback for someone who arrived through a shared recipe link.

### 11. The typography is expressive, but the hierarchy is too delicate

**Priority: Medium-high · All screens**

The typefaces themselves suit the concept. The issue is how frequently editorial typography is applied to practical controls and data.

Examples from the source:

| Element | Current | Recommended |
|---|---:|---:|
| Card titles | 24 px | 23–26 px |
| Card descriptions | 13 px italic | 15–16 px regular |
| Card metadata | 11 px | 14 px |
| Ingredient quantities | 13 px mono | 16–17 px mono |
| Ingredient names | 15 px | 17–18 px |
| Direction text | 17 px | 18–20 px |
| Step headings | 10–12 px tracked capitals | 16–18 px semibold |
| Cook-mode instruction | 21 px phone / 28 px desktop | 22–24 px / 26–30 px |
| Button labels | 13 px tracked capitals | 15–16 px semibold |

Cormorant Garamond's fine strokes look particularly fragile at 10–12 px with `0.24em` tracking. The mobile adjustment to `0.16em` helps, but considerable small decorative text remains.

The cards also combine an italic description, a delicate title, tiny metadata, uppercase category text and a heart. Repeating this 26 times creates visual fatigue.

**Recommended type roles**

- **Cormorant Garamond:** masthead, recipe titles and section headings.
- **Lora:** instructions, ingredient names, descriptions and ordinary reading.
- **IBM Plex Mono:** measured quantities, temperatures and timers.
- **Caveat:** genuine personal annotations, attribution and occasional decorative captions.

Consider borrowing Bricolage Grotesque from the parent site for controls and compact metadata if you want a stronger connection between the two experiences. I would first test the simpler four-font system with improved sizing before adding another family.

### 12. The cards are too expensive to scan, and some imagery is misleading

**Priority: Medium-high · Home · All viewports**

The three-column laptop and two-column tablet grids work structurally. The one-column phone layout makes every recipe a substantial editorial feature.

At 390 px, a single card occupies roughly 400–450 px including spacing. Browsing the complete book becomes a very long exercise, especially when the reader is looking for a sauce or dessert after thirteen mains.

There are also visible image-to-recipe mismatches:

- **Weeknight Family Chili** shows what appears to be a vegetable and grain bowl.
- **Three-Cheese Baked Mac** shows a plated salad.
- **Mom's London Broil with Yorkshire Pudding** uses a cropped handwritten page as the main card visual.

The handwritten page has historical value. Cropping it into a landscape tile removes much of its legibility and makes the card harder to recognize.

**Fix**

Provide two browsing densities:

- **Gallery** for discovery, with photography, a short description and attribution.
- **List** for finding something quickly, using 80–96 px thumbnails, title, time, servings and Save.

Default filtered search results to the compact list on phones.

Replace mismatched photography with accurate dish photography or a deliberate paper placeholder. Give recipes with surviving originals a small **Original card** indicator, and show the full scan in an uncropped viewer.

#### Reconsider the ratings

The supplied recipes range from 4.5 to 5.0. The detail page rounds the rating to determine filled stars, so every current recipe displays five filled stars.

That makes the rating visually repetitive and almost useless as a decision aid. There is also no visible explanation of who rated the recipes.

I would remove stars unless the family actually uses a rating system. Replace them with meaningful, verifiable distinctions such as **Christmas tradition**, **Grandma's recipe**, **Made recently** or **Family favorite**.

### 13. Rustic Paper should remain its own theme, with clearer links to the parent site

**Priority: Medium · Entire experience**

Rustic Paper holds together. Cream, brown ink, terracotta, fine rules and occasional handwritten elements support the family archive concept. The distinction from the dark cabin website is appropriate.

The weakest decorative elements are the ones that simulate age or craftsmanship without adding information:

- Repeated tape on the first card in each category.
- Slightly rotated cards.
- The establishment date and volume label.
- Very small ornamental greetings.
- Excessive italic treatment.
- A redundant category label on every card already grouped under a category heading.

The actual handwritten recipe scans and notes are much more distinctive than simulated scrapbook effects.

**Keep:** paper texture, warm ink, restrained terracotta, editorial display headings, the handwritten family attribution and original artifacts.

**Reduce:** generic tape, rotation, redundant labels and decorative text competing with functional information.

#### Relationship to the cabin site

I would treat the cookbook as a room within the larger personal website.

Introduce a slim shared navigation treatment:

```text
← [Site name]                        Cookbook
```

Use the parent site's recognizable mark, a small dark-wood or near-black accent and its existing navigation type. Keep that strip around 40–48 px high.

On recipes, use a breadcrumb:

```text
Site home  /  Cookbook  /  Mains
```

On small screens, prioritize **← Cookbook**, with the site home link available through the cookbook header or menu. Remove general site navigation during cook mode.

#### Should it have a dark variant?

**Yes, as an optional reading preference.** I would keep paper as the default and prioritize the cooking and accessibility fixes first.

A suitable dark variant would use warm charcoal and cream with terracotta highlights.

| Role | Suggested dark value |
|---|---|
| Background | `#211C18` |
| Raised panel | `#302821` |
| Primary text | `#F3EAD8` |
| Secondary text | `#D1BFA8` |
| Accent | `#E9916D` |
| Rules | `#75604C` |

Offer **Paper · Dark · System**, remember the selection, preserve photographs and scans in their original colors, and always print with a light background.

Avoid automatically changing appearance just because someone came from the dark homepage. An unexpected theme change during cooking is particularly undesirable.

---

## 3. Organization proposal — growing to 100+ recipes

The current home is effectively a single document containing the entire library. It should evolve into an index with multiple ways into the collection.

### A. Primary structure

```text
The Family Cookbook
│
├── Home
├── All recipes
├── Saved
├── Menus
└── Family collection
    ├── Original handwritten recipes
    ├── Family traditions
    ├── By contributor
    └── Recently added
```

These can remain static, client-rendered views. The collection does not need a backend or complex navigation framework to support this structure.

On mobile, expose the most frequently used destinations directly and put less common browsing options in a menu.

### B. Categories and order

I would introduce nine primary categories, showing only populated categories.

| Order | Category | Content |
|---:|---|---|
| 1 | Mains | Roasts, poultry, fish, pasta, casseroles |
| 2 | Sides | Vegetables, potatoes, grains, Yorkshire pudding |
| 3 | Soups & stews | Soup, chili, stew |
| 4 | Breakfast & brunch | Eggs, pancakes, breakfast bakes |
| 5 | Appetizers & snacks | Finger foods, starters, party dishes |
| 6 | Salads | Green salads, pasta salads, composed salads |
| 7 | Breads & baking | Bread, rolls, biscuits, savory baking |
| 8 | Sauces & basics | Sauces, gravies, dressings, stocks, condiments |
| 9 | Desserts | Cakes, cookies, pies, puddings |

Give each recipe one primary category. Allow multiple secondary tags so a dish can appear in several relevant searches without duplicating the recipe.

For instance:

- Move Broccoli Cheddar Soup into Soups & stews.
- Give chili a Soups & stews category and a Main dish tag.
- Keep Grandma's Yorkshire Pudding under Sides, with Baking and Roast dinner tags.
- Keep Horseradish Sauce under Sauces & basics, with a Roast dinner relationship.

Store the category definitions in one shared configuration. Currently, the category order is separately declared in the home component and grouping helper, which creates unnecessary opportunities for drift.

### C. Menus should be a first-class feature

Menus would provide something more valuable to this family than another layer of individual recipe categories.

#### Example — Christmas Roast Dinner

| Role | Recipe |
|---|---|
| Main | Garlic Herb-Rubbed Rib Roast |
| Side | Grandma's Yorkshire Pudding |
| Side | Candied Carrots with Brown Sugar and Honey Glaze |
| Side | Cauliflower Polonaise |
| Sauce | Horseradish Sauce |
| Sauce | Au Jus or Easy Au Jus Sauce |

The menu page should contain:

- A short family introduction.
- Guest count and individual recipe yields.
- A preparation checklist grouped by when tasks can be done.
- A combined shopping list with original recipe attribution.
- Oven and equipment dependencies.
- Individual links into each recipe.
- A way to switch between active recipes without losing progress.

Start with manually curated menus. The author should be able to add a menu by listing existing recipe IDs and their roles.

Other worthwhile collections could include:

- Sunday dinner.
- Thanksgiving.
- Weeknight meals under 30 minutes.
- Recipes from Mom.
- Grandma's handwritten recipes.
- Make-ahead favorites.
- Cooking for two.

Keep **menus** and **collections** distinct. A menu is a group of dishes intended to be served together. A collection is a group of recipes connected by a common theme.

### D. Tags and filters

Group filters by questions the reader actually asks.

| Filter | Examples |
|---|---|
| Main ingredient | Beef, chicken, pork, fish, eggs, vegetables |
| Ingredients on hand | Garlic, lemon, mushrooms, cheese |
| Total time | Under 30 min, under 1 hour, over 2 hours |
| Method | Oven, stovetop, slow cooker, grill, no-cook |
| Occasion | Christmas, Thanksgiving, weeknight, Sunday dinner |
| Contributor | Mom, Grandma, other family members |
| Yield | 1–2, 3–4, 5–8, 9+ |
| Preparation | Make ahead, freezer-friendly, one-pot |
| Family archive | Original scan available, handwritten notes, family tradition |

Use a bottom sheet on phones and a popover or sidebar on larger screens.

Show the number of matching recipes on the Apply button. Disable or de-emphasize choices that cannot produce results. Keep selected filters visible after the panel closes.

Dietary and allergen filters should only be introduced when the recipe data has been reviewed consistently enough to support them.

### E. Search and sorting

Suggested search ranking:

1. Exact recipe title.
2. Title beginning with the search phrase.
3. Individual title words.
4. Ingredient names.
5. Contributor, category and tags.
6. Descriptions, family notes and directions.

Support aliases such as **prime rib** and **rib roast**, or **mac and cheese** and **macaroni and cheese**.

When a result matches a story or old family note, explain the match with a short excerpt.

Recommended sorting options:

- Relevance, when searching.
- A–Z, for the complete index.
- Recently added.
- Shortest total time.
- Recently cooked.
- Most cooked, if the application has reliable cooking records.

Avoid sorting by the existing editorial star ratings.

### F. What home should show first

In priority order:

1. **Compact masthead and search.**
2. **Continue cooking**, if an active session exists.
3. **Saved and recently viewed recipes**, limited to a few entries.
4. **A featured family menu**, when relevant.
5. **Browse by category**, with counts.
6. **Recently added**, with four to six cards.
7. **From the family archive**, featuring a handwritten recipe and its story.
8. **View all 100 recipes**, leading to the full index.

Searching or applying a filter should immediately replace these editorial sections with matching results.

### G. Related recipes

Each recipe should support manually curated relationships stored using existing recipe IDs.

For the rib roast:

```text
Serve with
    Grandma's Yorkshire Pudding
    Candied Carrots
    Cauliflower Polonaise

Sauces
    Horseradish Sauce
    Au Jus
    Easy Au Jus Sauce

Part of
    Christmas Roast Dinner

You might also like
    Mom's London Broil with Yorkshire Pudding
```

On a sauce page, reciprocate with **Serve with this sauce** and links back to suitable mains.

Use small, compact cards. Place the most useful pairings near the end of the directions, before lengthy archival material. This gives the reader a natural route through a meal without repeatedly returning to search.

---

## 4. Top ten changes

Effort estimates are relative to the existing static React implementation.

**S** = localized CSS, markup or logic change.  
**M** = coordinated component and state changes.  
**L** = new data structures or substantial multi-screen workflow.

| Rank | Change | Effort | Impact |
|---:|---|:---:|:---:|
| 1 | Fix double-toggling, final-step completion, resume and restart behavior | M | High |
| 2 | Make thermometer guidance, ingredients and relevant notes accessible inside cook mode | M | High |
| 3 | Keep cook-mode navigation visible and enlarge primary cooking targets | M | High |
| 4 | Collapse ingredient chips and bring recipes into the first phone viewport | M | High |
| 5 | Improve text contrast, ingredient sizes, metadata and button readability | S | High |
| 6 | Move Start cooking, yield and recipe jump links above the photograph | M | High |
| 7 | Fix checkbox semantics, input labels, focus handling and reduced motion | M | High |
| 8 | Improve scaling transparency, search accuracy, contextual counts and filter reset | M | High |
| 9 | Correct history behavior and clarify local saving, sharing and printing | M | High |
| 10 | Introduce compact list browsing, curated menus, related recipes and a scalable index | L | High |

I would also replace the mismatched recipe photographs and add a site-home link in the first small cleanup pass. Both are inexpensive improvements.

Dark mode, further decorative refinements and advanced menu planning can follow the core usability work.

---

## 5. What I could not check

Chrome DevTools returned `MCP tool call cancelled: interactive approval is unavailable in exec mode` when I attempted to create my own tab. I used the supplied screenshot fallback and source review as instructed.

Consequently, I could not verify:

- Live tapping, scrolling, browser history restoration or focus movement.
- Actual behavior on physical phones and tablets, including screen wake lock, orientation changes, glare and browser chrome.
- Native sharing, clipboard permissions or storage failures.
- Print preview, pagination or physical print readability. Print was never clicked.
- Screen-reader announcements, keyboard traversal, browser zoom or forced-colors behavior.
- The live Horseradish Sauce layout. Its data and shared rendering implementation were reviewed.
- The live dark parent homepage. The theme comparison uses the supplied description.
- Performance under a slow connection, including external font loading and runtime React/Babel dependencies.
- The factual accuracy of recipe instructions, source attribution, nutritional information or temperature guidance.

The contrast calculations use the declared CSS colors. They are reproducible nominal ratios, rather than sampled measurements of every rendered pixel.

---

**Bottom line:** Keep Rustic Paper. The strongest opportunity is to turn the family cookbook into an equally good family cooking tool. Preserve the photographs, handwriting, stories and original documents, while giving the practical tasks of finding a recipe, preparing ingredients, following directions and returning to an unfinished meal unmistakable priority.