export const EMPTY_FILTERS = { search: '', players: '', time: '', weight: '', category: '' };

// BGG reports unknown numbers as 0, so treat 0 the same as missing.
const known = (v) => (v > 0 ? v : null);

export const minTime = (g) => known(g.min_playtime) ?? known(g.max_playtime);
export const weightOf = (g) => known(g.complexity);
export const ratingOf = (g) => known(g.bgg_rating);

/** Games missing the data for a filter stay visible. */
export function matchesExceptCategory(game, filters) {
  const search = filters.search.trim().toLowerCase();
  if (search && !game.title.toLowerCase().includes(search)) return false;

  const players = Number(filters.players);
  if (players) {
    const min = known(game.min_players);
    const max = known(game.max_players);
    // 6 means "6 or more", so only the upper limit matters.
    if (players < 6 && min != null && min > players) return false;
    if (max != null && max < players) return false;
  }

  const time = Number(filters.time);
  if (time && minTime(game) != null && minTime(game) > time) return false;

  const weight = Number(filters.weight);
  if (weight && weightOf(game) != null && weightOf(game) > weight) return false;

  return true;
}

export function filterGames(games, filters) {
  return games.filter(
    (g) =>
      matchesExceptCategory(g, filters) &&
      (!filters.category || (g.categories ?? []).includes(filters.category))
  );
}

/** Categories among games matching the other filters, most common first. */
export function categoryCounts(games, filters) {
  const counts = new Map();
  if (filters.category) counts.set(filters.category, 0);
  for (const game of games) {
    if (!matchesExceptCategory(game, filters)) continue;
    for (const c of game.categories ?? []) counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

const SORT_KEYS = {
  rating: (g) => (ratingOf(g) == null ? null : -ratingOf(g)),
  time: minTime,
  weight: weightOf,
};

export function sortGames(games, sort) {
  const key = SORT_KEYS[sort];
  return [...games].sort((a, b) => {
    const x = key?.(a) ?? Infinity;
    const y = key?.(b) ?? Infinity;
    return (x === y ? 0 : x - y) || a.title.localeCompare(b.title);
  });
}

export function complexityLevel(game) {
  const w = weightOf(game);
  if (w == null) return null;
  if (w <= 2) return 'Light';
  if (w <= 3) return 'Medium';
  return 'Heavy';
}

function range(min, max) {
  const a = known(min);
  const b = known(max);
  if (a == null && b == null) return null;
  if (a == null || b == null || a === b) return `${a ?? b}`;
  return `${a}–${b}`;
}

export const playersText = (g) => range(g.min_players, g.max_players);

export function timeText(g) {
  const r = range(g.min_playtime, g.max_playtime);
  return r && `${r} min`;
}

export function pickRandom(games, excludeId = null, random = Math.random) {
  const pool = games.length > 1 ? games.filter((g) => g.id !== excludeId) : games;
  return pool[Math.floor(random() * pool.length)] ?? null;
}

/** Decode character codes such as &nbsp;. The result is plain text, never markup. */
export function decodeText(text) {
  if (!text) return '';
  const el = document.createElement('textarea');
  el.innerHTML = text;
  return el.value.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

/** Work out whether the add field holds a BGG link, a number or a title. */
export function parseAddInput(raw) {
  const text = raw.trim();
  const link = text.match(/boardgamegeek\.com\/(?:boardgame|thing)\/(\d+)/i);
  if (link) return { kind: 'link', id: link[1], text };
  if (/^https?:\/\//i.test(text) || /boardgamegeek\.com/i.test(text)) return { kind: 'badLink', text };
  if (/^\d+$/.test(text)) return { kind: 'number', id: text, text };
  return { kind: 'title', text };
}
