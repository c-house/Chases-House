// Rustic Kitchen direction — warm paper, serifs, hand-drawn energy.
// Chef Jean-Pierre warmth: generous, tactile, a little imperfect.
//
// Palette + type set as CSS vars on :root, scoped via .rustic wrapper.
// Every screen (home → recipe → cook mode) lives in a single <RusticApp>
// with internal state for `view`, `activeRecipe`, search/filter, servings,
// favorites, notes, etc. All persistent bits (favorites, notes, checked
// steps) go through useLocalState keyed 'rustic:*'.

// Wrap everything in an IIFE — Babel standalone shares top-level scope
// across all <script type="text/babel"> tags, so bare top-level consts
// collide with the other direction file. The IIFE gives each file its
// own scope; we expose only what's needed via window at the end.
(function () {
const { RECIPES, TAG_GROUPS, CATEGORIES, MENUS, RLib } = window;
const { formatMinutes, quantityText, renderStepText, filterRecipes, groupByCategory, useLocalState, tagCounts } = RLib;

// ─── Inject rustic CSS once ──────────────────────────────────
if (!document.getElementById('rustic-styles')) {
  const s = document.createElement('style');
  s.id = 'rustic-styles';
  s.textContent = `
    .rustic {
      --paper: #f3ead8;
      --paper-2: #ead9bd;
      --paper-deep: #e2cfae;
      --ink: #2b1e14;
      --ink-soft: #5a4630;
      /* Darkened 2026-12-21 so small text passes 4.5:1 on paper (ink-mute 5.7, terracotta 5.4) */
      --ink-mute: #6b553b;
      --terracotta: #a3411e;
      --terracotta-deep: #853316;
      --olive: #5e6b3a;
      --burgundy: #6b2736;
      --gold: #c08a2e;
      --line: #c9b48d;
      --line-strong: #9a8360; /* borders of controls: 3:1 on paper */
      --line-soft: rgba(139, 108, 61, 0.22);
      color: var(--ink);
      font-family: 'Lora', 'Iowan Old Style', Georgia, serif;
      background: var(--paper);
      background-image:
        radial-gradient(at 12% 8%, rgba(184,80,42,0.05) 0, transparent 50%),
        radial-gradient(at 88% 92%, rgba(94,107,58,0.06) 0, transparent 50%),
        url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.24 0 0 0 0 0.12 0 0 0 0.035 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
      line-height: 1.55;
    }
    /* Hearth — the optional dark reading theme: warm charcoal, cream ink, a
       lighter terracotta. Every text colour is at least 4.5:1 on --paper. */
    .rustic.hearth {
      --paper: #1b1713;
      --paper-2: #25201a;
      --paper-deep: #2f2820;
      --ink: #f0e6d3;
      --ink-soft: #c7bba6;
      --ink-mute: #a89a83;
      --terracotta: #e07a52;
      --terracotta-deep: #ec9a77;
      --olive: #8f9c5e;
      --burgundy: #e08f9f;
      --gold: #d8a64a;
      --line: #5b5244;
      --line-strong: #8a7a63;
      --line-soft: rgba(240, 230, 211, 0.14);
      background-image:
        radial-gradient(at 12% 8%, rgba(224,122,82,0.06) 0, transparent 50%),
        radial-gradient(at 88% 92%, rgba(143,156,94,0.05) 0, transparent 50%);
      color-scheme: dark;
    }
    .rustic.hearth .rustic-hero, .rustic.hearth .rustic-card .thumb { box-shadow: 0 4px 24px rgba(0,0,0,0.45); }
    .rustic * { box-sizing: border-box; }
    .rustic .display { font-family: 'Cormorant Garamond', 'Playfair Display', Georgia, serif; font-weight: 500; letter-spacing: -0.01em; }
    .rustic .script { font-family: 'Caveat', 'Marker Felt', cursive; }
    .rustic .mono { font-family: 'IBM Plex Mono', ui-monospace, monospace; }
    .rustic .smallcaps { font-family: 'Cormorant Garamond', serif; text-transform: uppercase; letter-spacing: 0.24em; font-weight: 600; }
    .rustic .smallcaps { font-size: 12px; }
    .rustic .pull { text-shadow: 0 1px 0 rgba(255,255,255,0.4); }

    .rustic-btn {
      font-family: inherit;
      background: var(--ink);
      color: var(--paper);
      border: none;
      padding: 10px 18px;
      border-radius: 2px;
      font-size: 13px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background .15s, transform .08s;
      font-weight: 600;
    }
    .rustic-btn:hover { background: var(--terracotta-deep); }
    .rustic-btn:active { transform: translateY(1px); }
    .rustic-btn.ghost { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
    .rustic-btn.ghost:hover { background: var(--ink); color: var(--paper); }
    .rustic-btn.terra { background: var(--terracotta); }
    .rustic-btn.terra:hover { background: var(--terracotta-deep); }

    .rustic-chip {
      font-family: inherit; font-size: 12px;
      padding: 6px 12px 7px;
      background: transparent;
      border: 1px solid var(--line-strong);
      color: var(--ink-soft);
      border-radius: 100px;
      cursor: pointer;
      letter-spacing: 0.04em;
      transition: all .12s;
      text-transform: lowercase;
    }
    .rustic-chip:hover { background: var(--paper-2); color: var(--ink); }
    .rustic-chip.active { background: var(--ink); color: var(--paper); border-color: var(--ink); }
    .rustic-chip .count { margin-left: 6px; opacity: 0.85; font-size: 12px; }

    .rustic-input {
      font-family: inherit; font-size: 16px;
      background: transparent;
      border: none;
      border-bottom: 1.5px solid var(--ink);
      padding: 10px 4px;
      color: var(--ink);
      width: 100%;
      outline: none;
    }
    .rustic-input::placeholder { color: var(--ink-mute); font-style: italic; }

    .rustic-card {
      background: var(--paper);
      position: relative;
      cursor: pointer;
      transition: transform .18s cubic-bezier(.2,.7,.3,1);
    }
    .rustic-card:hover { transform: translateY(-3px); }
    .rustic-card .thumb {
      aspect-ratio: 4 / 3;
      background-size: cover; background-position: center;
      position: relative;
      box-shadow: inset 0 0 0 1px rgba(0,0,0,0.04), 0 2px 12px rgba(60,40,20,0.10);
    }
    .rustic-card .corner {
      position: absolute; top: 10px; left: 10px;
      width: 28px; height: 28px; border-radius: 50%;
      background: var(--paper); color: var(--terracotta);
      display: flex; align-items: center; justify-content: center;
      font-size: 14px;
    }

    .rustic-divider {
      display: flex; align-items: center; gap: 16px;
      color: var(--ink-mute);
    }
    .rustic-divider::before, .rustic-divider::after {
      content: ''; flex: 1; height: 1px;
      background: linear-gradient(to right, transparent, var(--line), transparent);
    }

    .rustic-cook-step {
      transition: all .25s;
    }
    .rustic-cook-step.done {
      opacity: 0.4;
    }
    .rustic-cook-step.done .step-text {
      text-decoration: line-through;
      text-decoration-thickness: 1.5px;
      text-decoration-color: var(--terracotta);
    }

    .rustic-checkbox {
      width: 22px; height: 22px; border-radius: 50%;
      border: 1.5px solid var(--ink-soft);
      background: var(--paper);
      cursor: pointer;
      flex-shrink: 0;
      transition: all .15s;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px;
      color: transparent;
    }
    .rustic-checkbox:hover { border-color: var(--terracotta); }
    .rustic-checkbox.checked {
      background: var(--terracotta);
      border-color: var(--terracotta);
      color: var(--paper);
    }

    .rustic-stepper {
      display: inline-flex; align-items: stretch;
      border: 1.5px solid var(--ink);
      background: var(--paper);
      border-radius: 2px;
    }
    .rustic-stepper button {
      font-family: inherit; background: transparent; border: none;
      padding: 0 14px; cursor: pointer; font-size: 18px; color: var(--ink);
      transition: background .1s;
    }
    .rustic-stepper button:hover { background: var(--paper-2); }
    .rustic-stepper button:disabled { color: var(--ink-mute); cursor: not-allowed; }
    .rustic-stepper .val {
      padding: 8px 14px;
      border-left: 1.5px solid var(--ink);
      border-right: 1.5px solid var(--ink);
      font-weight: 600;
      min-width: 42px; text-align: center;
      font-variant-numeric: tabular-nums;
    }

    .rustic-tab {
      font-family: inherit;
      background: transparent; border: none;
      padding: 8px 0; margin-right: 28px; cursor: pointer;
      font-size: 13px; letter-spacing: 0.2em; text-transform: uppercase;
      color: var(--ink-mute); font-weight: 600;
      border-bottom: 2px solid transparent;
      transition: all .12s;
    }
    .rustic-tab:hover { color: var(--ink); }
    .rustic-tab.active { color: var(--ink); border-bottom-color: var(--terracotta); }

    .rustic-note {
      background: repeating-linear-gradient(
        to bottom,
        transparent,
        transparent 28px,
        rgba(139, 108, 61, 0.18) 28px,
        rgba(139, 108, 61, 0.18) 29px
      );
      padding: 16px 20px;
      font-family: 'Caveat', cursive;
      font-size: 22px;
      color: var(--ink-soft);
      line-height: 29px;
      min-height: 120px;
      border: none;
      outline: none;
      width: 100%;
      resize: vertical;
    }

    /* Layout — kept in classes (not inline) so the breakpoints below can override it */
    .rustic-page { max-width: 1120px; margin: 0 auto; padding: 48px 56px 80px; }
    .rustic-recipe-page { max-width: 1040px; padding-top: 32px; }
    .rustic-masthead-title { font-size: 84px; line-height: 0.95; margin: 14px 0 6px; font-weight: 500; }
    .rustic-actions { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
    .rustic-recipe-title { font-size: 64px; line-height: 1.02; margin: 0 0 14px; font-weight: 500; text-wrap: balance; }
    .rustic-hero { aspect-ratio: 16 / 7; background-size: cover; background-position: center; margin-bottom: 36px; box-shadow: 0 4px 24px rgba(60,40,20,0.15), inset 0 0 0 1px rgba(0,0,0,0.04); }
    .rustic-recipe-grid { display: grid; grid-template-columns: 340px minmax(0, 1fr); gap: 56px; }
    /* Sticky beside the directions, but never taller than the screen: the list scrolls on its own */
    .rustic-sticky { position: sticky; top: 20px; max-height: calc(100vh - 40px); overflow-y: auto; overscroll-behavior: contain; }
    .rustic-section-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 14px; }
    .rustic-step { display: grid; grid-template-columns: 48px minmax(0, 1fr); gap: 16px; padding: 18px 0; }
    .rustic-step-num { font-size: 42px; }
    .rustic-cook-bar { padding: 20px 40px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px 16px; }
    .rustic-cook-progress { padding: 0 40px; margin-top: 24px; }
    .rustic-cook-main { flex: 1; padding: 60px 40px; max-width: 960px; margin: 0 auto; width: 100%; }
    .rustic-cook-num { font-size: 64px; }
    .rustic-cook-title { font-size: 48px; }
    .rustic-cook-text { font-size: 28px; }
    .rustic-cook-footer { position: sticky; bottom: 0; background: var(--paper); border-top: 1px solid var(--line); padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
    .rustic-cook-footer .rustic-btn { min-height: 56px; padding: 0 24px; font-size: 15px; }
    .rustic-cook-footer .rustic-btn.terra, .rustic-cook-footer .rustic-btn.finish { flex: 1; max-width: 420px; }
    .rustic-ref { border-top: 1px solid var(--line); }
    .rustic-ref:last-of-type { border-bottom: 1px solid var(--line); }
    .rustic-ref > summary { cursor: pointer; padding: 14px 0; font-size: 14px; letter-spacing: 0.14em; text-transform: uppercase; font-weight: 600; color: var(--ink-soft); }
    .rustic-ref > .rustic-ref-body { padding: 0 0 18px; }
    .rustic-ref .rustic-panel { margin-top: 0; }

    /* Site strip — the way back to Chase's House, in that site's own dark colours */
    .rustic-sitebar { display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 44px; padding: 0 20px; background: #152821; font-family: 'Bricolage Grotesque', system-ui, sans-serif; font-size: 14px; }
    .rustic-sitebar a { color: #f0e6d3; text-decoration: none; padding: 12px 0; }
    .rustic-sitebar a:hover, .rustic-sitebar a:focus-visible { color: #e8b75a; }
    .rustic-sitebar a:focus-visible, .rustic-sitebar button:focus-visible { outline: 2px solid #e8b75a; outline-offset: 2px; }
    .rustic-sitebar-right { display: flex; align-items: center; gap: 18px; }
    .rustic-theme { font: inherit; color: #f0e6d3; background: none; border: 1px solid rgba(240,230,211,0.45); border-radius: 100px; padding: 6px 14px; min-height: 36px; cursor: pointer; }
    .rustic-theme:hover { color: #e8b75a; border-color: #e8b75a; }
    @media (pointer: coarse) { .rustic-theme { min-height: 44px; } }

    /* Book controls */
    .rustic-toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 18px; }
    .rustic-search { flex: 1 1 260px; display: flex; align-items: center; gap: 10px; border-bottom: 1.5px solid var(--ink); color: var(--ink-soft); }
    .rustic-search:focus-within { border-bottom-color: var(--terracotta); }
    .rustic-clear { font-family: inherit; background: none; border: none; cursor: pointer; color: var(--terracotta); font-size: 14px; font-style: italic; padding: 8px 4px; }
    .rustic-tabs { display: flex; flex-wrap: wrap; border-bottom: 1px solid var(--line-soft); margin-bottom: 20px; }
    .rustic-time { display: inline-flex; align-items: center; gap: 4px; padding: 0 8px 0 12px !important; }
    .rustic-time select { font: inherit; color: inherit; background: transparent; border: none; padding: 4px 0; cursor: pointer; text-transform: lowercase; align-self: stretch; }
    .rustic-time.active { background: var(--ink); color: var(--paper); border-color: var(--ink); }
    .rustic-time select option { color: #2b1e14; background: #f3ead8; }
    .rustic-share-fallback { flex-basis: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; padding: 10px 12px; background: var(--paper-2); }
    .rustic-share-fallback input { flex: 1 1 220px; font-size: 15px; }
    .rustic-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    .rustic-tab .count { margin-left: 6px; font-size: 12px; letter-spacing: 0; opacity: 0.85; }
    .rustic-filters { margin-bottom: 24px; padding: 16px 18px; background: var(--paper-2); box-shadow: inset 0 0 0 1px var(--line-soft); }
    .rustic-result-line { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; margin-bottom: 24px; font-size: 15px; color: var(--ink-soft); }
    .rustic-card-meta { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 13px; color: var(--ink-soft); align-items: center; }
    .rustic-menu { margin-bottom: 48px; padding: 20px 24px; background: var(--paper-2); box-shadow: inset 0 0 0 1px var(--line-soft); }
    .rustic-menu-courses { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px 28px; margin-top: 14px; }
    .rustic-link { font-family: inherit; font-size: 16px; color: var(--terracotta-deep); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; background: none; border: none; padding: 6px 0; cursor: pointer; display: inline-block; text-align: left; }
    .rustic-link:hover { color: var(--ink); }
    .rustic-link[aria-current] { color: var(--ink); text-decoration: none; font-weight: 600; cursor: default; }

    /* Ingredient rows — the whole row is the checkbox */
    .rustic-ing { display: flex; gap: 12px; padding: 10px 0; align-items: flex-start; cursor: pointer; position: relative; }
    .rustic-ing input { position: absolute; opacity: 0; width: 22px; height: 22px; margin: 0; cursor: pointer; }
    .rustic-ing input:focus-visible + .rustic-checkbox { outline: 2px solid var(--terracotta); outline-offset: 3px; }
    .rustic-ing:hover .rustic-checkbox { border-color: var(--terracotta); }
    .rustic-ing-text { font-size: 17px; line-height: 1.4; flex: 1; }
    .rustic-ing-amount { font-family: 'IBM Plex Mono', ui-monospace, monospace; font-size: 15px; color: var(--terracotta-deep); font-weight: 600; margin-right: 8px; }
    .rustic-ing input:checked ~ .rustic-ing-text { color: var(--ink-mute); text-decoration: line-through; }
    .rustic-scale-note { font-size: 14px; line-height: 1.45; color: var(--ink-soft); margin: -6px 0 16px; padding: 10px 12px; background: var(--paper-2); border-left: 3px solid var(--terracotta); }
    .rustic-local-note { font-size: 13px; font-style: italic; color: var(--ink-mute); margin: 6px 0 0; }
    .rustic input:focus-visible, .rustic textarea:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 2px; }

    @media (prefers-reduced-motion: reduce) {
      .rustic-fade { animation: none !important; }
      .rustic *, .rustic *::before, .rustic *::after { transition: none !important; }
      .rustic-card:hover { transform: none; }
    }
    .rustic-print-only { display: none; }

    /* Recipes without a photo yet — a plain paper tile carrying the title */
    .rustic-no-photo {
      display: flex; align-items: center; justify-content: center; text-align: center;
      padding: 16px 24px; background: var(--paper-deep);
      font-family: 'Caveat', cursive; font-size: 30px; line-height: 1.1; color: var(--ink-mute);
    }

    /* Thermometer guide + fill-in cook log */
    .rustic-panel { margin-top: 36px; padding: 20px 24px; background: var(--paper-deep); box-shadow: inset 0 0 0 1px var(--line-soft); }
    .rustic-temp-table { width: 100%; border-collapse: collapse; font-size: 15px; margin-top: 12px; }
    .rustic-temp-table th { text-align: left; font-weight: 500; padding: 6px 8px 6px 0; border-bottom: 1px solid var(--line); }
    .rustic-temp-table td, .rustic-temp-table tbody th { padding: 7px 8px 7px 0; border-bottom: 1px solid var(--line-soft); font-weight: 400; }
    .rustic-log-entry { padding: 14px 0; border-top: 1px solid var(--line); }
    .rustic-log-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 18px; }
    .rustic-log-field.wide { grid-column: 1 / -1; }
    .rustic-log-label { display: block; font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-mute); margin-bottom: 2px; }
    .rustic-log-field input, .rustic-log-value {
      width: 100%; min-height: 30px; background: transparent; border: none; border-bottom: 1px solid var(--line);
      font-family: 'Caveat', cursive; font-size: 22px; color: var(--ink-soft); outline: none; padding: 0 2px; border-radius: 0;
    }
    .rustic-log-field input:focus { border-bottom-color: var(--terracotta); }
    .rustic-log-field input::placeholder { color: var(--ink-mute); opacity: 0.45; }

    .rustic-card-link { color: inherit; text-decoration: none; }
    .rustic-card-link:focus-visible, .rustic button:focus-visible { outline: 2px solid var(--terracotta); outline-offset: 3px; }
    .rustic-fav { background: none; border: none; cursor: pointer; padding: 0; display: inline-flex; align-items: center; justify-content: center; min-width: 32px; min-height: 32px; }
    .rustic-cook-dot { flex: 1; height: 10px; border: 1.5px solid var(--ink); cursor: pointer; padding: 0; border-radius: 2px; position: relative; }
    .rustic-cook-dot[aria-current] { outline: 2px solid var(--ink); outline-offset: 3px; }
    .rustic-cook-screen { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; }

    /* Tablets and small laptops: one column, ingredients above the directions */
    @media screen and (max-width: 960px) {
      .rustic-page { padding: 32px 32px 64px; }
      .rustic-recipe-grid { grid-template-columns: minmax(0, 1fr); gap: 36px; }
      .rustic-sticky { position: static; }
      .rustic-masthead-title { font-size: 68px; }
      .rustic-recipe-title { font-size: 52px; }
    }
    @media screen and (min-width: 600px) and (max-width: 960px) {
      .rustic-ingredients { columns: 2; column-gap: 40px; }
      .rustic-ingredients li { break-inside: avoid; }
    }

    /* Touch screens: every control gets a finger-sized target (about 44px) */
    @media (pointer: coarse) {
      .rustic-btn { min-height: 44px; }
      .rustic-chip { min-height: 40px; padding: 9px 14px 10px; font-size: 13px; }
      .rustic-tab { padding: 13px 0; }
      .rustic-stepper button { min-width: 44px; min-height: 44px; }
      .rustic-checkbox, .rustic-fav, .rustic-cook-dot { position: relative; }
      .rustic-fav { min-width: 44px; min-height: 44px; margin: -10px -8px -10px 0; }
      .rustic-fav::after { display: none; }

      .rustic-fav::after { content: ''; position: absolute; inset: -12px; }
      /* 8px, not 12: ingredient rows are about 39px tall, and a taller hit area would overlap the next row's */
      .rustic-checkbox::after { content: ''; position: absolute; inset: -8px; }
      .rustic-cook-dot::after { content: ''; position: absolute; inset: -16px 0; }
    }

    @media screen and (max-width: 760px) {
      .rustic-page { padding: 20px 16px 56px; }
      .rustic-recipe-page { padding-top: 16px; }
      .rustic-masthead-title { font-size: 40px; margin-top: 0; }
      .rustic-masthead-eyebrow { display: none !important; }
      .rustic-sitebar { padding: 0 16px; }
      /* One scrolling row of categories, so the recipes start sooner */
      .rustic-tabs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin-left: -16px; margin-right: -16px; padding: 0 16px; }
      .rustic-tabs::-webkit-scrollbar { display: none; }
      /* A fade at the right edge says the row scrolls */
      .rustic-tabs { -webkit-mask-image: linear-gradient(to right, #000 85%, transparent); mask-image: linear-gradient(to right, #000 85%, transparent); }
      .rustic-tab { white-space: nowrap; flex-shrink: 0; margin-right: 22px; }
      .rustic-menu { padding: 16px; margin-bottom: 36px; }
      .rustic-cook-footer .rustic-btn { padding: 0 16px; }
      .rustic-recipe-title { font-size: 40px; }
      .rustic-hero { aspect-ratio: 4 / 3; margin-bottom: 28px; }
      .rustic-log-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .rustic-step { grid-template-columns: 34px minmax(0, 1fr); gap: 12px; }
      .rustic-step-num { font-size: 34px; }
      .rustic-cook-bar { padding: 14px 16px; }
      .rustic-cook-progress { padding: 0 16px; }
      .rustic-cook-main { padding: 32px 16px; }
      .rustic-cook-num { font-size: 44px; }
      .rustic-cook-title { font-size: 34px; }
      .rustic-cook-text { font-size: 22px; }
    }

    @media print {
      @page { margin: 0.6in; }
      .rustic { background: white !important; color: black !important; }
      /* Always print on paper, whichever theme is on screen */
      .rustic.hearth {
        --paper: #f3ead8; --paper-2: #ead9bd; --paper-deep: #e2cfae;
        --ink: #2b1e14; --ink-soft: #5a4630; --ink-mute: #6b553b;
        --terracotta: #a3411e; --terracotta-deep: #853316;
        --line: #c9b48d; --line-strong: #9a8360; --line-soft: rgba(139, 108, 61, 0.22);
      }
      .rustic .no-print { display: none !important; }
      .rustic .rustic-print-only { display: block; }
      .rustic .thumb { max-height: 2.5in; }
      .rustic-fade { animation: none; }
      .rustic-page { max-width: none; padding: 0; zoom: 0.8; }
      .rustic-recipe-title { font-size: 30pt; }
      .rustic-recipe-grid { grid-template-columns: 2.4in minmax(0, 1fr); gap: 0.35in; }
      .rustic-sticky { position: static; }
      .rustic-step { padding: 10px 0; break-inside: avoid; }
      .rustic li, .rustic-chef-note { break-inside: avoid; }
      .rustic-panel, .rustic-chef-note, .rustic-scale-note { background: transparent !important; box-shadow: none !important; border: 1px solid #999; }
      .rustic-ing input:checked ~ .rustic-ing-text { color: inherit; text-decoration: none; }
      .rustic details > summary { display: none; }
    }

    @keyframes rustic-fade {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .rustic-fade { animation: rustic-fade .35s cubic-bezier(.2,.7,.3,1) both; }

    /* Scrollbars inside rustic stay warm */
    .rustic ::-webkit-scrollbar { width: 10px; height: 10px; }
    .rustic ::-webkit-scrollbar-thumb { background: var(--line); border-radius: 10px; }
    .rustic ::-webkit-scrollbar-track { background: transparent; }
  `;
  document.head.appendChild(s);
}

// ─── Tiny SVG icons (hand-drawn-ish) ─────────────────────────
const RIcon = {
  search: (p={}) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
  heart: (filled) => <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/></svg>,
  clock: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  users: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3 2.8-5 6-5s6 2 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.5c2.8.2 5 2 5 4.5"/></svg>,
  spoon: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M14 3c2.8 0 5 2.5 5 5.5S16.8 14 14 14c-1.2 0-2-.3-2-.3L8 20a2 2 0 0 1-2.8-2.8l6.3-4S11 11.5 11 10c0-3.5 0-7 3-7Z"/></svg>,
  back: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  print: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 9V3h10v6"/><rect x="4" y="9" width="16" height="9" rx="1"/><path d="M7 15h10v5H7z"/></svg>,
  star: (filled) => <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"><path d="M12 3.5l2.7 5.5 6 .9-4.4 4.3 1 6.1L12 17.6 6.7 20.3l1-6.1L3.3 9.9l6-.9L12 3.5Z"/></svg>,
  share: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4"/><path d="m8 8 4-4 4 4"/><path d="M6 12v7h12v-7"/></svg>,
  check: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7"/></svg>,
};

// ─────────────────────────────────────────────────────────────
//  RUSTIC APP
// ─────────────────────────────────────────────────────────────
// ─── Shareable recipe URLs: /cookbook/<recipe-id>/ ───────────
// Each recipe has a generated page at cookbook/<id>/index.html (a copy of the
// book's page carrying that recipe's link-preview tags; see
// tools/cookbook-pages.cjs), so a shared link answers 200 and chat apps can show
// a preview. A recipe without a page yet still works: /cookbook/<id> lands on
// the root 404.html, which forwards to /cookbook/?r=<id>.
const COOKBOOK_BASE = '/cookbook/';
const BOOK_TITLE = 'The Family Cookbook';
const recipePath = (id) => COOKBOOK_BASE + (id ? id + '/' : '');
const recipeById = (id) => RECIPES.find(r => r.id === id);
function recipeIdFromLocation() {
  const fromQuery = new URLSearchParams(location.search).get('r');
  const fromPath = location.pathname.startsWith(COOKBOOK_BASE)
    ? location.pathname.slice(COOKBOOK_BASE.length).replace(/\/$/, '') : '';
  const id = fromQuery || fromPath;
  return recipeById(id) ? id : null;
}
// Cook mode shares the recipe's URL; the history entry's state tells them apart,
// so Back from cook mode returns to the recipe.
const viewFor = (id) => !id ? 'home' : (history.state && history.state.cook ? 'cook' : 'recipe');
// True for a plain click; a modified click (new tab, new window) is left to the browser.
const isPlainClick = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);

const menusWith = (id) => MENUS.filter(m => m.courses.some(c => c.ids.includes(id)));
// The tag vocabulary plus any tag a recipe uses that the vocabulary missed.
const ALL_TAGS = [...new Set([...TAG_GROUPS.flatMap(g => g.tags), ...RECIPES.flatMap(r => r.tags)])];

// ─────────────────────────────────────────────────────────────
//  RUSTIC APP
// ─────────────────────────────────────────────────────────────
// The book's filters live in its history entry too, so they survive leaving the
// cookbook (to the site home, say) and coming back with Back.
const savedFilters = (history.state && history.state.filters) || {};
// Remember where the reader was on the page in the current history entry.
const rememberScroll = () => history.replaceState({ ...(history.state || {}), scroll: window.scrollY }, '');

function RusticApp() {
  const [activeId, setActiveId] = React.useState(recipeIdFromLocation);
  const [view, setView] = React.useState(() => viewFor(activeId)); // 'home' | 'recipe' | 'cook'
  const [query, setQuery] = React.useState(savedFilters.query || '');
  const [selectedTags, setSelectedTags] = React.useState(savedFilters.tags || []);
  const [favoritesOnly, setFavoritesOnly] = React.useState(!!savedFilters.favoritesOnly);
  const [category, setCategory] = React.useState(savedFilters.category || 'All');
  const [maxMinutes, setMaxMinutes] = React.useState(savedFilters.maxMinutes || 0);
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [openMenus, setOpenMenus] = React.useState({});
  const [favorites, setFavorites] = useLocalState('rustic:favorites', {});
  const [notes, setNotes] = useLocalState('rustic:notes', {});
  const [servingsMap, setServingsMap] = useLocalState('rustic:servings', {});
  const [checkedIng, setCheckedIng] = useLocalState('rustic:checkedIng', {});
  const [checkedSteps, setCheckedSteps] = useLocalState('rustic:checkedSteps', {});
  // Where to scroll once the next view renders: the saved spot on Back/Forward, the top otherwise.
  const pendingScroll = React.useRef((history.state && history.state.scroll) || 0);
  const routed = React.useRef(false);
  // Paper is the default; the reader's choice is kept in this browser. Never switched automatically.
  const [theme, setTheme] = useLocalState('rustic:theme', 'paper');
  const hearth = theme === 'hearth';
  React.useEffect(() => {
    // The page behind the app (overscroll, short screens) follows the theme too.
    document.body.style.background = hearth ? '#1b1713' : '';
  }, [hearth]);

  const activeRecipe = recipeById(activeId);
  const filters = { query, tags: selectedTags, category, favoritesOnly, favorites, maxMinutes };
  const filtered = filterRecipes(RECIPES, filters);
  // Everything but the category, so each tab can say how many it would show.
  const categoryPool = filterRecipes(RECIPES, { ...filters, category: 'All' });
  const filtering = !!query.trim() || selectedTags.length > 0 || favoritesOnly || category !== 'All' || maxMinutes > 0;
  const clearFilters = () => { setQuery(''); setSelectedTags([]); setFavoritesOnly(false); setCategory('All'); setMaxMinutes(0); };
  const savedCount = Object.values(favorites).filter(Boolean).length;
  React.useEffect(() => {
    if (view !== 'home') return;
    const keep = { query, tags: selectedTags, category, favoritesOnly, maxMinutes };
    history.replaceState({ ...(history.state || {}), filters: keep }, '');
  }, [view, query, selectedTags, category, favoritesOnly, maxMinutes]);

  const toggleTag = (t) => setSelectedTags(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t]);
  const toggleFav = (id) => setFavorites(f => ({ ...f, [id]: !f[id] }));
  const setIn = (setter, key, value) => setter(c => ({ ...c, [activeId]: { ...(c[activeId] || {}), [key]: value } }));

  // ── Navigation: the address bar is the source of truth ──
  const sync = () => { const id = recipeIdFromLocation(); setActiveId(id); setView(viewFor(id)); };
  // Every move forward saves the scroll position in the entry being left, so Back returns to it.
  const go = (state, id) => {
    rememberScroll();
    history.pushState(state, '', recipePath(id));
    pendingScroll.current = 0;
    sync();
  };
  const openRecipe = (id) => go({ fromBook: view === 'home' }, id);
  const goHome = () => {
    // Came from the book: step back to it, so its scroll position and filters are as they were left.
    if (history.state && history.state.fromBook) { history.back(); return; }
    go(null, null);
  };
  const startCook = () => go({ cook: true }, activeId);
  const exitCook = () => history.back();

  React.useEffect(() => {
    history.scrollRestoration = 'manual';
    // Normalise ?r=<id>, unknown ids and /index.html to the clean path.
    history.replaceState(history.state, '', recipePath(recipeIdFromLocation()));
    const onPop = () => { pendingScroll.current = (history.state && history.state.scroll) || 0; sync(); };
    window.addEventListener('popstate', onPop);
    // Leaving the cookbook for another page: keep the spot for when Back brings the reader here.
    window.addEventListener('pagehide', rememberScroll);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('pagehide', rememberScroll); };
  }, []);
  // A layout effect runs after the new view is in the DOM and before it is painted, so the
  // reader never sees the wrong spot. (A requestAnimationFrame here was skipped after Back.)
  React.useLayoutEffect(() => {
    const y = pendingScroll.current;
    window.scrollTo(0, y);
    // After an in-app move to a recipe, start keyboard and screen-reader focus at its title.
    if (routed.current && view === 'recipe' && y === 0) document.querySelector('.rustic-recipe-title')?.focus({ preventScroll: true });
    routed.current = true;
  }, [view, activeId]);
  React.useEffect(() => {
    document.title = activeRecipe ? `${activeRecipe.title} · ${BOOK_TITLE}` : BOOK_TITLE;
  }, [activeRecipe]);

  const servings = activeRecipe ? (servingsMap[activeRecipe.id] ?? activeRecipe.baseServings) : 0;
  const ingChecks = (activeRecipe && checkedIng[activeRecipe.id]) || {};
  const stepChecks = (activeRecipe && checkedSteps[activeRecipe.id]) || {};
  const toggleIng = (i) => setIn(setCheckedIng, i, !ingChecks[i]);
  const resetChecks = () => {
    setCheckedIng(c => ({ ...c, [activeId]: {} }));
    setCheckedSteps(c => ({ ...c, [activeId]: {} }));
  };

  return (
    <div className={'rustic' + (hearth ? ' hearth' : '')} style={{ minHeight: '100%', width: '100%' }}>
      {view !== 'cook' && (
        <nav className="rustic-sitebar no-print" aria-label="Chase's House">
          <a href="/">← Chase's House</a>
          <div className="rustic-sitebar-right">
            <a href={recipePath(null)} aria-current={view === 'home' ? 'page' : undefined}
              onClick={(e) => { if (!isPlainClick(e)) return; e.preventDefault(); if (view !== 'home') goHome(); }}>
              The Family Cookbook
            </a>
            <button className="rustic-theme" aria-pressed={hearth} onClick={() => setTheme(hearth ? 'paper' : 'hearth')}
              title={hearth ? 'Switch to the light paper theme' : 'Switch to the dark hearth theme'}>
              {hearth ? 'light' : 'dark'}
            </button>
          </div>
        </nav>
      )}
      {view === 'home' && (
        <RusticHome
          query={query} setQuery={setQuery}
          selectedTags={selectedTags} toggleTag={toggleTag} clearTags={() => setSelectedTags([])}
          category={category} setCategory={setCategory} categoryPool={categoryPool}
          favoritesOnly={favoritesOnly} setFavoritesOnly={setFavoritesOnly} savedCount={savedCount}
          maxMinutes={maxMinutes} setMaxMinutes={setMaxMinutes}
          filtersOpen={filtersOpen} setFiltersOpen={setFiltersOpen}
          openMenus={openMenus} setOpenMenus={setOpenMenus}
          filtering={filtering} clearFilters={clearFilters}
          recipes={filtered}
          favorites={favorites} toggleFav={toggleFav}
          onOpen={openRecipe}
        />
      )}
      {view === 'recipe' && activeRecipe && (
        <RusticRecipe
          recipe={activeRecipe}
          onBack={goHome}
          onCook={startCook}
          onOpen={openRecipe}
          favorite={!!favorites[activeRecipe.id]}
          toggleFav={() => toggleFav(activeRecipe.id)}
          servings={servings}
          setServings={(n) => setServingsMap(m => ({ ...m, [activeRecipe.id]: n }))}
          note={notes[activeRecipe.id] || ''}
          setNote={(v) => setNotes(n => ({ ...n, [activeRecipe.id]: v }))}
          checkedIng={ingChecks} checkedSteps={stepChecks} toggleIng={toggleIng}
          resetChecks={resetChecks}
        />
      )}
      {view === 'cook' && activeRecipe && (
        <RusticCookMode
          recipe={activeRecipe}
          onBack={exitCook}
          servings={servings}
          checkedSteps={stepChecks}
          setStep={(i, done) => setIn(setCheckedSteps, i, done)}
          checkedIng={ingChecks} toggleIng={toggleIng}
          resetChecks={resetChecks}
        />
      )}
    </div>
  );
}

