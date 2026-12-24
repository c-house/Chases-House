# The Family Cookbook — design critique

**Review method:** Live Chrome DevTools inspection at 390 × 844 touch, 768 × 1024 touch and 1280 × 720, supplemented by the supplied source files. I reviewed the book, rib roast, horseradish sauce, cook mode and Chase’s House homepage. I used an isolated browser tab, closed it afterward and made no changes to the files.

## 1. Verdict

Rustic Paper is a convincing visual direction with a genuine reason to exist. The photography, handwritten provenance, original recipe scans and family cooking records make this feel like a cookbook that could be passed down. Its biggest weakness is that the presentation repeatedly gets between the reader and the food, particularly on a phone. The next iteration should concentrate on retrieval, readability and reliable cooking interactions while preserving the character of the book.

## 2. Findings, most important first

### P0 — Fix before relying on it in the kitchen

#### 1. Cook mode can undo a completed step

**Observed:** Rib roast, phone, cook mode.

I reproduced the following sequence:

1. Tap **Mark done** on step 1.
2. Tap **Next step**.
3. Step 1 becomes incomplete again.

Both buttons toggle the same completion state. The final **Finish** button, meanwhile, exits without necessarily completing the final step.

This undermines the entire progress indicator. A cook returning after an interruption cannot trust it.

**Fix**

- Make **Next step** explicitly mark the current step complete and advance.
- Make **Previous** navigate without changing completion.
- Make **Finish** complete the final step.
- Remove the separate Mark done button unless independent completion is genuinely useful.
- Distinguish completed, current and upcoming steps with a checkmark, outline and empty state respectively. Currently a completed current step loses its distinct current appearance.

#### 2. Cook mode omits information the recipe explicitly tells you to consult

**Observed:** Rib roast, step 2, phone and tablet.

The directions tell the reader to see the thermometer guide and notes below before trusting the temperatures. Neither is available in cook mode.

This is particularly problematic because the recipe contains several historical instructions, handwritten observations and alternative methods. The reader has to leave the mode precisely when they need clarification.

**Fix**

Add contextual reference panels inside cook mode:

- **Thermometer guide**
- **Ingredients · 10 servings**
- **Family notes**
- **Roast log**

Open these as expandable sections or bottom sheets without losing the current step. Put the selected cooking method and its relevant instructions together. Clearly distinguish historical transcription, family experiments and current instructions.

Move the original scan beneath the practical guidance on the regular recipe page.

#### 3. The home screen hides the recipes

**Observed:** All three viewports.

| Viewport | First recipe photograph begins approximately | Initial experience |
|---|---:|---|
| Phone, 390 × 844 | 961 px | No recipes visible |
| Tablet, 768 × 1024 | 696 px | Two photographs and the beginning of their titles |
| Laptop, 1280 × 720 | 604 px | Tops of three photographs |

On the phone, the first screen consists entirely of branding and filtering controls. The ingredient selector exposes **25 chips** before the reader sees a single dish.

That is backwards for a family cookbook. Someone opening it may already know what they want, or they may want inspiration. Neither requires an inventory of every searchable ingredient.

**Fix**

Collapse ingredients into one **Filters** button with a selected-filter count. Keep search, saved recipes and a compact category selector immediately accessible.

Target the first photograph at approximately **300–350 px on phones** and **300–400 px on laptops**.

A proposed phone layout:

```text
‹ Chase’s House                 ♡ Saved

The Family Cookbook
recipes worth keeping

[ Search recipes or ingredients…    ]

[ All recipes ▾ ] [ Filters ] [ A–Z ]

Recently opened                    See all
┌────────────────┐ ┌────────────────┐
│                │ │                │
│   Rib roast    │ │  Horseradish   │
│                │ │     sauce      │
└────────────────┘ └────────────────┘

Family favorites
...
```

Keep the generous editorial masthead on a first visit if desired. Returning cooks should reach food immediately.

### P1 — High-value usability improvements

#### 4. Cook mode wastes its most valuable space

