# Brief: UI/UX, visual design, theme and organization critique of a family cookbook web app

You are a senior product designer reviewing "The Family Cookbook", a section of a personal website. Give an honest, specific, prioritized critique. You are reviewing only: change nothing.

## What it is

- A static, no-build web app (React via script tags) with three screens: the book (home: masthead, search, category tabs, ingredient filter chips, recipe cards grouped by category), a recipe page (title, blurb, photo, ingredients with a servings stepper and check-offs, numbered directions, chef's note, optional scan of the original page, optional thermometer guide and fill-in roast log, personal notes, share / print / save), and cook mode (one step at a time in large type).
- 26 recipes, read by one family on phones and tablets in the kitchen and on laptops. Recipes are shared by link, one URL per recipe.
- Visual direction: "Rustic Paper" — cream paper, brown ink, terracotta accent; Cormorant Garamond display, Lora body, Caveat script, IBM Plex Mono for amounts. The rest of the website is a dark "cabin in the woods" theme (near-black background, cream text, gold accent, Fraunces + Bricolage Grotesque); the cookbook currently has no site navigation back to it.

## How to look at it

1. **Live, in a browser (preferred).** A Chrome with remote debugging is running on `http://127.0.0.1:9222`, and your Chrome DevTools MCP server (`chrome-devtools`) is attached to it. The app is served at:
   - `http://localhost:3030/cookbook/` (the book)
   - `http://localhost:3030/cookbook/garlic-herb-rib-roast` (the richest recipe page; "Start cook mode" opens cook mode)
   - `http://localhost:3030/cookbook/horseradish-sauce` (a short recipe)
   - `http://localhost:3030/` (the dark site home, for theme comparison)

   Browser rules, because another reviewer shares this Chrome at the same time:
   - Open your own tab with `new_page` and work only in it. Never touch, navigate or close a tab you did not open. Close your tab when done.
   - Change viewport size only with `emulate` (viewport) on your own tab; never `resize_page`.
   - Look at phone (390x844, touch), tablet (768x1024, touch) and laptop (1280x720) sizes at least.
   - Only visit `localhost:3030`. Do not sign in anywhere, do not open other sites, do not click Print.
2. **Screenshots**, if the browser tools are unavailable or refused: `screenshots/` in this folder holds full-page captures named `<size>-<screen>.jpg` for the home, recipe and cook screens at 360, 390, 768, 1024, 1280 and 1920 px wide. Say in your answer which of the two you used.
3. **Source**, for exact values: `source/rustic.jsx` (all UI and CSS), `source/index.html`, `source/recipe-lib.js`, `source/recipes.js` (the data).

Do not read anything outside this folder, do not open `.git` or `.env*` files, do not write or edit any file, do not run shell commands, do not use the web or any tool other than the Chrome DevTools MCP and reading files in this folder. Your answer is your final message.

## What to deliver (Markdown)

1. **Verdict** — three or four sentences: what works, what most holds it back.
2. **Findings, most important first** — for each: what you saw and where (screen, viewport, element), why it hurts the reader, and a concrete fix (exact values, wording or structure where you can). Cover:
   - usability and interaction (finding a recipe, cooking from it at a counter with messy hands, scaling servings, saving, sharing, printing, back/forward);
   - visual design (hierarchy, typography and sizes, spacing, colour and contrast, imagery, consistency, the decorative touches);
   - theme (does Rustic Paper hold together; how should it relate to the dark site theme; should the cookbook offer a dark variant; how should it link back to the site);
   - accessibility (contrast ratios, text sizes, target sizes, keyboard and screen-reader semantics, motion).
3. **Organization proposal** — how the book should be organized as it grows from 26 to 100+ recipes: categories and their order, collections or menus (for example a holiday roast dinner made of a main, sides and sauces), tags and filters, sorting, search, what the home screen shows first, and how related recipes link to each other. Give a proposed structure, not just principles.
4. **Top ten changes** — a ranked list, each tagged with effort (S/M/L) and impact (low/medium/high).
5. **What you could not check.**

Be concrete and critical. Do not pad with praise or generic design advice.
