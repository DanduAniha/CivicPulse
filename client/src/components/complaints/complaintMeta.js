// Shared complaint presentation metadata (categories, statuses, departments).
// Keep in sync with server/models/Complaint.js and server/utils/complaintUtils.js.

export const CATEGORIES = [
  { value: 'roads', label: 'Roads / Potholes' },
  { value: 'garbage', label: 'Garbage' },
  { value: 'water_leakage', label: 'Water Leakage' },
  { value: 'streetlights', label: 'Streetlights' },
  { value: 'drainage', label: 'Drainage' },
  { value: 'other', label: 'Other' },
];

export const STATUSES = ['open', 'in_review', 'resolved', 'closed'];

export const STATUS_LABELS = {
  open: 'Open',
  in_review: 'In Review',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const STATUS_TONES = {
  open: 'badge-dept',
  in_review: 'badge-warn',
  resolved: 'badge-active',
  closed: 'badge-inactive',
};

// Mirrors server CATEGORY_TO_DEPARTMENT suggestion map.
export const CATEGORY_DEPARTMENTS = {
  roads: 'roads',
  garbage: 'sanitation',
  water_leakage: 'water',
  streetlights: 'streetlights',
  drainage: 'drainage',
  other: null,
};

export function categoryLabel(value) {
  return CATEGORIES.find((c) => c.value === value)?.label || value || '—';
}

export function capitalize(value = '') {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function addressText(address = {}) {
  // Citizens often type "Near bus stand" already — never double the prefix.
  const landmark = (address.landmark || '').trim();
  const landmarkText = landmark
    ? (/^near\b/i.test(landmark) ? landmark : `Near ${landmark}`)
    : null;
  return [address.line, address.locality, address.city, landmarkText]
    .filter(Boolean)
    .join(', ');
}

// Strips a leading "Near " the citizen may have typed, for storing a clean
// landmark value.
export function normalizeLandmark(value = '') {
  return String(value).trim().replace(/^near\s+/i, '');
}

export function coordinatesText(location) {
  const c = location?.coordinates;
  if (!Array.isArray(c) || c.length !== 2) return null;
  return `${c[1].toFixed(5)}, ${c[0].toFixed(5)}`;
}

export function photoUrl(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_API_URL || '';
  // VITE_API_URL may already end with /api — strip it so /uploads resolves.
  const origin = base.replace(/\/api\/?$/, '');
  return `${origin}${path.startsWith('/') ? '' : '/'}${path}`;
}
