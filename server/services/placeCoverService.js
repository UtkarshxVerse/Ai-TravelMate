/**
 * Place Cover Service — a real photograph for ANY place on Earth.
 *
 * Why this exists: seeded destinations ship with curated `images[]`, but a
 * worldwide-resolved destination (placesService) has no photos at all, so
 * My Trips cards / trip headers for places like Munnar, Edinburgh or
 * Santorini rendered with no cover. This service fetches one real photo
 * for an arbitrary place name, so every destination can have a cover.
 *
 * Sources (both free, no API key — Wikimedia APIs):
 *  1. Wikimedia Commons (primary) — `generator=search` over the File:
 *     namespace + `prop=imageinfo`. Commons is tried FIRST because a
 *     place's Wikipedia *lead* image is often a locator map, whereas
 *     Commons search returns actual photographs.
 *  2. Wikipedia `pageimages` (fallback) — the article's main image.
 *
 * Photo rules (mirrors the live preview's getPlaceCover):
 *  - JPEG only (image/jpeg, .jpg/.jpeg URL) — no PNG/SVG/GIF.
 *  - Reject anything that looks like a map / logo / diagram / flag /
 *    coat-of-arms / icon / locator / chart by title or URL keywords.
 *  - Results are cached in-memory per place name, and callers persist
 *    the winner on the Destination doc (coverUrl/coverSourceUrl), so a
 *    place is only fetched once.
 *
 * Returns { coverUrl, coverSourceUrl, title } or null when no suitable
 * photo exists (callers then render a designed gradient/name banner —
 * never a blank or broken image). Never throws.
 */

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const WIKIPEDIA_API = 'https://en.wikipedia.org/w/api.php';
const USER_AGENT = 'AI-TravelMate/1.0 (MERN demo app; contact: demo@travelmate.ai)';

// --- in-memory cache: normalized place name -> cover | null ---
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6h (persisted covers make this mostly a burst guard)
const cache = new Map();
function cacheGet(key) {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (Date.now() - hit.at > CACHE_TTL_MS) { cache.delete(key); return undefined; }
  return hit.cover;
}
function cacheSet(key, cover) { cache.set(key, { at: Date.now(), cover }); return cover; }

// Words that mark an image as NOT a place photograph.
const REJECT_RE = /(map|locator|logo|diagram|flag|coat[-_ ]?of[-_ ]?arms|icon|svg|chart|graph|poster|stamp|coin|banknote|seal|emblem|outline|blank|satellite[-_ ]?image[-_ ]?of|orthographic)/i;

