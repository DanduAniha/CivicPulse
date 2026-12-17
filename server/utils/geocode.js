// Reverse geocoding via OpenStreetMap Nominatim.
// Policy compliance (https://operations.osmfoundation.org/policies/nominatim/):
//  - Valid, identifying User-Agent with a contact address.
//  - At most 1 request/second (enforced by a simple throttle + cache).
//  - Results are cached in-memory (rounded coordinates) to avoid repeat hits.
//  - Callers must attribute: "© OpenStreetMap contributors".
// Failures return null — the UI falls back to manual address entry.

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/reverse';
// Nominatim REQUIRES a valid, identifying User-Agent with a reachable
// contact. A bare IP in the UA is explicitly blocked by their policy.
// Set GEOCODE_USER_AGENT to your real app identifier + contact email.
const USER_AGENT =
  process.env.GEOCODE_USER_AGENT ||
  'CivicPulse/1.0 (https://civicpulse.example.com; contact@civicpulse.example.com)';
const TIMEOUT_MS = 8000;
const MIN_INTERVAL_MS = 1100; // stay under 1 req/s

const cache = new Map(); // "lat,lng" (5dp) -> result|null
let lastRequestAt = 0;
let queue = Promise.resolve();

function throttle() {
  const run = async () => {
    const wait = Math.max(0, lastRequestAt + MIN_INTERVAL_MS - Date.now());
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastRequestAt = Date.now();
  };
  queue = queue.then(run, run);
  return queue;
}

function parseAddress(data) {
  if (!data || !data.address) return null;
  const a = data.address;
  const lineParts = [
    a.house_number,
    a.road,
    a.suburb,
  ].filter(Boolean);
  return {
    line: lineParts.join(', ').slice(0, 200),
    locality: (a.suburb || a.neighbourhood || a.village || a.town || '').slice(0, 100),
    city: (a.city || a.town || a.village || a.county || '').slice(0, 100),
    state: (a.state || '').slice(0, 100),
    landmark: '',
    displayName: data.display_name || '',
  };
}

async function reverseGeocode(lat, lng) {
  const key = `${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
  if (cache.has(key)) return cache.get(key);

  await throttle();

  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'jsonv2',
    addressdetails: '1',
    zoom: '18',
    'accept-language': 'en',
  });

  let result = null;
  try {
    const res = await fetch(`${NOMINATIM_URL}?${params}`, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) {
      result = parseAddress(await res.json());
    }
  } catch {
    result = null; // network/timeout — UI falls back to manual entry
  }

  cache.set(key, result);
  return result;
}

module.exports = { reverseGeocode, parseAddress };