// ─── Home / Browse ───────────────────────────────────────────
// Total-time choices for the time filter; 0 means any time.
const TIME_LIMITS = [[0, 'any time'], [30, 'under 30 min'], [60, 'under 1 hr'], [120, 'under 2 hr']];

function RusticHome({ query, setQuery, selectedTags, toggleTag, clearTags, category, setCategory, categoryPool, favoritesOnly, setFavoritesOnly, savedCount, maxMinutes, setMaxMinutes, filtersOpen, setFiltersOpen, openMenus, setOpenMenus, filtering, clearFilters, recipes, favorites, toggleFav, onOpen }) {
  const grouped = groupByCategory(recipes);
  // Chip counts answer "how many would I get", so they follow the search and the other filters.
  const counts = tagCounts(recipes);
  const tags = ALL_TAGS.filter(t => counts[t] || selectedTags.includes(t));
  const perCategory = {};
  for (const r of categoryPool) perCategory[r.category] = (perCategory[r.category] || 0) + 1;
  const tabs = ['All', ...CATEGORIES.filter(c => RECIPES.some(r => r.category === c))];

  return (
    <main className="rustic-fade rustic-page">
      {/* Masthead */}
      <header style={{ borderBottom: '1.5px solid var(--ink)', paddingBottom: 16, marginBottom: 20 }}>
        <div className="rustic-masthead-eyebrow" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>Est. 2026 · Vol. I</div>
          <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>"Hello my friends —"</div>
        </div>
        <h1 className="display rustic-masthead-title">
          The Family Cookbook
        </h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8 }}>
          <div className="script" style={{ fontSize: 26, color: 'var(--terracotta)' }}>
            recipes worth keeping
          </div>
          <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>{RECIPES.length} recipes</div>
        </div>
      </header>

      {/* Search, ingredient filter and saved-only on one row */}
      <div className="rustic-toolbar">
        <div className="rustic-search">
          {RIcon.search()}
          <input className="rustic-input" style={{ borderBottom: 'none' }} type="text" enterKeyHint="search"
            aria-label="Search recipes, ingredients and notes"
            placeholder="Search recipes, ingredients, notes…"
            value={query} onChange={e => setQuery(e.target.value)} />
          {query && <button className="rustic-clear" onClick={() => setQuery('')}>clear</button>}
        </div>
        <button className={'rustic-chip' + (selectedTags.length ? ' active' : '')}
          aria-expanded={filtersOpen} aria-controls="rustic-filters" onClick={() => setFiltersOpen(v => !v)}>
          ingredients{selectedTags.length ? ` · ${selectedTags.length}` : ''} {filtersOpen ? '▴' : '▾'}
        </button>
        <button className="rustic-chip" aria-pressed={favoritesOnly}
          style={{ borderColor: favoritesOnly ? 'var(--burgundy)' : undefined, color: favoritesOnly ? 'var(--burgundy)' : undefined }}
          onClick={() => setFavoritesOnly(v => !v)}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {RIcon.heart(favoritesOnly)} saved{savedCount ? ` · ${savedCount}` : ''}
          </span>
        </button>
        <label className={'rustic-chip rustic-time' + (maxMinutes ? ' active' : '')}>
          <span className="rustic-visually-hidden">Total time</span>
          {RIcon.clock()}
          <select value={maxMinutes} onChange={e => setMaxMinutes(+e.target.value)}>
            {TIME_LIMITS.map(([m, label]) => <option key={m} value={m}>{label}</option>)}
          </select>
        </label>
      </div>

      {/* Ingredient filters — closed until asked for, so the recipes start near the top */}
      {filtersOpen && (
        <div id="rustic-filters" className="rustic-filters">
          <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '0 16px', marginBottom: 12 }}>
            <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>Recipes with all of these</div>
            {selectedTags.length > 0 && <button className="rustic-clear" onClick={clearTags}>clear ingredients</button>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {tags.map(t => (
              <button key={t} className={'rustic-chip' + (selectedTags.includes(t) ? ' active' : '')}
                aria-pressed={selectedTags.includes(t)} onClick={() => toggleTag(t)}>
                {t}<span className="count">{counts[t] || 0}</span>
              </button>
            ))}
          </div>
          <button className="rustic-btn ghost" style={{ marginTop: 14 }} onClick={() => setFiltersOpen(false)}>
            show {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
          </button>
        </div>
      )}

      {/* Category tabs */}
      <div className="rustic-tabs" role="group" aria-label="Category">
        {tabs.map(c => (
          <button key={c} className={'rustic-tab' + (category === c ? ' active' : '')} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}<span className="count">{c === 'All' ? categoryPool.length : (perCategory[c] || 0)}</span>
          </button>
        ))}
      </div>

      {filtering && (
        <div className="rustic-result-line" aria-live="polite">
          <span>Showing {recipes.length} of {RECIPES.length} recipes</span>
          <button className="rustic-clear" onClick={clearFilters}>clear all filters</button>
        </div>
      )}

      {/* Menus — dishes that go on the table together */}
      {!filtering && MENUS.map(m => (
        <details key={m.id} className="rustic-menu" open={!!openMenus[m.id]}
          onToggle={(e) => { const open = e.currentTarget.open; setOpenMenus(o => ({ ...o, [m.id]: open })); }}>
          <summary style={{ cursor: 'pointer' }}>
            <span className="smallcaps" style={{ color: 'var(--terracotta)', marginRight: 12 }}>Menu</span>
            <span className="display" style={{ fontSize: 24, fontStyle: 'italic' }}>{m.title}</span>
            <span style={{ marginLeft: 10, fontSize: 14, color: 'var(--ink-soft)', whiteSpace: 'nowrap' }}>{m.courses.reduce((n, c) => n + c.ids.length, 0)} recipes</span>
          </summary>
          <p style={{ margin: '10px 0 0', fontSize: 15, fontStyle: 'italic', color: 'var(--ink-soft)' }}>{m.blurb}</p>
          <RusticMenuCourses menu={m} onOpen={onOpen} />
        </details>
      ))}

      {/* Results */}
      {recipes.length === 0 ? (
        <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--ink-soft)', fontStyle: 'italic' }}>
          <div className="script" style={{ fontSize: 32, color: 'var(--terracotta)', marginBottom: 8 }}>hmm…</div>
          <p style={{ margin: '0 0 16px' }}>Nothing matches that.</p>
          <button className="rustic-btn ghost" onClick={clearFilters}>clear all filters</button>
        </div>
      ) : grouped.map(({ category: cat, recipes: items }) => (
        <section key={cat} style={{ marginBottom: 56 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 20 }}>
            <h2 className="display" style={{ fontSize: 42, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>{cat}</h2>
            <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>{items.length}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 36 }}>
            {items.map(r => (
              <RusticCard key={r.id} recipe={r} favorite={!!favorites[r.id]} onFav={(e) => { e.stopPropagation(); toggleFav(r.id); }} onOpen={() => onOpen(r.id)} />
            ))}
          </div>
        </section>
      ))}

      <footer style={{ marginTop: 80, textAlign: 'center', color: 'var(--ink-mute)', fontSize: 13 }}>
        <div className="rustic-divider" style={{ marginBottom: 18 }}>
          <span className="script" style={{ fontSize: 22, color: 'var(--terracotta)' }}>bon appétit, my friends</span>
        </div>
        <div className="smallcaps">A family cookbook · made with butter and patience</div>
      </footer>
    </main>
  );
}

