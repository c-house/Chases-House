# Stranger test: The Family Cookbook

You have never seen this website. Use it the way a family member would and report what gets in the way. Change nothing.

## The site
A family recipe book in a web browser, used on phones and tablets in the kitchen and on laptops. It is served at `http://localhost:3030/cookbook/`, and each recipe has its own address, for example `http://localhost:3030/cookbook/garlic-herb-rib-roast/`.

## Tasks to try
Do each one as a first-time visitor would, at a phone size (390x844, touch) and at a laptop size (1280x720); add a tablet size (768x1024, touch) where it matters.
1. Find a beef recipe that takes under an hour.
2. Find what goes with the rib roast for a holiday dinner, and open one of those dishes.
3. Make Wanda's Lasagna for 10 people: check the amounts make sense, then cook it step by step, leave halfway, come back, and carry on.
4. Look at the original handwritten or printed page behind a recipe.
5. Share a recipe with someone, and save one to come back to later.
6. Switch to the dark theme and back.
7. Use the back button at every point and see where you land.
8. Open a recipe address directly in a fresh tab.

## How
- A Chrome with remote debugging is running and your Chrome DevTools MCP server (`chrome-devtools`) is attached to it.
- Open your own tab with `new_page` and work only in it. Other tabs belong to other people: never select, navigate, reload or close them. Close your own tab when you finish.
- Set sizes with `emulate` (viewport) on your tab; never `resize_page`.
- Visit only `localhost:3030`. Do not click Print. Do not sign in anywhere.
- Do not read files, run shell commands or search the web. Your answer is your final message.

## What to deliver (Markdown)
1. **Verdict:** two or three sentences.
2. **Problems, worst first.** For each: what you did, what happened, what you expected, the screen size, and a concrete fix. Mark each **blocker** (stops a task), **major** (slows or misleads) or **minor**.
3. **Task results:** each of the eight tasks with done / done with trouble / failed, and one line why.
4. **What you could not check.**

Report only what you saw happen. No general design advice, and no praise.