**Observed:** Laptop, 1280 × 720.

The first roast step produced an 819 px page. The footer containing Previous and Next began at approximately **742 px**, completely below the visible viewport.

The cook can see a decorative 120 px step number and a separate Mark done button, but cannot see how to advance.

On the tablet, the same interface fits much better. The phone also handles this particular step reasonably well.

**Fix**

- Use a persistent bottom navigation bar, accounting for device safe areas.
- Give Previous and Next a minimum height of **56 px**.
- Make Next occupy around two-thirds of the available width.
- Reduce the desktop step numeral from 120 px to **56–64 px**.
- Reduce desktop main-content vertical padding from 60 px to **24–32 px**.
- Keep the instruction text at 24–28 px on larger screens and 21–24 px on phones.
- Allow only the instruction region to scroll when necessary.

The existing screen wake-lock request is worthwhile. Add a visible indication when it succeeds, reacquire it when the page becomes visible again, and handle unsupported devices gracefully.

#### 5. The recipe page prioritizes secondary actions over cooking

**Observed:** Both recipes, particularly at 390 px.

The phone begins with two rows of outlined buttons for Back, Share, Print and Save. The roast photograph ends near 820 px. **Start cook mode begins at 1,236 px.**

Even the five-minute horseradish sauce requires scrolling before the first ingredient is visible.

The visual hierarchy implies that printing and sharing are more important than preparing the dish.

**Fix**

Reorder the opening:

1. Back to cookbook, with a heart and overflow menu opposite.
2. Recipe title.
3. Total time, servings and difficulty.
4. **Start cooking** and **Jump to ingredients**.
5. Photograph and short introduction.
6. Ingredients and directions.

Keep Share and Print available in the overflow menu on phones and visible on larger screens.

Use a compact sticky action bar once the original cooking button scrolls away. Avoid having two persistent bars competing for screen space.

#### 6. Serving scaling is mathematically functional but awkward to use

**Observed:** Rib roast, changed from 10 to 11 servings.

The app updated both ingredients and directions, which is the right behavior. The resulting quantities included:

- `5½ lb` roast
- `1⅛ tsp` salt
- `0.55 tsp` pepper
- `1⅛ tbsp` garlic

A mixture of decimal measures and uncommon fractions creates unnecessary measuring decisions. Furthermore, fixed cooking instructions and estimates remain unchanged as the weight changes. The explanation about timing is buried in the chef’s note.

**Fix**

- Offer **½×, 1×, 2×** alongside the stepper and direct numeric entry.
- Show **11 servings · originally 10** prominently.
- Use a consistent practical fraction scheme, displaying approximate quantities explicitly when rounded.
- Support recipe-specific scaling rules for whole items, quantities added to taste and weight-dependent recipes.
- Surface the existing timing qualification beside the roast stepper.
- Show the active serving count in cook mode.
- Increase the 11 px reset control to a clearly tappable **Reset to 10** button.

Also distinguish the original yield from a remembered personal adjustment. A recipe reopened months later should make an inherited serving change obvious.

#### 7. Persistent state needs a clearer beginning and end

**Observed:** Recipe and cook-mode source, browser navigation.

Favorites, personal notes, servings, ingredient checks, completed steps and roast logs persist locally. The current cook-mode step does not.

I also confirmed that browser Back from cook mode returned to the filtered book. Forward reopened the recipe page without restoring cook mode.

That creates several confusing possibilities: yesterday’s ingredients remain checked, the last cooking position disappears, and temporarily leaving cook mode can mean starting again at step 1.

**Fix**

Separate durable personal information from a cooking session.

| Durable | Current cooking session |
|---|---|
| Saved recipes | Checked ingredients |
| Personal notes | Completed steps |
| Roast history | Current step |
| Preferred serving count | Current cooking adjustments |

Offer **Resume step 2 of 3** and **Start fresh** when returning to an unfinished recipe. Finishing should archive or clear the temporary session without deleting personal notes.

