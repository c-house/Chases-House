# Handoff — cookbook recipe images

**Branch:** `claude/sharp-mccarthy-8k6aea` (pushed). Do not merge to `main` or open a PR unless the operator asks.

## Bootstrap prompt (paste into the desktop Claude Code session)

> In `~/Projects/Chases-House`, fetch and check out `claude/sharp-mccarthy-8k6aea`, then read `docs/handoff-cookbook-images.md` and carry it out. First install the cross-model capability from the AI Hub (`~/Projects/AI-Hub`) so you can call Gemini or Astra for image generation — if it is not obvious how to install it, ask me. Then generate the missing cookbook images, wire them in, verify in Chrome DevTools on `localhost:3030`, commit and push to the same branch.

## What is already done

Seven recipes were added to `cookbook/data/recipes.js` and verified in a headless browser (zero console errors). The rib roast has a thermometer guide and a fill-in roast log. See the two 2026-12-21 addenda in `docs/adr/015-cookbook.md`.

## What is left

The cloud session had no access to Gemini or Astra, so no images were generated.

1. **Generate a photo for each of the three recipes that have none** (prompts below). Use Gemini or Astra, per the operator's request.
2. Save each as `cookbook/images/<id>/image1.jpg` — landscape 16:9, about 1600×900, under ~400 KB.
3. Add `photo: 'images/<id>/image1.jpg',` to that recipe in `cookbook/data/recipes.js` (after `tags:`). For the rib roast, keep the existing `original:` line.
4. **Ask the operator** whether to also regenerate the three low-resolution photos cropped from the printouts (`au-jus`, `horseradish-sauce`, `grandmas-yorkshire-pudding`, each ~330 px). They look soft in the recipe banner. Do not replace them without a yes.
5. Verify with the Chrome DevTools testing protocol in `CLAUDE.md`: home page cards and each recipe page, desktop and mobile widths, no console errors, no failed requests.
6. Commit explicit paths (never `git add -A`) and push to this branch. Delete this handoff file in the same commit.

Shared style for every prompt: *realistic home-kitchen food photograph, warm natural window light, rustic wooden table, cream linen, warm cream-and-terracotta palette, shallow depth of field, landscape 16:9, no text, no watermark, no people or hands.*

### `garlic-herb-rib-roast` — Garlic Herb-Rubbed Rib Roast

> A 5 lb beef rib roast, boned and tied with butcher's string, rubbed on all sides with 1 teaspoon kosher salt, ½ teaspoon pepper, 1 tablespoon minced garlic and 1 tablespoon herbes de Provence. It was baked wrapped in foil at 375°F for 2 hours, then uncovered for 30–45 minutes to brown, and rested 10–15 minutes. Show the roast on a wooden cutting board with a dark, herb-and-garlic-flecked crust, the string removed, two thick slices cut to show a rosy medium-rare centre, juices on the board, and a digital meat thermometer probe lying beside it. A Christmas dinner table.

### `cauliflower-polonaise` — Cauliflower Polonaise

> One whole medium head of cauliflower, simmered in salted water 10–15 minutes until fork-tender, drained, and set whole in a serving dish. It is topped with ½ cup fresh bread crumbs toasted golden in 2 tablespoons butter, then mixed with 1 chopped hard-cooked egg, 1 tablespoon chopped parsley, 1 tablespoon lemon juice and a little salt, sprinkled generously over the top. Show the whole head intact in a cream ceramic dish with the golden crumb, visible bits of chopped egg white and yolk, and green parsley; a lemon half beside it.

### `easy-au-jus-sauce` — Easy Au Jus Sauce

> A thin, glossy, deep mahogany-brown beef au jus made in the roasting pan from roast beef drippings, 1 cup red wine, 1 tablespoon Worcestershire sauce and 1 cup beef broth, whisked with the browned bits scraped from the pan and brought to a simmer. It is a clear jus, not a thick gravy. Show it in a small white gravy boat or ramekin with a spoon, beside a few slices of roast beef, with the roasting pan and a wooden spoon soft in the background.

### Optional replacements (only if the operator says yes)

- `au-jus` — *Au Jus*: 3 cups unsalted beef stock simmered with 1 tablespoon beef base, ¼ teaspoon granulated garlic, 1 teaspoon Worcestershire, salt and pepper. A clear dark-brown jus in a small bowl with a spoon, a French dip sandwich beside it.
- `horseradish-sauce` — *Horseradish Sauce*: ½ cup sour cream, 3 tablespoons mayonnaise, 1½ tablespoons lemon juice, ½ teaspoon kosher salt, black pepper, 3 tablespoons drained prepared horseradish, whisked and topped with a tablespoon of chopped fresh chives. A thick, creamy white sauce in a small bowl, flecked with chives, a spoon lifting some.
- `grandmas-yorkshire-pudding` — *Grandma's Yorkshire Pudding*: a batter of 2 eggs, 1 cup milk, 1 cup all-purpose flour and 1 teaspoon salt, baked in a 6-cup muffin tin with a tablespoon of hot beef drippings in each cup, 15 minutes at 450°F then 15 at 350°F. Six tall, puffed, deep-golden individual puddings with crisp edges and hollow centres, in the dark muffin tin.
