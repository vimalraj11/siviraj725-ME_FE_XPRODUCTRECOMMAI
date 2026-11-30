import data from '../data/productData.json';

export const FALLBACK = data.fallback;
export const PRODUCTS = data.products;

export const STAGES = {
  PRODUCT: 'product', // waiting for the user to pick a product
  BUDGET: 'budget', // product picked, waiting for a budget range
  DONE: 'done', // recommendation shown
};

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalize = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();

// Word-boundary match that also tolerates a plural "s" (e.g. "laptops").
const hasPhrase = (text, phrase) =>
  new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}s?([^a-z0-9]|$)`).test(text);

export function findProduct(input) {
  const text = normalize(input);
  return PRODUCTS.find((p) => p.keywords.some((k) => hasPhrase(text, k))) || null;
}

const toNumber = (value, suffix) => {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return NaN;
  return suffix === 'k' ? n * 1000 : suffix === 'l' || suffix === 'lakh' ? n * 100000 : n;
};

const NUM = '(\\d+(?:\\.\\d+)?)\\s*(k|l|lakh)?\\b';

/**
 * Parses budgets such as "500 - 1000", "500 to 1,000", "between 10k and 20k",
 * "under 800", "above 60000" or a bare "1000". Returns { min, max } or null.
 */
export function parseBudget(input) {
  const text = normalize(input)
    .replace(/(\d),(?=\d)/g, '$1')
    .replace(/₹|\$|\brs\.?|\binr\b|\brupees?\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const range = text.match(new RegExp(`${NUM}\\s*(?:-|–|—|to|and)\\s*${NUM}`));
  if (range) {
    let min = toNumber(range[1], range[2]);
    let max = toNumber(range[3], range[4]);
    if (Number.isNaN(min) || Number.isNaN(max)) return null;
    if (min > max) [min, max] = [max, min];
    return { min, max };
  }

  const upper = text.match(new RegExp(`(?:under|below|less than|upto|up to|within|max(?:imum)?)\\s*${NUM}`));
  if (upper) return { min: 0, max: toNumber(upper[1], upper[2]) };

  const lower = text.match(new RegExp(`(?:above|over|more than|min(?:imum)?|at least)\\s*${NUM}`));
  if (lower) return { min: toNumber(lower[1], lower[2]), max: Infinity };

  const single = text.match(new RegExp(`^${NUM}$`));
  if (single) return { min: 0, max: toNumber(single[1], single[2]) };

  return null;
}

export function findRecommendation(product, { min, max }) {
  // "under X": the highest bucket that fits entirely within the ceiling.
  if (min === 0 && max !== Infinity) {
    const fitting = product.recommendations.filter((r) => r.max !== null && r.max <= max);
    if (fitting.length) return fitting[fitting.length - 1];
  }
  // "above X" uses its lower bound; ranges use their midpoint.
  const target = max === Infinity ? min : (min + max) / 2;
  return (
    product.recommendations.find(
      (r) => target >= r.min && (r.max === null || target < r.max),
    ) || product.recommendations[product.recommendations.length - 1]
  );
}

function findIntent(input) {
  const text = normalize(input);
  return data.intents.find((i) => i.patterns.some((p) => hasPhrase(text, p))) || null;
}

const recommendationReply = (product, budget) => {
  const rec = findRecommendation(product, budget);
  return {
    reply: { text: rec.response, items: rec.items },
    next: { stage: STAGES.DONE, productId: product.id },
  };
};

/**
 * Pure function: given the user's text and the current conversation state,
 * returns the bot's predefined reply and the next state.
 */
export function getBotReply(input, state) {
  const current = state.productId ? PRODUCTS.find((p) => p.id === state.productId) : null;
  const product = findProduct(input);
  const budget = parseBudget(input);

  if (product && budget) return recommendationReply(product, budget);

  if (product) {
    return {
      reply: { text: product.response },
      next: { stage: STAGES.BUDGET, productId: product.id },
    };
  }

  if (budget) {
    if (current) return recommendationReply(current, budget);
    return { reply: { text: data.responses.askProductFirst }, next: state };
  }

  const intent = findIntent(input);
  if (intent) return { reply: { text: intent.response }, next: state };

  return { reply: { text: FALLBACK }, next: state };
}
