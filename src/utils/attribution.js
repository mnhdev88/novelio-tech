// Remembers where a visitor came from (ad campaign tags) for the rest of their
// visit, so a lead submitted two pages after landing still says which ad sent
// them. Stored in sessionStorage: it lasts for the tab, not forever.
//
// Captured: every utm_* tag, plus any click id (gclid, fbclid, msclkid and any
// other *clid an ad network appends), the first landing page and the referrer.

const KEY = 'nt_attribution';

function read() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}

// Call once on page load. A visit that arrives with campaign tags replaces
// whatever was stored; a visit without tags keeps the earlier ones.
export function rememberAttribution() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const tags = {};
  for (const [k, v] of params) {
    const key = k.toLowerCase();
    if ((key.startsWith('utm_') || key.endsWith('clid')) && v) tags[key] = v.slice(0, 200);
  }
  if (!Object.keys(tags).length && read()) return;
  const data = {
    ...tags,
    landing_page: window.location.pathname + window.location.search,
    referrer: document.referrer || '',
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage blocked (private mode etc.): attribution is a nice-to-have.
  }
}

// Returns the stored tags, falling back to the current URL if storage failed.
export function getAttribution() {
  const stored = read();
  if (stored) return stored;
  if (typeof window === 'undefined') return {};
  const tags = {};
  for (const [k, v] of new URLSearchParams(window.location.search)) {
    const key = k.toLowerCase();
    if (key.startsWith('utm_') || key.endsWith('clid')) tags[key] = v;
  }
  return tags;
}
