// Shared recipe logic — scaling, search, filtering, and small UI helpers.
// Exposed on `window` so both design directions can use them.

// ─── Amount formatting ────────────────────────────────────────
// Pretty fraction display: 0.5 → "½", 1.25 → "1¼", 0.333 → "⅓".
// Falls back to single-decimal rounding for non-canonical fractions.
const FRACTIONS = [
  [1/8, '⅛'], [1/4, '¼'], [1/3, '⅓'],
  [3/8, '⅜'], [1/2, '½'], [5/8, '⅝'], [2/3, '⅔'],
  [3/4, '¾'], [7/8, '⅞'],
];
// Sixths are left out on purpose: nobody measures ⅙ tsp, and scaled amounts
// that land near one read better as a decimal.

function formatAmount(n) {
  if (n == null || isNaN(n)) return '';
  if (n === 0) return '0';
  const whole = Math.floor(n);
  const frac = n - whole;
  if (frac < 0.02) return String(whole);
  // try to match a known unicode fraction within 0.02
  let best = null, bestDist = 0.04;
  for (const [val, glyph] of FRACTIONS) {
    const d = Math.abs(frac - val);
    if (d < bestDist) { best = glyph; bestDist = d; }
  }
  if (best) return whole > 0 ? `${whole}${best}` : best;
  // no good fraction match — use up to 2 decimals, trim zeros
  const rounded = Math.round(n * 100) / 100;
  return String(rounded);
}

// Minutes as a cook reads them: 45 → "45 min", 90 → "1 hr 30 min", 480 → "8 hr".
function formatMinutes(min) {
  if (min < 60) return `${min} min`;
  const rest = min % 60;
  return `${Math.floor(min / 60)} hr` + (rest ? ` ${rest} min` : '');
}

// Scale a recipe's ingredients to a target serving count.
function scaledIngredient(ing, servings, baseServings) {
  const factor = servings / baseServings;
  return { ...ing, amount: ing.amount * factor };
}

// Count units take an "s" above one ("2 cups", "3 cloves"); abbreviations and
// sizes do not ("2 tbsp", "2 lb", "2 medium"). Only the unit's last word changes,
// so "28 oz can" becomes "28 oz cans".
const PLURAL_UNITS = { cup: 'cups', clove: 'cloves', sprig: 'sprigs', can: 'cans', slice: 'slices', stick: 'sticks', pinch: 'pinches', head: 'heads', package: 'packages', jar: 'jars', bunch: 'bunches', dash: 'dashes', piece: 'pieces' };
function unitFor(unit, amount) {
  if (!unit || !(amount > 1)) return unit || '';
  const words = unit.split(' ');
  const last = words[words.length - 1];
  if (PLURAL_UNITS[last]) words[words.length - 1] = PLURAL_UNITS[last];
  return words.join(' ');
}

// The amount and unit of one ingredient at a serving count: "3½ cups", "½ tsp", or "".
function quantityText(ing, servings, baseServings) {
  if (ing.amount == null) return ing.unit || '';
  const amount = scaledIngredient(ing, servings, baseServings).amount;
  return [formatAmount(amount), unitFor(ing.unit, amount)].filter(Boolean).join(' ');
}

// Format one ingredient as "3½ cups flour".
function ingredientLine(ing, servings, baseServings) {
  return [quantityText(ing, servings, baseServings), ing.name].filter(Boolean).join(' ');
}

// Replace {i:N} tokens in step text with scaled ingredient lines.
// Returns an array of {type:'text'|'ing', value} chunks so consumers can
// style ingredient references differently from plain text.
function renderStepText(text, recipe, servings) {
  const re = /\{i:(\d+)\}/g;
  const out = [];
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) });
    const ing = recipe.ingredients[+m[1]];
    if (ing) out.push({ type: 'ing', value: ingredientLine(ing, servings, recipe.baseServings) });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

// ─── Search + filter ──────────────────────────────────────────
function matchesSearch(recipe, q) {
  if (!q) return true;
  // Every word must appear somewhere, in any order: "chicken garlic" finds a
  // recipe with both even when they are not next to each other.
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = [
    recipe.title,
    recipe.blurb,
    recipe.author,
    recipe.category,
    recipe.cuisine,
    ...recipe.tags,
    ...recipe.ingredients.map(i => i.name),
    ...recipe.steps.map(s => s.title + ' ' + s.text),
    recipe.notes || '',
  ].join(' ').toLowerCase();
  return words.every(w => hay.includes(w));
}

function matchesTags(recipe, selectedTags) {
  if (!selectedTags || selectedTags.length === 0) return true;
  // AND logic — recipe must include every selected tag.
  return selectedTags.every(t => recipe.tags.includes(t));
}

function filterRecipes(recipes, { query, tags, category, favoritesOnly, favorites, maxMinutes }) {
  return recipes.filter(r => {
    if (category && category !== 'All' && r.category !== category) return false;
    if (maxMinutes && r.prepMin + r.cookMin > maxMinutes) return false;
    if (favoritesOnly && !(favorites && favorites[r.id])) return false;
    if (!matchesTags(r, tags)) return false;
    if (!matchesSearch(r, query)) return false;
    return true;
  });
}

// Group recipes by category, preserving category display order.
function groupByCategory(recipes, order = [...window.CATEGORIES, 'Other']) {
  const groups = {};
  for (const c of order) groups[c] = [];
  for (const r of recipes) {
    const c = order.includes(r.category) ? r.category : 'Other';
    groups[c].push(r);
  }
  return order.map(c => ({ category: c, recipes: groups[c] })).filter(g => g.recipes.length > 0);
}

// ─── localStorage helpers ─────────────────────────────────────
// Keyed per design direction so rustic/minimal don't collide.
function useLocalState(key, initial) {
  const [val, setVal] = React.useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initial;
    } catch { return initial; }
  });
  React.useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key, val]);
  return [val, setVal];
}

// ─── Count tag occurrences across a recipe set ────────────────
function tagCounts(recipes) {
  const counts = {};
  for (const r of recipes) for (const t of r.tags) counts[t] = (counts[t] || 0) + 1;
  return counts;
}

window.RLib = {
  formatAmount,
  formatMinutes,
  scaledIngredient,
  quantityText,
  ingredientLine,
  renderStepText,
  matchesSearch,
  matchesTags,
  filterRecipes,
  groupByCategory,
  useLocalState,
  tagCounts,
};