Give cook mode a browser-history entry. Back should return to the corresponding recipe and restore its previous scroll position. Preserve the existing clean canonical URL for sharing.

#### 8. Search and filtering provide misleading feedback

**Observed:** Book, phone; source filtering logic.

Selecting Desserts still leaves a **beef 9** chip available. Selecting it produces no results, while the displayed count remains nine.

The counts describe the entire collection regardless of the active category. Multiple ingredient selections also use AND logic without explaining it.

The placeholder promises stories, but the searchable text excludes the chef’s notes. Search uses a contiguous substring, so a natural query such as “roast garlic” can miss a title containing those words in a different order.

**Fix**

- Recalculate counts within the active result set.
- Disable or hide zero-result choices.
- Show **Contains all selected ingredients**.
- Display **3 recipes found** directly above results and announce changes accessibly.
- Search individual words across titles, ingredients, contributors, tags and family stories.
- Weight title matches above incidental mentions in directions.
- Provide one **Clear all filters** action that also resets category, query and favorites.
- Replace “hmm…” with a useful recovery message, such as **No desserts contain beef. Remove beef or browse all recipes.**

### P1 — Readability and accessibility

#### 9. Some of the most important text has insufficient contrast

The palette is attractive at large sizes. Its lighter colors fail when assigned to small information and controls.

Calculated from the supplied CSS against the base paper color `#F3EAD8`:

| Color | Contrast | Assessment |
|---|---:|---|
| Ink `#2B1E14` | 13.53:1 | Excellent |
| Soft ink `#5A4630` | 7.47:1 | Excellent |
| Deep terracotta `#8C3A1E` | 6.42:1 | Suitable |
| Terracotta `#B8502A` | 4.16:1 | Below 4.5:1 for normal text |
| Muted ink `#8A7354` | 3.77:1 | Insufficient for normal text |
| Gold `#C08A2E` | 2.54:1 | Decorative use only |
| Rule `#C9B48D` | 1.69:1 | Too faint when needed to identify a control |

The important failures include ingredient amounts, search placeholder text, category labels, metadata, active-filter styling and the cream text on terracotta cooking buttons.

The tiny ingredient counts are further reduced to 55% opacity.

**Fix**

Use deep terracotta for small accent text and primary button backgrounds. Use soft ink for informational text. Keep the lighter terracotta for large display numerals, tape details and decorative marks.

Give essential control boundaries at least 3:1 contrast against their surroundings. Retain the faint rules where they are purely ornamental.

#### 10. The typography is strongest where it is least functional

Cormorant Garamond gives the book its identity. Lora is comfortable for reading. The problem is the extent to which delicate type, wide tracking, capitals and handwriting are used for routine UI.

The tablet’s 10–11 px metadata and the phone’s labels are particularly hard to read from counter distance.

| Element | Current | Recommended |
|---|---:|---:|
| Phone masthead | 52 px | 40–44 px |
| Phone recipe heading | 40 px | 36–40 px |
| Ingredient names | 15 px | 17–18 px |
| Ingredient amounts | 13 px | 16–17 px |
| Small labels | 10–12 px | 13–14 px |
| Filter counts | 10 px, faded | 13 px, full opacity |
| Cook instructions | 21–28 px | Retain, add size adjustment |

Reduce uppercase tracking from as much as `0.24em` to around `0.08–0.12em` for functional labels.

Keep Caveat for authentic handwritten excerpts, signatures and occasional annotations. Use Lora for editable personal notes and longer cooking records. Someone returning to decipher a measurement they typed six months ago needs clarity.

#### 11. Several controls look accessible but lack the necessary semantics

The card titles are real links and buttons have visible focus styling. Those are sound foundations. The remaining issues are substantial.

