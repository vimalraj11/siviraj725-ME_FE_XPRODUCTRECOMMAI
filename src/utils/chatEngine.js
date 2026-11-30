/**
 * Chat logic driven entirely by the two predefined JSON files:
 *  - aiData/sampleData.json         product query  -> budget question (e.g. "Jeans" -> "Please select your budget (...)")
 *  - aiData/sampleProductData.json  product+budget -> list of suggestions (e.g. "Jeans 500 - 1000" -> [{ brand, link }])
 *
 * The readers are deliberately tolerant of the JSON shape (array of {question, response},
 * an object map, alternative key names, nested budgets) so the data files stay the single
 * source of truth.
 */
import sampleData from '../aiData/sampleData.json';
import sampleProductData from '../aiData/sampleProductData.json';

export const FALLBACK = 'Sorry, I did not understand your query!';

export const STAGES = {
  PRODUCT: 'product', // waiting for a product query
  BUDGET: 'budget', // product chosen, waiting for a budget
  DONE: 'done', // suggestions shown
};

const QUERY_KEYS = ['question', 'query', 'product', 'productName', 'name', 'title', 'key', 'input', 'prompt'];
const RESPONSE_KEYS = ['response', 'answer', 'reply', 'responses', 'suggestions', 'products', 'recommendations', 'result', 'data'];
const BUDGET_KEYS = ['budget', 'range', 'priceRange', 'price'];

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Normalises any supported JSON shape into [{ query, response }]. */
function toEntries(data) {
  if (Array.isArray(data)) {
    return data.flatMap((item) => {
      if (!isPlainObject(item)) return [];
      const qKey = QUERY_KEYS.find((k) => typeof item[k] === 'string');
      const rKey = RESPONSE_KEYS.find((k) => item[k] !== undefined);
      if (!qKey || !rKey) return [];
      const bKey = BUDGET_KEYS.find((k) => typeof item[k] === 'string');
      const query = bKey ? `${item[qKey]} ${item[bKey]}` : item[qKey];
      return expandNested(query, item[rKey]);
    });
  }
  if (isPlainObject(data)) {
    const keys = Object.keys(data);
    // A single wrapper key around the real list, e.g. { "data": [...] }.
    if (keys.length === 1 && Array.isArray(data[keys[0]])) return toEntries(data[keys[0]]);
    return keys.flatMap((query) => expandNested(query, data[query]));
  }
  return [];
}

/** { "Jeans": { "500 - 1000": [...] } } -> "Jeans 500 - 1000" entries. */
function expandNested(query, response) {
  if (isPlainObject(response)) {
    const keys = Object.keys(response);
    if (keys.length && keys.every((k) => parseBudget(k))) {
      return keys.map((k) => ({ query: `${query} ${k}`, response: response[k] }));
    }
  }
  return [{ query: String(query), response }];
}

const compact = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const spaced = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;

/* ---------- Budgets ---------- */

const toNumber = (value, suffix) => {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return NaN;
  if (suffix === 'k') return n * 1000;
  if (suffix === 'l' || suffix === 'lakh') return n * 100000;
  return n;
};

const NUM = '(\\d+(?:\\.\\d+)?)\\s*(k|l|lakh)?\\b';

/**
 * Parses "500 - 1000", "500-1000", "500 to 1,000", "₹10k - ₹20k", "between 500 and 1000",
 * "under 1000", "above 5000" or a bare "1000". Returns { min, max } or null.
 */
