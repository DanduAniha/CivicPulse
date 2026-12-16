// Pure helpers for smart duplicate detection. No I/O, no DB — everything
// here is unit-tested with node:test (tests/complaintUtils.test.js).

const CATEGORY_TO_DEPARTMENT = {
  roads: 'roads',
  garbage: 'sanitation',
  water_leakage: 'water',
  streetlights: 'streetlights',
  drainage: 'drainage',
  other: null, // admin picks — no suggestion
};

function suggestedDepartment(category) {
  return CATEGORY_TO_DEPARTMENT[category] ?? null;
}

// Great-circle distance in metres between two [lng, lat] points.
function haversineMeters(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'on', 'at', 'in',
  'of', 'to', 'for', 'near', 'by', 'with', 'and', 'or', 'it', 'its', 'this',
  'that', 'there', 'here', 'please', 'since', 'from', 'as', 'has', 'have',
]);

function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

// Jaccard similarity between two texts' keyword sets: |A∩B| / |A∪B|.
function jaccardSimilarity(textA = '', textB = '') {
  const a = new Set(tokenize(textA));
  const b = new Set(tokenize(textB));
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const w of a) if (b.has(w)) intersection += 1;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

// Address-only fallback matching: same normalized locality (or city) and a
// Jaccard similarity over line+landmark+city above the threshold.
function addressMatches(candidate, address, threshold) {
  const candLocality = normalizeText(candidate.address?.locality || '');
  const candCity = normalizeText(candidate.address?.city || '');
  const locality = normalizeText(address?.locality || '');
  const city = normalizeText(address?.city || '');

  const sameLocality = locality && candLocality && locality === candLocality;
  const sameCity = city && candCity && city === candCity;
  if (!sameLocality && !sameCity) return null;

  const candText = [candidate.address?.line, candidate.address?.landmark, candidate.address?.city]
    .filter(Boolean).join(' ');
  const newText = [address?.line, address?.landmark, address?.city].filter(Boolean).join(' ');
  const similarity = jaccardSimilarity(candText, newText);
  if (similarity < threshold) return null;

  return {
    similarity,
    reason: sameLocality
      ? `Same locality (“${address.locality}”) and similar address description`
      : `Same city (“${address.city}”) and similar address description`,
  };
}

function hasCoordinates(location) {
  const c = location?.coordinates;
  return Array.isArray(c) && c.length === 2 && c.every((n) => Number.isFinite(n));
}

/**
 * Score one existing complaint against a draft.
 * draft:     { title, description, category, location?, address? }
 * candidate: complaint-like object with title/description/category/location/address (+ _id, status...)
 * Returns { score, matched, reasons[], distanceMeters?, similarity? } or null when not a match.
 */
function matchComplaint(draft, candidate, opts = {}) {
  const {
    distanceThresholdMeters = 200,
    similarityThreshold = 0.5,
  } = opts;

  if (draft.category !== candidate.category) return null;
  if (['resolved', 'closed'].includes(candidate.status)) return null;

  const similarity = jaccardSimilarity(
    `${draft.title} ${draft.description}`,
    `${candidate.title} ${candidate.description}`
  );
  if (similarity < similarityThreshold) return null;

  const reasons = [`Similar wording (${Math.round(similarity * 100)}% match)`];

  if (hasCoordinates(draft.location) && hasCoordinates(candidate.location)) {
    const distance = haversineMeters(draft.location.coordinates, candidate.location.coordinates);
    if (distance > distanceThresholdMeters) return null;
    reasons.unshift(`About ${Math.round(distance)} m away`);
    return { matched: true, score: similarity, distanceMeters: Math.round(distance), similarity, reasons };
  }

  const addr = addressMatches(candidate, draft.address, similarityThreshold);
  if (addr) {
    reasons.unshift(addr.reason);
    return { matched: true, score: addr.similarity, similarity: addr.similarity, reasons };
  }

  return null;
}

// Rank all candidates, best first.
function findDuplicates(draft, candidates = [], opts = {}) {
  return candidates
    .map((candidate) => {
      const match = matchComplaint(draft, candidate, opts);
      return match ? { complaint: candidate, ...match } : null;
    })
    .filter(Boolean)
    .sort((x, y) => y.score - x.score);
}

// Complaint reference IDs look like "CP-336D0F" — the last 6 hex chars of
// the _id, upper-cased. Citizens type them in any case, with or without the
// "CP-" prefix, and possibly with stray whitespace. Returns the normalized
// 6-char suffix, or null when the term is not reference-shaped.
function referenceSuffix(term = '') {
  const normalized = String(term).trim().toUpperCase().replace(/^CP-?/, '').trim();
  return /^[0-9A-F]{6}$/.test(normalized) ? normalized : null;
}

module.exports = {
  CATEGORY_TO_DEPARTMENT,
  suggestedDepartment,
  haversineMeters,
  tokenize,
  jaccardSimilarity,
  normalizeText,
  hasCoordinates,
  matchComplaint,
  findDuplicates,
  referenceSuffix,
};