| Element | Problem | Fix |
|---|---|---|
| Ingredient checks | Every button is named “check off,” with no checked state | Native checkbox and full ingredient label |
| Search | Placeholder serves as the visible identification | Persistent accessible label |
| Category and ingredient filters | Selection is primarily visual | `aria-pressed` or an appropriate radio group |
| Serving stepper | Buttons expose only mathematical symbols | “Decrease servings” and “Increase servings,” with announced value |
| Recipe Save | No programmatic pressed state | `aria-pressed` and recipe-specific name |
| Roast log | Labels are adjacent to inputs without explicit association | Matching `htmlFor` and unique input IDs |
| Cook mode | Updated step content is not explicitly announced | Move focus to the new heading or provide a polite announcement |
| Search and notes | Default focus outlines are suppressed | Consistent, high-contrast focus indicators |

The ingredient circles are visually 22 px. The coarse-pointer CSS expands their effective hit areas, which helps, but the entire ingredient row should toggle the checkbox. Make rows at least **48 px high** and separate adjacent controls sufficiently.

The 350 ms fade and upward movement also need a `prefers-reduced-motion` override. The fade visibly delays the appearance of already available content.

### P2 — Visual refinement, trust and theme

#### 12. The photography is carrying unnecessary editorial weight

The food photography is appealing and the consistent card proportions help scanning. The roast image is particularly effective.

However, large photographs give every recipe roughly the same visual importance. A condiment receives nearly as much initial space as a Christmas centerpiece.

Keep the large photographs for browsing, but offer a compact list view for returning cooks. Use a smaller landscape hero on phones, approximately **16:9**, when the recipe is primarily functional.

The small pieces of tape and slight card rotations fit the scrapbook idea. Tape currently appears on the first card of each group regardless of its significance. Reserve it for meaningful items such as family originals, featured recipes or scanned cards.

The original handwritten pages are the app’s strongest imagery. Give those a distinct **From the family archive** treatment with contributor, date and an accessible transcription when available.

#### 13. Ratings and metadata need a reason to exist

Every recipe appears highly rated. I saw repeated scores around 4.7–5.0, without any visible reviewer count, explanation or rating interaction.

For one family, that resembles imported commercial recipe-site metadata and provides little differentiation.

Remove the stars unless they represent an actual family rating process. Replace them with information that helps selection:

- Grandma’s recipe
- Christmas tradition
- Made 6 times
- Last cooked December 2025
- 30 minutes or less

Only show information the app actually knows.

Replace `prep 15′ · cook 180′` with **15 min prep · 3 hr cook**. Lead with total elapsed time when browsing.

#### 14. Save, Share and Print need clearer expectations

**Save:** The recipe page says Save while the book says Favorites. Use **Save recipe**, **Saved** and **Saved recipes** consistently. Explain that personal data is stored in this browser. Current storage failures are silently ignored, which can make a successful-looking save misleading.

**Share:** The clean individual recipe URLs are ideal. Keep them. The source attempts native sharing on touch devices and clipboard copying elsewhere, but errors disappear silently. Provide a selectable URL fallback with **Copy link**. Explain that shared links omit private notes, progress and serving adjustments.

**Print:** The supplied print CSS already removes the hero, controls and original scan, and includes the selected serving count. However, personal notes and recorded roast-log entries can print automatically, and checked-off ingredients retain their inline strike-through styling unless overridden.

Default to a clean recipe with normal ingredient text. Offer optional inclusion of personal notes, existing roast records and a blank log. Check the print stylesheet’s `zoom: 0.8` against actual printed legibility.

#### 15. Rustic Paper should remain distinct from Chase’s House

I compared the live homepage with the cookbook. The dark forest illustration, gold lettering, timber cabin and cream navigation establish a strong setting. The cookbook feels like an object someone might find inside that cabin.

That relationship works. The missing navigation makes the transition feel accidental.

**Recommended theme relationship**

- Add a discreet **← Chase’s House** link above the cookbook masthead.
- Use a compact **Chase’s House / Cookbook** breadcrumb on recipe pages.
- Borrow a small pine sprig, cabin silhouette or forest-green detail from the main site.
- Keep the cookbook’s editorial typefaces and warm paper.
- Keep site navigation out of cook mode.