export function parseBudget(input) {
  const text = String(input)
    .toLowerCase()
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

const formatRange = ({ min, max }) => (max === Infinity ? `${min}+` : `${min} - ${max}`);

/* ---------- Data indexes ---------- */

/** Stage 1: products from sampleData.json. */
export const PRODUCTS = toEntries(sampleData).map(({ query, response }) => ({
  id: compact(query),
  name: query.trim(),
  response,
}));

/** Stage 2: suggestions from sampleProductData.json, split into product + budget. */
const SUGGESTIONS = toEntries(sampleProductData)
  .map(({ query, response }) => {
    const m = query.match(/^(.*?)\s*((?:under|below|above|over|₹|rs\.?\s*)?\s*\d.*)$/i);
    if (!m) return null;
    const budget = parseBudget(m[2]);
    return budget ? { productId: compact(m[1]), budget, response } : null;
  })
  .filter(Boolean);

const RANGE_IN_TEXT = /(\d[\d,]*)\s*(?:-|–|—|to)\s*(\d[\d,]*)/g;

/** Budget options for a product: parsed from its budget question, else from the suggestion data. */
export function budgetOptions(product) {
  const text = typeof product.response === 'string' ? product.response : '';
  const fromText = [...text.matchAll(RANGE_IN_TEXT)].map((m) => formatRange(parseBudget(`${m[1]} - ${m[2]}`)));
  if (fromText.length) return fromText;
  return SUGGESTIONS.filter((s) => s.productId === product.id).map((s) => formatRange(s.budget));
}

/* ---------- Matching ---------- */

export function findProduct(input) {
  const key = compact(input);
  if (!key) return null;
  const exact = PRODUCTS.find((p) => p.id === key || `${p.id}s` === key || p.id === `${key}s`);
  if (exact) return exact;
  // Product mentioned inside a sentence, e.g. "I want jeans" or "jeans 500 - 1000".
  // Separator-insensitive fallback ("t shirt" / "tshirt" -> "T-Shirt") only for names of
  // 5+ letters, so short ids can't match inside unrelated words.
  const text = spaced(input);
  return (
    PRODUCTS.find((p) => {
      const name = spaced(p.name).trim();
      return (
        text.includes(` ${name} `) ||
        text.includes(` ${name}s `) ||
        (p.id.length >= 5 && key.includes(p.id))
      );
    }) || null
  );
}

function findSuggestion(product, budget) {
  const list = SUGGESTIONS.filter((s) => s.productId === product.id);
  const exact = list.find((s) => s.budget.min === budget.min && s.budget.max === budget.max);
  if (exact) return exact;
  const target = budget.max === Infinity ? budget.min : budget.min === 0 ? budget.max : (budget.min + budget.max) / 2;
  return list.find((s) => target >= s.budget.min && target <= s.budget.max) || null;
}

/* ---------- Reply formatting ---------- */

const URL_RE = /https?:\/\/[^\s)]+/;
const NAME_KEYS = ['brand', 'name', 'title', 'product', 'label', 'model'];

/** Normalises one suggestion (string or object) into { name, link, detail }. */
function toItem(raw) {
  if (typeof raw === 'string') {
    const link = raw.match(URL_RE)?.[0];
    const name = link ? raw.replace(link, '').replace(/[\s:–\-|]+$/, '').trim() || link : raw;
    return { name, link };
  }
  if (isPlainObject(raw)) {
    const entries = Object.entries(raw);
    const link = entries.find(([, v]) => typeof v === 'string' && /^https?:\/\//i.test(v))?.[1];
    const nameKey = NAME_KEYS.find((k) => typeof raw[k] === 'string');
    const name =
      (nameKey && raw[nameKey]) || entries.find(([, v]) => typeof v === 'string' && v !== link)?.[1] || link || 'Suggestion';
    const detail = entries
      .filter(([k, v]) => ['string', 'number'].includes(typeof v) && v !== link && v !== name && k !== 'id')
      .map(([, v]) => String(v))
      .join(' · ');
    return { name, link, detail: detail || undefined };
  }
  return { name: String(raw) };
}

const suggestionReply = (product, suggestion) => {
  const { response } = suggestion;
  if (Array.isArray(response)) {
    return {
      text: `Here are the best ${product.name} suggestions for your budget of ${formatRange(suggestion.budget)}:`,
      items: response.map(toItem),
    };
  }
  return { text: String(response) };
};

const budgetQuestion = (product) => ({
  text: typeof product.response === 'string' ? product.response : String(product.response),
  options: budgetOptions(product),
});

/**
 * Pure function: user's text + current { stage, productId } -> { reply, next }.
 * reply = { text, items?, options? }.
 */
export function getBotReply(input, state) {
  const current = state.productId ? PRODUCTS.find((p) => p.id === state.productId) : null;
  const product = findProduct(input);
  const budget = parseBudget(input);

  // "Jeans 500 - 1000" in one message.
  if (product && budget) {
    const suggestion = findSuggestion(product, budget);
    if (suggestion) {
      return { reply: suggestionReply(product, suggestion), next: { stage: STAGES.DONE, productId: product.id } };
    }
    return { reply: budgetQuestion(product), next: { stage: STAGES.BUDGET, productId: product.id } };
  }

  if (product) {
    return { reply: budgetQuestion(product), next: { stage: STAGES.BUDGET, productId: product.id } };
  }

  if (budget && current) {
    const suggestion = findSuggestion(current, budget);
    if (suggestion) {
      return { reply: suggestionReply(current, suggestion), next: { stage: STAGES.DONE, productId: current.id } };
    }
    // Budget not offered for this product: ask again with the valid options.
    return { reply: budgetQuestion(current), next: { stage: STAGES.BUDGET, productId: current.id } };
  }

  return { reply: { text: FALLBACK }, next: state };
}