// Background style for a recipe photo; empty when the recipe has none yet.
function photoStyle(recipe) {
  return recipe.photo ? { backgroundImage: `url(${recipe.photo})` } : undefined;
}

// A menu's recipes by course, as links. `currentId` marks the page being read.
function RusticMenuCourses({ menu, currentId, onOpen }) {
  return (
    <div className="rustic-menu-courses">
      {menu.courses.map(course => (
        <div key={course.label}>
          <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>{course.label}</div>
          {course.ids.map(recipeById).filter(Boolean).map(r => (
            <div key={r.id}>
              <a className="rustic-link" href={recipePath(r.id)} aria-current={r.id === currentId ? 'page' : undefined}
                onClick={(e) => { if (!isPlainClick(e)) return; e.preventDefault(); if (r.id !== currentId) onOpen(r.id); }}>
                {r.title}
              </a>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function RusticCard({ recipe, favorite, onFav, onOpen }) {
  return (
    <article className="rustic-card" onClick={onOpen}>
      <div className={'thumb' + (recipe.photo ? '' : ' rustic-no-photo')} style={photoStyle(recipe)}>
        {!recipe.photo && recipe.title}
      </div>
      <div style={{ padding: '14px 4px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <h3 className="display" style={{ fontSize: 25, lineHeight: 1.1, margin: '0 0 6px', fontWeight: 500 }}>
            {/* A real link, so the card works from the keyboard and "copy link" / "open in new tab" do too.
                A plain click bubbles to the card; a modified click is left to the browser. */}
            <a className="rustic-card-link" href={recipePath(recipe.id)} onClick={(e) => {
              if (isPlainClick(e)) e.preventDefault(); else e.stopPropagation();
            }}>{recipe.title}</a>
          </h3>
          <button className="rustic-fav" onClick={onFav} aria-label={favorite ? `Remove ${recipe.title} from saved` : `Save ${recipe.title}`} aria-pressed={favorite} style={{ color: favorite ? 'var(--burgundy)' : 'var(--ink-mute)', marginTop: 5 }}>
            {RIcon.heart(favorite)}
          </button>
        </div>
        <div style={{ fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1.45, marginBottom: 10, textWrap: 'pretty' }}>
          {recipe.blurb}
        </div>
        <div className="rustic-card-meta">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>{RIcon.clock()} {formatMinutes(recipe.prepMin + recipe.cookMin)}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>{RIcon.users()} serves {recipe.baseServings}</span>
          {recipe.original && <span style={{ fontStyle: 'italic' }}>original page</span>}
        </div>
      </div>
    </article>
  );
}

// ─── Ingredient list — each row is one big checkbox ──────────
// Shared by the recipe page and cook mode, so a check made in one shows in the other.
function RusticIngredientList({ recipe, servings, checked, toggle }) {
  return (
    <ul className="rustic-ingredients" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {recipe.ingredients.map((ing, i) => {
        const amount = quantityText(ing, servings, recipe.baseServings);
        return (
          <li key={i} style={{ borderBottom: '1px dotted var(--line-soft)' }}>
            <label className="rustic-ing">
              <input type="checkbox" className="no-print" checked={!!checked[i]} onChange={() => toggle(i)} />
              <span className={'rustic-checkbox no-print' + (checked[i] ? ' checked' : '')} aria-hidden="true">{checked[i] && RIcon.check()}</span>
              <span className="rustic-ing-text">
                {amount && <span className="rustic-ing-amount">{amount}</span>}
                {ing.name}
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

// ─── Thermometer guide — pull/final temperatures for a roast ──
function RusticTempGuide({ guide }) {
  return (
    <div className="rustic-panel">
      <h3 className="display" style={{ fontSize: 24, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>Thermometer guide</h3>
      <p style={{ fontSize: 15, lineHeight: 1.5, color: 'var(--ink-soft)', margin: '8px 0 0' }}>{guide.intro}</p>
      <table className="rustic-temp-table">
        <thead><tr><th scope="col">Doneness</th><th scope="col">Pull from oven</th><th scope="col">After resting</th></tr></thead>
        <tbody>
          {guide.rows.map(r => <tr key={r.doneness}><th scope="row">{r.doneness}</th><td>{r.pull}</td><td>{r.final}</td></tr>)}
        </tbody>
      </table>
      {guide.footnote && <p style={{ fontSize: 14, lineHeight: 1.5, fontStyle: 'italic', color: 'var(--ink-soft)', margin: '12px 0 0' }}>{guide.footnote}</p>}
    </div>
  );
}

// ─── Cook log — a fill-in card per cook, saved in the browser ─
// `log.seed` entries come with the recipe and are read-only; the rest are
// the reader's own. Prints as the seed entries plus one blank card.
function RusticCookLog({ recipeId, log }) {
  const [logs, setLogs] = useLocalState('rustic:cookLog', {});
  const mine = logs[recipeId] || [];
  const setMine = (next) => setLogs(l => ({ ...l, [recipeId]: next }));
  const update = (n, key, value) => setMine(mine.map((e, j) => j === n ? { ...e, [key]: value } : e));

  const card = (entry, onChange) => (
    <div className="rustic-log-grid">
      {log.fields.map(f => onChange ? (
        <label key={f.key} className={'rustic-log-field' + (f.wide ? ' wide' : '')}>
          <span className="rustic-log-label">{f.label}</span>
          <input value={entry[f.key] || ''} placeholder={f.placeholder} onChange={e => onChange(f.key, e.target.value)} />
        </label>
      ) : (
        <div key={f.key} className={'rustic-log-field' + (f.wide ? ' wide' : '')}>
          <span className="rustic-log-label">{f.label}</span>
          <div className="rustic-log-value">{entry[f.key] || ''}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="rustic-panel">
      <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '0 12px', marginBottom: 12 }}>
        <h3 className="display" style={{ fontSize: 24, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>{log.title}</h3>
        <span className="script" style={{ fontSize: 18, color: 'var(--ink-soft)' }}>— {log.hint}</span>
      </div>
      {(log.seed || []).map((e, n) => <div key={'seed' + n} className="rustic-log-entry">{card(e)}</div>)}
      {mine.map((e, n) => (
        <div key={n} className="rustic-log-entry">
          <div className="no-print">{card(e, (key, value) => update(n, key, value))}</div>
          <div className="rustic-print-only">{card(e)}</div>
          <button className="rustic-btn ghost no-print" style={{ marginTop: 12 }} onClick={() => setMine(mine.filter((_, j) => j !== n))}>remove</button>
        </div>
      ))}
      <div className="rustic-log-entry rustic-print-only">{card({})}</div>
      <button className="rustic-btn terra no-print" style={{ marginTop: 6 }} onClick={() => setMine([...mine, {}])}>+ add a cook</button>
      <p className="rustic-local-note no-print">Your entries are kept in this browser, on this device only.</p>
    </div>
  );
}

// ─── Share — the phone's share sheet, or copy the link ───────
function RusticShareButton({ recipe }) {
  const [status, setStatus] = React.useState('share');
  const [manual, setManual] = React.useState(false);
  const url = location.origin + recipePath(recipe.id);
  const share = async () => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    try {
      if (touch && navigator.share) { await navigator.share({ title: recipe.title, text: recipe.blurb, url }); return; }
      await navigator.clipboard.writeText(url);
      setStatus('link copied');
      setTimeout(() => setStatus('share'), 2500);
    } catch (e) {
      // Closing the share sheet is not a failure; anything else is, so hand over the link to copy by hand.
      if (!e || e.name !== 'AbortError') setManual(true);
    }
  };
  return (
    <>
      <button className="rustic-btn ghost" onClick={share} title="Share or copy a link to this recipe" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {RIcon.share()} <span aria-live="polite">{status}</span>
      </button>
      {manual && (
        <div className="rustic-share-fallback">
          <label htmlFor="rustic-share-url" className="smallcaps" style={{ color: 'var(--ink-mute)' }}>Copy this link</label>
          <input id="rustic-share-url" className="rustic-input" readOnly value={url} autoFocus onFocus={e => e.target.select()} />
          <button className="rustic-clear" onClick={() => setManual(false)}>done</button>
        </div>
      )}
    </>
  );
}

// ─── Recipe detail ───────────────────────────────────────────
function RusticRecipe({ recipe, onBack, onCook, onOpen, favorite, toggleFav, servings, setServings, note, setNote, checkedIng, checkedSteps, toggleIng, resetChecks }) {
  const bump = (d) => setServings(Math.max(1, servings + d));
  const stepsDone = recipe.steps.filter((_, i) => checkedSteps[i]).length;
  const resumeAt = recipe.steps.findIndex((_, i) => !checkedSteps[i]);
  const inProgress = stepsDone > 0 && resumeAt >= 0;
  const showOriginal = (e) => {
    e.preventDefault();
    const d = document.getElementById('rustic-original');
    if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  const scaled = servings !== recipe.baseServings;
  const anyChecked = Object.values(checkedIng).some(Boolean);
  return (
    <main className="rustic-fade rustic-page rustic-recipe-page">
      {/* Back + actions */}
      <div className="no-print rustic-actions">
        <button onClick={onBack} className="rustic-btn ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {RIcon.back()} back to book
        </button>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <RusticShareButton recipe={recipe} />
          <button className="rustic-btn ghost" onClick={() => window.print()} title="Print a clean, ink-friendly copy of this recipe" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            {RIcon.print()} print
          </button>
          <button className="rustic-btn ghost" onClick={toggleFav} aria-pressed={favorite} title="Saved recipes are kept in this browser, on this device only" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: favorite ? 'var(--burgundy)' : undefined, boxShadow: favorite ? 'inset 0 0 0 1.5px var(--burgundy)' : undefined }}>
            {RIcon.heart(favorite)} {favorite ? 'saved' : 'save'}
          </button>
        </div>
      </div>

      {/* Title, the facts a cook asks first, and the way into cook mode */}
      <header style={{ marginBottom: 32 }}>
        <div className="smallcaps" style={{ color: 'var(--terracotta)', marginBottom: 12 }}>{recipe.category} · {recipe.cuisine}</div>
        <h1 className="display rustic-recipe-title" tabIndex={-1}>{recipe.title}</h1>
        <p style={{ fontSize: 18, color: 'var(--ink-soft)', fontStyle: 'italic', margin: '0 0 20px', maxWidth: 640, lineHeight: 1.5, textWrap: 'pretty' }}>{recipe.blurb}</p>

        <div style={{ display: 'flex', gap: '8px 24px', fontSize: 15, color: 'var(--ink-soft)', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ flexBasis: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 14px' }}>
            <span className="script" style={{ fontSize: 22, color: 'var(--terracotta)' }}>— from {recipe.author}</span>
            {recipe.original && <a className="rustic-link no-print" href="#rustic-original" onClick={showOriginal}>see the original page</a>}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {RIcon.clock()} prep {formatMinutes(recipe.prepMin)}{recipe.cookMin > 0 && ` · cook ${formatMinutes(recipe.cookMin)}`}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>{RIcon.users()} serves {servings}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>{RIcon.spoon()} {recipe.difficulty}</span>
        </div>

        <button className="rustic-btn terra no-print" onClick={onCook} style={{ marginTop: 24, minHeight: 52, padding: '0 28px', fontSize: 15 }}>
          {inProgress ? `Resume cooking · step ${resumeAt + 1} of ${recipe.steps.length}` : 'Start cooking'} →
        </button>
      </header>

      {/* Hero photo */}
      {recipe.photo && <div className="rustic-hero no-print" style={photoStyle(recipe)} />}

      {/* Main content */}
      <div className="rustic-recipe-grid">
        {/* Ingredients column */}
        <aside>
          <div className="rustic-sticky">
            <div className="rustic-section-head">
              <h2 className="display" style={{ fontSize: 30, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>Ingredients</h2>
              <span className="rustic-print-only smallcaps" style={{ color: 'var(--ink-mute)' }}>Serves {servings}</span>
            </div>
            <div className="no-print" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 18, padding: '12px 0', borderTop: '1px solid var(--line-soft)', borderBottom: '1px solid var(--line-soft)' }}>
              <span className="smallcaps" style={{ color: 'var(--ink-mute)' }}>Servings</span>
              <div className="rustic-stepper">
                <button onClick={() => bump(-1)} disabled={servings <= 1} aria-label="Fewer servings">–</button>
                <div className="val" aria-live="polite" aria-label={`${servings} servings`}>{servings}</div>
                <button onClick={() => bump(1)} aria-label="More servings">+</button>
              </div>
              {anyChecked && <button className="rustic-clear" onClick={resetChecks}>clear checks</button>}
            </div>
            {scaled && (
              <p className="rustic-scale-note">
                Amounts are scaled from the original {recipe.baseServings} servings. Cooking times, pan sizes and any amounts written into the text are not.{' '}
                <button className="rustic-clear no-print" style={{ padding: 0 }} onClick={() => setServings(recipe.baseServings)}>back to {recipe.baseServings}</button>
              </p>
            )}

            <RusticIngredientList recipe={recipe} servings={servings} checked={checkedIng} toggle={toggleIng} />
          </div>
        </aside>

        {/* Steps + notes column */}
        <section>
          <div className="rustic-section-head">
            <h2 className="display" style={{ fontSize: 30, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>Directions</h2>
          </div>

          <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {recipe.steps.map((step, i) => {
              const chunks = renderStepText(step.text, recipe, servings);
              return (
                <li key={i} className="rustic-step" style={{ borderBottom: i < recipe.steps.length - 1 ? '1px solid var(--line-soft)' : 'none' }}>
                  <div className="display rustic-step-num" style={{ color: 'var(--terracotta)', lineHeight: 1, fontStyle: 'italic', fontWeight: 400 }}>{i + 1}</div>
                  <div>
                    <div className="smallcaps" style={{ color: 'var(--ink-mute)', marginBottom: 6 }}>{step.title}</div>
                    <p style={{ fontSize: 18, lineHeight: 1.6, margin: 0, color: 'var(--ink)', textWrap: 'pretty' }}>
                      {chunks.map((c, j) => c.type === 'ing'
                        ? <span key={j} style={{ color: 'var(--terracotta-deep)', fontWeight: 500, fontStyle: 'italic' }}>{c.value}</span>
                        : <span key={j}>{c.value}</span>
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* The guide sits right under the directions that refer to it */}
          {recipe.tempGuide && <RusticTempGuide guide={recipe.tempGuide} />}

          {recipe.notes && (
            <div className="rustic-chef-note" style={{ marginTop: 36, padding: '20px 24px', background: 'var(--paper-deep)', borderLeft: '3px solid var(--terracotta)', fontStyle: 'italic', fontSize: 16, lineHeight: 1.55, color: 'var(--ink-soft)' }}>
              <div className="smallcaps" style={{ color: 'var(--terracotta-deep)', marginBottom: 8, fontStyle: 'normal' }}>Chef's note</div>
              {recipe.notes}
            </div>
          )}

          {recipe.cookLog && <RusticCookLog recipeId={recipe.id} log={recipe.cookLog} />}

          {/* What goes on the table with this */}
          {menusWith(recipe.id).map(m => (
            <div key={m.id} className="rustic-panel no-print">
              <h3 className="display" style={{ fontSize: 24, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>Part of the {m.title}</h3>
              <RusticMenuCourses menu={m} currentId={recipe.id} onOpen={onOpen} />
            </div>
          ))}

          {recipe.original && (
            <details id="rustic-original" className="rustic-ref no-print" style={{ marginTop: 36 }}>
              <summary>See the original page</summary>
              <figure className="rustic-ref-body" style={{ margin: 0 }}>
                <a href={recipe.original} target="_blank" rel="noopener">
                  <img src={recipe.original} alt={recipe.originalCaption || `The original handwritten recipe from ${recipe.author}`} loading="lazy" style={{ display: 'block', width: '100%', height: 'auto', boxShadow: '0 4px 24px rgba(60,40,20,0.15), inset 0 0 0 1px rgba(0,0,0,0.04)' }} />
                </a>
                <figcaption className="script" style={{ marginTop: 10, fontSize: 18, color: 'var(--ink-soft)', textAlign: 'center' }}>{recipe.originalCaption || `The original — in ${recipe.author}'s hand`}
                  <span style={{ display: 'block', fontFamily: 'Lora, Georgia, serif', fontSize: 14, fontStyle: 'italic', marginTop: 4 }}>tap the page to open it full size</span>
                </figcaption>
              </figure>
            </details>
          )}

          {/* Personal notes */}
          <div className={note ? '' : 'no-print'} style={{ marginTop: 36 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '0 12px', marginBottom: 8 }}>
              <h3 className="display" style={{ fontSize: 24, margin: 0, fontWeight: 500, fontStyle: 'italic' }}>My notes</h3>
              <span className="script" style={{ fontSize: 18, color: 'var(--ink-soft)' }}>— what happened when you made it</span>
            </div>
            <textarea
              className="rustic-note no-print"
              aria-label="My notes on this recipe"
              placeholder="e.g. 3lb roast, 90 min at 325°, added extra garlic — perfect."
              value={note}
              onChange={e => setNote(e.target.value)}
            />
            <p className="rustic-local-note no-print">Notes are kept in this browser, on this device only.</p>
            <div className="rustic-print-only" style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.5 }}>{note}</div>
          </div>
        </section>
      </div>
    </main>
  );
}

// ─── Cook Mode — big type, step-by-step ──────────────────────
function RusticCookMode({ recipe, onBack, servings, checkedSteps, setStep, checkedIng, toggleIng, resetChecks }) {
  const last = recipe.steps.length - 1;
  // Open where the cook left off: the first step not yet marked done.
  const [current, setCurrent] = React.useState(() => {
    const firstOpen = recipe.steps.findIndex((_, i) => !checkedSteps[i]);
    return firstOpen < 0 ? 0 : firstOpen;
  });
  const step = recipe.steps[current];
  const chunks = renderStepText(step.text, recipe, servings);
  const done = !!checkedSteps[current];
  const anyChecked = Object.values(checkedSteps).some(Boolean) || Object.values(checkedIng).some(Boolean);

  const go = (i) => setCurrent(Math.max(0, Math.min(last, i)));
  // Moving forward marks the step done and never un-marks it; moving back changes nothing.
  const next = () => { setStep(current, true); go(current + 1); };
  // Finishing ends this cook: clear its checks so the next one starts at step 1.
  const finish = () => { resetChecks(); onBack(); };
  const [confirmReset, setConfirmReset] = React.useState(false);

  // Keep the screen awake while cook mode is open. The browser drops the lock
  // whenever the tab is hidden, so ask again each time it comes back.
  React.useEffect(() => {
    let wakeLock;
    const acquire = async () => {
      try { if ('wakeLock' in navigator && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen'); } catch {}
    };
    acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      document.removeEventListener('visibilitychange', acquire);
      try { wakeLock && wakeLock.release(); } catch {}
    };
  }, []);

  // Arrow keys move between steps (not while typing in a field).
  React.useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') setCurrent(c => Math.min(last, c + 1));
      if (e.key === 'ArrowLeft') setCurrent(c => Math.max(0, c - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [last]);

  React.useEffect(() => { window.scrollTo(0, 0); }, [current]);

  return (
    <div className="rustic-fade rustic-cook-screen">
      <header className="rustic-cook-bar" style={{ borderBottom: '1.5px solid var(--ink)' }}>
        <button onClick={onBack} className="rustic-btn ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {RIcon.back()} back to recipe
        </button>
        <div className="smallcaps" style={{ color: 'var(--ink-mute)' }}>
          {recipe.title} · serves {servings}
        </div>
      </header>

      {/* Progress bar — chunky, hand-drawn */}
      <div className="rustic-cook-progress">
        <div style={{ display: 'flex', gap: 6 }}>
          {recipe.steps.map((_, i) => (
            <button key={i} className="rustic-cook-dot" onClick={() => go(i)} style={{
              background: checkedSteps[i] ? 'var(--terracotta)' : (i === current ? 'var(--ink)' : 'transparent'),
            }} aria-label={`step ${i + 1}${checkedSteps[i] ? ', done' : ''}`} aria-current={i === current ? 'step' : undefined} />
          ))}
        </div>
      </div>

      <main className="rustic-cook-main">
        {/* The step */}
        <div aria-live="polite">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 10 }}>
            <div className="display rustic-cook-num" style={{ color: 'var(--terracotta)', lineHeight: 1, fontStyle: 'italic' }}>{current + 1}</div>
            <div style={{ fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-soft)', fontWeight: 600 }}>step {current + 1} of {recipe.steps.length}</div>
          </div>
          <h1 className="display rustic-cook-title" style={{ lineHeight: 1.05, margin: '0 0 20px', fontWeight: 500, textWrap: 'balance' }}>{step.title}</h1>
          <p className="rustic-cook-text" style={{ lineHeight: 1.5, color: 'var(--ink)', maxWidth: 820, margin: 0, textWrap: 'pretty' }}>
            {chunks.map((c, j) => c.type === 'ing'
              ? <span key={j} style={{ color: 'var(--terracotta-deep)', fontWeight: 500, background: 'rgba(163,65,30,0.08)', padding: '0 4px', borderRadius: 2 }}>{c.value}</span>
              : <span key={j}>{c.value}</span>
            )}
          </p>
        </div>

        <button onClick={() => setStep(current, !done)} aria-pressed={done} style={{
          marginTop: 32, display: 'inline-flex', alignItems: 'center', gap: 12, minHeight: 52,
          fontFamily: 'inherit', border: 'none', cursor: 'pointer', padding: '12px 22px',
          background: done ? 'var(--olive)' : 'transparent',
          color: done ? 'var(--paper)' : 'var(--ink)',
          boxShadow: done ? 'none' : 'inset 0 0 0 1.5px var(--ink)',
          fontSize: 15, letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 600, borderRadius: 2,
        }}>
          <span className={'rustic-checkbox ' + (done ? 'checked' : '')} style={{ background: done ? 'var(--paper)' : 'transparent', borderColor: done ? 'var(--paper)' : 'var(--ink)', color: done ? 'var(--olive)' : 'transparent' }}>
            {done && RIcon.check()}
          </span>
          {done ? 'done' : 'mark done'}
        </button>

        {/* Everything a step can send you looking for, without leaving cook mode */}
        <div style={{ marginTop: 40 }}>
          <details className="rustic-ref">
            <summary>Ingredients</summary>
            <div className="rustic-ref-body"><RusticIngredientList recipe={recipe} servings={servings} checked={checkedIng} toggle={toggleIng} /></div>
          </details>
          {recipe.tempGuide && (
            <details className="rustic-ref">
              <summary>Thermometer guide</summary>
              <div className="rustic-ref-body"><RusticTempGuide guide={recipe.tempGuide} /></div>
            </details>
          )}
          {recipe.notes && (
            <details className="rustic-ref">
              <summary>Chef's note</summary>
              <p className="rustic-ref-body" style={{ margin: 0, fontSize: 17, lineHeight: 1.55, fontStyle: 'italic', color: 'var(--ink-soft)' }}>{recipe.notes}</p>
            </details>
          )}
        </div>
        {anyChecked && (
          <button className="rustic-clear" style={{ marginTop: 16 }} onClick={() => {
            if (!confirmReset) { setConfirmReset(true); setTimeout(() => setConfirmReset(false), 4000); return; }
            resetChecks(); setCurrent(0); setConfirmReset(false);
          }}>
            {confirmReset ? 'tap again to clear every check' : 'start over — clear every check'}
          </button>
        )}
      </main>

      {/* Footer nav — stays on screen however long the step is */}
      <footer className="rustic-cook-bar rustic-cook-footer">
        <button className="rustic-btn ghost" disabled={current === 0} onClick={() => go(current - 1)} style={{ opacity: current === 0 ? 0.4 : 1 }}>← previous</button>
        {current < last ? (
          <button className="rustic-btn terra" onClick={next}>done · next →</button>
        ) : (
          <button className="rustic-btn finish" onClick={finish}>finish · you did it ✓</button>
        )}
      </footer>
    </div>
  );
}

window.RusticApp = RusticApp;
})();