Remove or subordinate **EST. 2026 · VOL. I** and the dangling **“HELLO MY FRIENDS —”** if they have no particular family meaning. At present they consume precious space and resemble decorative publishing placeholders.

**Should it have a dark variant?** Yes, as an optional reading preference, with cook mode first.

A suitable starting palette:

| Role | Dark variant |
|---|---|
| Background | `#211D18` |
| Elevated paper | `#302A23` |
| Text | `#F4E9D5` |
| Secondary text | `#CDBDA5` |
| Accent | `#EEA078` |
| Functional borders | `#94836E` |

Call the choices **Paper**, **Evening** and **System**. Preserve the food photography. Avoid a full forest illustration behind cooking instructions.

I would prioritize readable light mode and reliable cooking interactions before developing this variant.

---

## 3. Organization proposal for 100+ recipes

The current organization is manageable at 26 recipes, although Mains already accounts for half the collection. At 100 recipes, a single vertically stacked book will become inefficient.

### A. Use three primary ways into the collection

| Section | Purpose |
|---|---|
| **Recipes** | Find an individual dish |
| **Menus** | Plan a complete meal |
| **Saved** | Return to personal favorites |

Keep search available throughout. Make family stories and originals a collection within the book, with links from the relevant recipes.

### B. Establish a stable category order

Each recipe should have one primary category and any number of secondary tags.

| Order | Category | Current examples |
|---:|---|---|
| 1 | Mains | Rib roast, lasagna, salmon |
| 2 | Sides | Candied carrots, cauliflower, Yorkshire pudding |
| 3 | Soups & Stews | Broccoli cheddar soup, chili |
| 4 | Appetizers & Snacks | Fried artichoke hearts |
| 5 | Sauces & Condiments | Au jus, horseradish sauce |
| 6 | Breakfast & Brunch | Buttermilk pancakes |
| 7 | Breads & Baking | Banana bread |
| 8 | Desserts | Blueberry ice cream, chocolate chip cookies |
| 9 | Drinks | Introduce when populated |

Keep empty categories hidden. Add subcategories only when an individual category becomes difficult to scan, roughly 15–20 recipes.

A soup can also carry a `main course` tag. Yorkshire pudding can appear in both a roast menu and a baking collection without duplicating the recipe.

### C. Treat menus as first-class content

This is where the app could become much more useful than a traditional cookbook.

#### Example — Christmas roast dinner

| Role | Recipe |
|---|---|
| Main | Garlic Herb-Rubbed Rib Roast |
| Side | Grandma’s Yorkshire Pudding |
| Vegetable | Candied Carrots with Brown Sugar and Honey Glaze |
| Vegetable | Cauliflower Polonaise |
| Sauce | Au Jus |
| Condiment | Horseradish Sauce |
| Dessert | Blueberry Ice Cream with Optional Crisp |

Each menu should have:

- A cover photograph and short family introduction.
- A default guest count.
- Links to every constituent recipe.
- Optional dishes and substitutions.
- A manually authored preparation sequence.
- A combined ingredient list when the data supports reliable consolidation.
- A print-friendly menu.

Allow individual recipe yields to remain independent. Ten dinner guests do not necessarily require ten full batches of every condiment.

Other useful collections from the existing inventory:

- **Sunday Dinner**
- **Weeknight Meals**
- **Cooking for Two**
- **Christmas Traditions**
- **From Grandma’s Kitchen**
- **Original Recipe Cards**
- **30 Minutes or Less**

Menus represent meals intended to be served together. Collections group recipes by interest or provenance.

### D. Replace the ingredient wall with structured filters

Open a filter sheet with these groups:

| Filter | Examples |
|---|---|
| Main ingredient | Beef, chicken, pork, fish, vegetables |
| Contains | Garlic, lemon, butter, chocolate |
| Total time | Under 30 min, 30–60 min, 1–2 hr, over 2 hr |
| Method | Oven, stovetop, grill, slow cooker, no-cook |
| Occasion | Christmas, Sunday dinner, weeknight |
| Contributor | Grandma, Mom, Wanda, other named sources |
| Source | Family original, handwritten card, adapted recipe |
| Difficulty | Easy, medium, involved |

