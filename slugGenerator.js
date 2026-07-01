const { ADJECTIVES, NOUNS } = require('./dictionary');

const RESERVED_SLUGS = new Set([
  'api', 'admin', 'login', 'qr', 'info', 'static', 'assets', 'health', 'ping', 'status',
]);

const SLUG_REGEX = /^[a-zа-яё0-9\-_.]+$/i;

const TRANSLIT_MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

function normalizeSlug(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-zа-яё0-9\-_.]/gi, '')
    .replace(/-+/g, '-')
    .replace(/^[-_.]+|[-_.]+$/g, '')
    .slice(0, 50);
}

function isValidSlug(slug) {
  if (!slug || slug.length < 1 || slug.length > 50) return false;
  if (!SLUG_REGEX.test(slug)) return false;
  if (RESERVED_SLUGS.has(slug.toLowerCase())) return false;
  return true;
}

function isReserved(slug) {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}

function transliterate(text) {
  return text
    .toLowerCase()
    .split('')
    .map((ch) => TRANSLIT_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9\-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function generateFromDictionary() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj}-${noun}`;
}

function generateFromTitle(title) {
  if (!title) return null;
  const words = title.trim().split(/\s+/).slice(0, 3);
  const slug = transliterate(words.join('-'));
  return slug.length >= 1 ? slug.slice(0, 50) : null;
}

function generateRandom() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function generateSlug(options = {}) {
  const { method = 1, title } = options;
  switch (method) {
    case 2:
      return generateFromTitle(title) || generateFromDictionary();
    case 3:
      return generateRandom();
    default:
      return generateFromDictionary();
  }
}

function suggestAlternatives(baseSlug, count = 3) {
  const alternatives = [];
  for (let i = 2; i <= count + 1; i++) {
    alternatives.push(`${baseSlug}-${i}`);
  }
  alternatives.push(generateFromDictionary());
  alternatives.push(generateRandom());
  return alternatives;
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function findSimilarSlugs(input, allSlugs, maxResults = 5) {
  const normalized = normalizeSlug(input);
  if (!normalized) return [];
  return allSlugs
    .map((slug) => ({ slug, distance: levenshtein(normalized, slug) }))
    .filter((item) => item.distance <= 3 && item.distance > 0)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, maxResults)
    .map((item) => item.slug);
}

module.exports = {
  normalizeSlug,
  isValidSlug,
  isReserved,
  generateSlug,
  suggestAlternatives,
  findSimilarSlugs,
  RESERVED_SLUGS,
};
