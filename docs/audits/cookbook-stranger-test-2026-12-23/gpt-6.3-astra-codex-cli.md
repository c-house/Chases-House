## Verdict

The biggest problem is trusting the quantities when cooking for a larger family. I could resume cooking where I left off, but sharing on touch screens and navigating back through the holiday dinner both created unnecessary work.

## Problems, worst first

### 1. Major — The lasagna quantities are difficult to trust

**Screens:** Phone, tablet and laptop.

I increased Wanda's Lasagna from 5 to 10 servings. The recipe called for:

- 6 lb ground beef
- 6 lb ricotta
- 4 lb mozzarella
- 2 lb noodles
- 8 eggs
- 4 large cans each of tomato paste and tomato sauce

That's 18 lb of beef, cheese and noodles alone for ten people. The instructions still referred to a single lasagna pan.

I expected a believable shopping list and guidance on how many pans I needed.

**Fix:** Verify the original serving yield against Wanda's recipe, specify can sizes and provide pan dimensions and quantities for the scaled recipe.

### 2. Major — The layering instructions could use up all the cheese at once

**Screens:** Phone, tablet and laptop.

At step 6, the cooking screen told me to add:

> a sprinkle of 1 cup Romano cheese (to taste), and a layer of 4 lb scamorza (mozzarella), grated. Repeat until the dish is filled

Those are the entire quantities from the ingredient list. I couldn't tell how much to put into each layer.

**Fix:** Say to divide the cheese between layers, or give an approximate amount per layer and the expected number of layers.

### 3. Major — Share left me to copy the address myself on touch screens

**Screens:** Phone and tablet.

I pressed Share. The button changed to **COPY THE ADDRESS BAR**. I didn't get a sharing menu or confirmation that the link had been copied.

On the laptop, the same action displayed **LINK COPIED**.

I expected to be able to send the recipe without manually selecting its address.

**Fix:** Provide a visible, selectable recipe link and a dedicated copy button whenever automatic sharing fails.

### 4. Major — Back loses my place in the Christmas dinner

**Screens:** Phone, tablet and laptop.

I scrolled down the rib roast recipe to the Christmas dinner section, opened Grandma's Yorkshire Pudding, and pressed browser Back.

I landed at the very top of the roast recipe. On the phone, I had been roughly 3,800 pixels down the page. I had to scroll through the recipe again to find the other dishes.

I also tried opening the Christmas Roast Dinner menu from the cookbook. After visiting a dish and going Back, the menu was collapsed.

**Fix:** Restore the previous scroll position and expanded menu when returning from a linked recipe.

### 5. Minor — My saved lasagna showed the wrong serving count

**Screens:** Phone and laptop.

I saved the lasagna after changing it to 10 servings. The Saved list displayed **serves 5**. Opening the recipe again displayed **serves 10**.

I initially thought my adjustment had been lost.

**Fix:** Show the current serving count on the saved card, or distinguish the original yield from my adjusted yield.

### 6. Minor — Finding a quick beef dish required checking every result

**Screens:** Phone and laptop.

I selected Ingredients → beef. Nine recipes appeared. I had to inspect their individual cooking times to discover that the only results under an hour were Au Jus (15 minutes) and Easy Au Jus Sauce (5 minutes).

The quickest beef chili was 1 hour 15 minutes. None of the five beef mains qualified.

**Fix:** Add an under-an-hour filter that can be combined with beef and the recipe category, including a clear empty result when no mains qualify.

### 7. Minor — The original printout is difficult to read on a phone

**Screens:** Phone, particularly.

I expanded **See the original page** on the roast recipe. The entire printed sheet and handwritten notes were reduced to the width of the phone. The smaller printed lines and pencil notes were difficult to decipher.

I expected an obvious way to inspect the writing at a larger size.

**Fix:** Make the scan open in a full-screen, zoomable viewer.

## Task results

| # | Task | Result | What happened |
|---|---|---|---|
| 1 | Find beef under an hour | **Done with trouble** | Found two sauces, but no qualifying beef main. Had to check times individually. |
| 2 | Find and open a holiday accompaniment | **Done** | Found the Christmas dinner grouping and opened Grandma's Yorkshire Pudding. |
| 3 | Make lasagna for 10 and resume halfway | **Done with trouble** | Returned to step 4 of 7 with 10 servings preserved. The quantities and layering instructions remained questionable. |
| 4 | View an original recipe page | **Done with trouble** | Opened the roast printout with handwritten notes. Small writing was difficult to read on the phone. |
| 5 | Share and save a recipe | **Done with trouble** | Saving worked. Laptop reported a copied link. Phone and tablet directed me to copy the address manually. |
| 6 | Switch dark theme on and off | **Done** | Both theme changes took effect on phone and laptop. |
| 7 | Navigate using Back | **Done with trouble** | Cooking returned to the recipe and filtered results were retained, but holiday navigation lost scroll position and menu expansion. |
| 8 | Open a recipe directly in a fresh tab | **Done** | The rib roast opened directly without requiring a visit to the cookbook first. |

## What I could not check

- Whether native sharing works on a physical phone or tablet. These were Chrome touch-emulated viewports.
- Whether a recipient could successfully open a shared link. I didn't send anything externally.
- Whether the original lasagna quantities are historically correct or how many people the finished recipe actually feeds.
- Whether saved recipes and cooking progress survive a full browser restart or transfer between devices.
- Every possible Back-button sequence. I tested the principal task paths and returns.

I used isolated browser contexts and closed all my test tabs. I made no site changes.