Use OR within ordinary filter groups and AND between groups. Keep explicit **Contains all** behavior for ingredient combinations.

Show applied filters above the results as removable chips. Include a prominent **Show 8 recipes** button at the bottom of the sheet.

Dietary and allergen filters should only be introduced when the underlying information has been deliberately reviewed. An incomplete ingredient tag list is insufficient.

### E. Give the home screen a useful order

For a returning family member:

1. Compact masthead and search.
2. **Continue cooking**, when applicable.
3. Recently opened recipes, limited to four.
4. Saved recipes.
5. One featured menu or seasonal collection.
6. Browse by category.
7. All recipes.

For a first-time visitor, omit the empty personal sections and lead with a curated family collection.

Once a search or filter is active, replace the home sections with direct results.

### F. Search and sorting

Default search ordering should be:

1. Exact recipe title.
2. Title containing all search terms.
3. Ingredient or contributor match.
4. Tag, story or instruction match.

Support family aliases such as “Christmas roast” and “Grandma’s pudding,” along with punctuation normalization and simple singular/plural handling.

Offer these sorting options:

- Recommended
- A–Z
- Quickest first
- Recently added
- Recently cooked

Use relevance when searching. Avoid sorting by nearly indistinguishable star ratings.

### G. Connect related recipes directly

At the end of the roast recipe, show:

> **Serve with**  
> Horseradish Sauce · Au Jus · Grandma’s Yorkshire Pudding
>
> **Part of**  
> Christmas Roast Dinner — View complete menu
>
> **Other family roasts**  
> Mom’s London Broil · Pot Roast for Two

Make the links reciprocal. Horseradish Sauce should point back to the roast and relevant menus.

Prefer explicitly authored relationships over automatically recommending everything that happens to contain garlic.

All of this can remain within the current static architecture. Stable recipe IDs, menu data, curated relationship fields and browser-side filtering are sufficient for a collection of this size.

---

## 4. Top ten changes

Effort is relative to the existing React implementation. S indicates a localized change, M a coordinated UI or state change, and L a larger feature or content-model addition.

| Rank | Change | Effort | Impact |
|---:|---|:---:|:---:|
| 1 | Fix completion toggling and final-step behavior | S | High |
| 2 | Make thermometer guidance and relevant notes available in cook mode | M | High |
| 3 | Collapse ingredient filters and bring recipes above the fold | M | High |
| 4 | Keep cook navigation visible and enlarge its targets | S | High |
| 5 | Move Start cooking and ingredient shortcuts above the hero | S | High |
| 6 | Correct text contrast, small typography and control semantics | M | High |
| 7 | Add cooking-session reset, resume and predictable browser history | M | High |
| 8 | Improve serving adjustments, practical fractions and scaling qualifications | M | High |
| 9 | Introduce menus, related recipes and the expanded category structure | L | High |
| 10 | Unify Saved terminology, add the site return link and improve share/print feedback | M | Medium |

The optional evening theme would follow these changes.

## 5. What I could not check

- Actual printing, print-preview pagination and paper output. I inspected the print CSS and did not click Print.
- Native device sharing, clipboard permission denial and cross-device behavior.
- Physical-device wake-lock reliability, screen glare, wet-hand interaction and prolonged kitchen use.
- Screen-reader announcements with VoiceOver, TalkBack or NVDA. Accessibility findings include source and visual inspection.
- Every recipe, every scaled quantity, 200% zoom and every intermediate viewport.
- The accuracy of cooking temperatures, dietary claims or historical recipe instructions. My assessment concerns their organization and presentation.
- Long-term storage durability and behavior after browser data is cleared.

**Bottom line:** Keep Rustic Paper. Shorten the path from opening the book to finding a dish, and from finding a dish to cooking it. The family history is the most distinctive part of this product, and it deserves to remain prominent without interrupting the practical work of preparing a meal.