function isJpegPhoto({ title = '', url = '', mime = '' } = {}) {
  if (!url) return false;
  if (mime && mime !== 'image/jpeg') return false;
  if (!/\.jpe?g($|\?)/i.test(url)) return false; // JPEG only (also excludes .svg/.png/.gif/.tif)
  if (/\.svg/i.test(url)) return false;
  if (REJECT_RE.test(title) || REJECT_RE.test(decodeURIComponent(url))) return false;
  return true;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Wikimedia HTTP ${res.status} for ${url.split('?')[0]}`);
  return res.json();
}

// Score a Commons candidate: prefer an iconic, place-named photograph;
// reject book scans / etchings that slip past the JPEG+keyword filter
// (a naive first-hit search for "Edinburgh travel" returns a Victorian
// book etching — scoring fixes exactly that failure).
function scoreCandidate(placeName, title, rank) {
  const t = String(title || '').toLowerCase();
  const name = String(placeName || '').toLowerCase();
  let score = -rank * 0.1; // earlier search hits win ties
  if (name && t.includes(name)) score += 4;
  if (name && t.replace(/^file:/, '').trim().startsWith(name)) score += 1; // "Edinburgh Castle…" beats "…Edinburgh" asides
  if (/(castle|old town|skyline|panorama|view|beach|island|lake|mountain|hill|temple|palace|fort|fall|waterfall|sunset|harbou?r|valley|river|garden)/i.test(t)) score += 2;
  if (/(image taken from page|etching|picturesque notes|illustration|scan(ned)?|from the book|drawing by)/i.test(t)) score -= 6;
  if (/(botanic|flower|plant|specimen|butterfly|insect|portrait|zoo|mushroom)/i.test(t)) score -= 3; // close-up subjects, not place covers
  return score;
}

// ---------- 1) Wikimedia Commons: search File: namespace for photos ----------
async function coverFromCommons(placeName) {
  const candidates = [];
  const seen = new Set();
  // Plain place name first (best iconic shots), then "<place> travel".
  for (const gsrsearch of [placeName, `${placeName} travel`]) {
    const params = new URLSearchParams({
      action: 'query', format: 'json',
      generator: 'search', gsrnamespace: '6', // 6 = File:
      gsrsearch, gsrlimit: '10',
      prop: 'imageinfo', iiprop: 'url|mime', iiurlwidth: '1600'
    });
    const data = await fetchJson(`${COMMONS_API}?${params}`);
    const pages = Object.values((data && data.query && data.query.pages) || {});
    pages.sort((a, b) => (a.index || 0) - (b.index || 0)); // respect relevance ranking
    pages.forEach((page, rank) => {
      const info = page.imageinfo && page.imageinfo[0];
      if (!info || seen.has(info.url)) return;
      const candidate = { title: page.title || '', url: info.url, mime: info.mime };
      if (!isJpegPhoto(candidate)) return;
      seen.add(info.url);
      // thumburl of a JPEG original is itself a JPEG; if it isn't, use the original.
      const coverUrl = /\.jpe?g($|\?)/i.test(info.thumburl || '') ? info.thumburl : info.url;
      candidates.push({
        coverUrl,
        coverSourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title || '')}`,
        title: String(page.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, ''),
        _score: scoreCandidate(placeName, page.title, rank)
      });
    });
    if (candidates.length >= 5) break;
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b._score - a._score);
  const best = candidates[0];
  delete best._score;
  return best;
}

// ---------- 2) Wikipedia pageimages fallback ----------
async function coverFromWikipedia(placeName) {
  // Find the best-matching article first, then read its page image.
  const searchParams = new URLSearchParams({
    action: 'query', format: 'json',
    generator: 'search', gsrnamespace: '0', gsrsearch: placeName, gsrlimit: '5',
    prop: 'pageimages|info', inprop: 'url', piprop: 'original|thumbnail', pithumbsize: '1600'
  });
  const data = await fetchJson(`${WIKIPEDIA_API}?${searchParams}`);
  const pages = Object.values((data && data.query && data.query.pages) || {});
  pages.sort((a, b) => (a.index || 0) - (b.index || 0));
  for (const page of pages) {
    const original = page.original && page.original.source;
    const thumb = page.thumbnail && page.thumbnail.source;
    const url = thumb || original;
    if (!url) continue;
    const candidate = { title: page.title || '', url: original || url, mime: '' };
    if (!isJpegPhoto(candidate) && !isJpegPhoto({ ...candidate, url })) continue;
    return {
      coverUrl: url,
      coverSourceUrl: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title || '')}`,
      title: page.title || placeName
    };
  }
  return null;
}

/**
 * Get a cover photo for any place name ("Munnar", "Edinburgh", "Santorini").
 * Commons first, Wikipedia second. Cached. Returns null (not an error)
 * when no suitable JPEG photograph can be found.
 */
async function getPlaceCover(placeName) {
  const name = String(placeName || '').trim();
  if (name.length < 2) return null;
  const key = name.toLowerCase();
  const cached = cacheGet(key);
  if (cached !== undefined) return cached;
  let cover = null;
  try { cover = await coverFromCommons(name); } catch (e) { console.warn('[placeCover] Commons failed:', e.message); }
  if (!cover) {
    try { cover = await coverFromWikipedia(name); } catch (e) { console.warn('[placeCover] Wikipedia failed:', e.message); }
  }
  return cacheSet(key, cover);
}

module.exports = { getPlaceCover, coverFromCommons, coverFromWikipedia, isJpegPhoto, _cache: cache };
