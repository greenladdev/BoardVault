import { XMLParser } from 'fast-xml-parser';
import { BggError } from '../lib/errors.js';
import { clearSession, isAuthenticated, getCookieJar } from './bggAuth.js';
import { bggFetch } from './bggFetch.js';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => ['item', 'link', 'name', 'poll'].includes(name),
});

const BGG_XML_BASE = 'https://boardgamegeek.com/xmlapi2';
const GEEKDO_BASE = 'https://api.geekdo.com';
const RETRY_DELAY_MS = 2000;
const MAX_RETRIES = 4;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stripHtml(str) {
  if (!str) return '';
  return str
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#10;/g, '\n')
    .replace(/&ndash;/g, '-')
    .replace(/&mdash;/g, '—')
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"')
    .trim();
}

function toInt(val) {
  const n = parseInt(val, 10);
  return isNaN(n) ? null : n;
}

function toFloat(val) {
  const n = parseFloat(val);
  return isNaN(n) ? null : n;
}

const loginRequired = () =>
  new BggError('BGG requires authentication — please connect your BGG account', { code: 'BGG_LOGIN_REQUIRED' });

/** Read a response, treating a cut-off or malformed body as a BGG failure. */
async function read(promise) {
  try {
    return await promise;
  } catch (err) {
    console.error('BGG response unreadable:', err.name);
    throw new BggError('BoardGameGeek sent a response that couldn’t be read. Try again later.');
  }
}

function authHeaders() {
  const jar = getCookieJar();
  const headers = {
    'User-Agent': 'Mozilla/5.0 (compatible; BoardVault/1.0)',
    'Origin': 'https://boardgamegeek.com',
    'Referer': 'https://boardgamegeek.com/',
  };
  if (jar) headers['Cookie'] = jar;
  return headers;
}

async function fetchXml(url) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await bggFetch(url, { headers: authHeaders() });
    if (res.status === 202) {
      if (attempt < MAX_RETRIES) { await sleep(RETRY_DELAY_MS * (attempt + 1)); continue; }
      throw new BggError('BoardGameGeek is still preparing the answer. Try again in a moment.');
    }
    if (res.status === 401) {
      clearSession(); // the BGG session has ended
      throw loginRequired();
    }
    if (!res.ok) throw new BggError(`BoardGameGeek returned an error (${res.status}). Try again later.`);
    return read(res.text());
  }
}

// ─── Search via BGG XML API v2 (requires auth) ───────────────────────────────

export async function searchBGG(query) {
  if (!isAuthenticated()) throw loginRequired();

  const url = `${BGG_XML_BASE}/search?query=${encodeURIComponent(query)}&type=boardgame`;
  const xml = await fetchXml(url);
  const data = parser.parse(xml);

  const total = parseInt(data.items?.['@_total'] ?? '0', 10);
  if (!total) return [];

  const rawItems = data.items?.item ?? [];
  const items = Array.isArray(rawItems) ? rawItems : [rawItems];

  return items.slice(0, 10).map((item) => {
    const names = Array.isArray(item.name) ? item.name : [item.name];
    const primaryName = names.find((n) => n['@_type'] === 'primary') ?? names[0];
    return {
      bggId: item['@_id'],
      title: primaryName?.['@_value'] ?? 'Unknown',
      yearPublished: toInt(item.yearpublished?.['@_value']),
    };
  });
}

// ─── Details via geekdo.com geekitems API (no auth required) ─────────────────

export async function getBGGDetails(bggId) {
  const url = `${GEEKDO_BASE}/api/geekitems?objecttype=thing&subtype=boardgame&nosession=1&objectid=${bggId}`;
  const res = await bggFetch(url, {
    headers: {
      'Origin': 'https://boardgamegeek.com',
      'User-Agent': 'BoardVault/1.0 (personal collection app)',
    },
  });
  if (res.status === 404) throw new BggError('Game not found on BoardGameGeek', { status: 404 });
  if (!res.ok) throw new BggError(`BoardGameGeek returned an error (${res.status}). Try again later.`);

  const data = await read(res.json());
  const item = data?.item;
  if (!item) throw new BggError('Game not found on BoardGameGeek', { status: 404 });

  const categories = (item.links?.boardgamecategory ?? []).map((l) => l.name).filter(Boolean);
  const mechanics = (item.links?.boardgamemechanic ?? []).map((l) => l.name).filter(Boolean);

  // Stats (avgrating, avgweight) require auth — fetched separately if logged in
  let bggRating = null;
  let complexity = null;
  if (isAuthenticated()) {
    try {
      const stats = (await getBGGStats([bggId])).get(String(bggId));
      bggRating = stats?.bggRating ?? null;
      complexity = stats?.complexity ?? null;
    } catch {}
  }

  return {
    bggId: String(item.objectid),
    title: item.primaryname?.name ?? 'Unknown',
    yearPublished: toInt(item.yearpublished),
    minPlayers: toInt(item.minplayers),
    maxPlayers: toInt(item.maxplayers),
    minPlaytime: toInt(item.minplaytime),
    maxPlaytime: toInt(item.maxplaytime),
    complexity,
    bggRating,
    categories,
    mechanics,
    description: stripHtml(item.description),
    thumbnail: item.imageurl ?? null,
    image: item.imageurl?.replace('_itemrep', '') ?? null,
  };
}

// ─── Complexity and ratings via BGG XML API v2 (requires auth) ───────────────

const STATS_BATCH = 20; // BGG's limit for one request

// BGG reports 0 when nobody has voted.
const positive = (val) => {
  const n = toFloat(val);
  return n > 0 ? n : null;
};

/** Stats for many games, as a Map of BGG ID to { bggRating, complexity }. Games BGG doesn't return are left out. */
export async function getBGGStats(bggIds) {
  if (!isAuthenticated()) throw loginRequired();

  const stats = new Map();
  for (let i = 0; i < bggIds.length; i += STATS_BATCH) {
    const ids = bggIds.slice(i, i + STATS_BATCH).join(',');
    const xml = await fetchXml(`${BGG_XML_BASE}/thing?id=${ids}&stats=1`);
    const data = await read((async () => parser.parse(xml))());
    if (data.items === undefined) {
      throw new BggError('BoardGameGeek sent a response that couldn’t be read. Try again later.');
    }
    for (const item of data.items.item ?? []) {
      const ratings = item.statistics?.ratings;
      stats.set(String(item['@_id']), {
        bggRating: positive(ratings?.average?.['@_value']),
        complexity: positive(ratings?.averageweight?.['@_value']),
      });
    }
  }
  return stats;
}
